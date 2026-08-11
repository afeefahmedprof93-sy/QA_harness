import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const workbookPath = process.argv[2];

if (!workbookPath) {
  console.error('Usage: node qa-agent-system/scripts/validate-tracker.mjs <REQ-ID-QA-Tracker.xlsx>');
  process.exit(2);
}

const absoluteWorkbookPath = path.resolve(workbookPath);
const workbookDir = path.dirname(absoluteWorkbookPath);
const repoRoot = findRepoRoot(process.cwd());
const errors = [];
const warnings = [];

if (!fs.existsSync(absoluteWorkbookPath)) {
  errors.push(`Workbook does not exist: ${absoluteWorkbookPath}`);
  finish();
}

const files = readZipEntries(fs.readFileSync(absoluteWorkbookPath));
const sharedStrings = parseSharedStrings(readText(files, 'xl/sharedStrings.xml', false));
const workbookXml = readText(files, 'xl/workbook.xml', true);
const workbookRels = parseRelationships(readText(files, 'xl/_rels/workbook.xml.rels', true));
const sheets = parseSheets(workbookXml, workbookRels);

const overview = loadSheet('Overview');
const testCases = loadSheet('Test Cases');
loadSheet('Lists');

const overviewFields = fieldsFromOverview(overview);
const requirementId = overviewFields.get('Requirement ID') ?? '';
const approvalStatus = overviewFields.get('Approval Status') ?? '';
const executionStatus = overviewFields.get('Execution Status') ?? '';
const automationOverviewStatus = overviewFields.get('Automation Status') ?? '';
const findingsFile = overviewFields.get('Findings File') ?? '';

requireValue('Overview.Requirement ID', requirementId);
requireValue('Overview.Requirement Title', overviewFields.get('Requirement Title'));
requireValue('Overview.Target Environment', overviewFields.get('Target Environment'));
requireValue('Overview.Requirement', overviewFields.get('Requirement'));
requireValue('Overview.Approval Status', approvalStatus);
requireValue('Overview.Execution Status', executionStatus);
requireValue('Overview.Automation Status', automationOverviewStatus);
requireValue('Overview.Findings File', findingsFile);

if (requirementId && !/^REQ-[A-Z0-9]+(?:-[A-Z0-9]+)*-\d{3}$/.test(requirementId)) {
  errors.push(`Overview.Requirement ID should look like REQ-MODULE-001, got: ${requirementId}`);
}

if (approvalStatus && !['Draft', 'Pending Review', 'Approved', 'Changes Requested'].includes(approvalStatus)) {
  errors.push(`Overview.Approval Status has invalid value: ${approvalStatus}`);
}

if (executionStatus && !['Not Started', 'In Progress', 'Executed', 'Blocked'].includes(executionStatus)) {
  errors.push(`Overview.Execution Status has invalid value: ${executionStatus}`);
}

if (automationOverviewStatus && !['Not Started', 'Not Automated', 'Planned', 'Automated', 'Verified', 'Blocked'].includes(automationOverviewStatus)) {
  errors.push(`Overview.Automation Status has invalid value: ${automationOverviewStatus}`);
}

if (findingsFile) {
  const possibleFindingsPath = path.resolve(workbookDir, findingsFile);
  if (!fs.existsSync(possibleFindingsPath)) {
    warnings.push(`Findings file referenced by Overview.Findings File was not found next to tracker: ${findingsFile}`);
  }
}

const requiredHeaders = [
  'Test Case ID',
  'Approval Status',
  'Module',
  'Title',
  'Scenario Type',
  'Priority',
  'Severity/Risk',
  'Preconditions',
  'Test Data',
  'Steps',
  'Expected Result',
  'Actual Result',
  'Run Status',
  'Automation Status',
  'Automation Result',
  'Automation File',
  'Finding Type',
  'Finding ID',
  'Requirement Trace',
  'Risk Trace',
  'Notes',
];

const headerRow = testCases[0] ?? [];
for (const header of requiredHeaders) {
  if (!headerRow.includes(header)) {
    errors.push(`Test Cases sheet is missing required column: ${header}`);
  }
}

const column = new Map(headerRow.map((header, index) => [header, index]));
const rows = testCases.slice(1).filter((row) => row.some((cell) => String(cell ?? '').trim()));

if (rows.length === 0) {
  errors.push('Test Cases sheet has no test case rows.');
}

const seenTestIds = new Set();
for (const [offset, row] of rows.entries()) {
  const rowNumber = offset + 2;
  const testCaseId = value(row, column.get('Test Case ID'));
  const rowApproval = value(row, column.get('Approval Status'));
  const title = value(row, column.get('Title'));
  const steps = value(row, column.get('Steps'));
  const expected = value(row, column.get('Expected Result'));
  const runStatus = value(row, column.get('Run Status'));
  const automationStatus = value(row, column.get('Automation Status'));
  const automationResult = value(row, column.get('Automation Result'));
  const automationFile = value(row, column.get('Automation File'));
  const findingType = value(row, column.get('Finding Type'));
  const findingId = value(row, column.get('Finding ID'));
  const actualResult = value(row, column.get('Actual Result'));
  const requirementTrace = value(row, column.get('Requirement Trace'));

  if (!testCaseId) {
    errors.push(`Row ${rowNumber}: missing Test Case ID.`);
  } else {
    if (!/^TC-[A-Z0-9]+(?:-[A-Z0-9]+)*-\d{3}$/.test(testCaseId)) {
      errors.push(`Row ${rowNumber}: Test Case ID should look like TC-MODULE-001, got: ${testCaseId}`);
    }
    if (seenTestIds.has(testCaseId)) {
      errors.push(`Row ${rowNumber}: duplicate Test Case ID: ${testCaseId}`);
    }
    seenTestIds.add(testCaseId);
  }

  requireRowValue(rowNumber, 'Approval Status', rowApproval);
  requireRowValue(rowNumber, 'Title', title);
  requireRowValue(rowNumber, 'Steps', steps);
  requireRowValue(rowNumber, 'Expected Result', expected);
  requireRowValue(rowNumber, 'Run Status', runStatus);
  requireRowValue(rowNumber, 'Automation Status', automationStatus);
  requireRowValue(rowNumber, 'Requirement Trace', requirementTrace);

  if (rowApproval && !['Pending Review', 'Approved', 'Changes Requested'].includes(rowApproval)) {
    errors.push(`Row ${rowNumber}: invalid Approval Status: ${rowApproval}`);
  }
  if (runStatus && !['Not Run', 'Pass', 'Fail', 'Blocked'].includes(runStatus)) {
    errors.push(`Row ${rowNumber}: invalid Run Status: ${runStatus}`);
  }
  if (automationStatus && !['Not Automated', 'Planned', 'Automated', 'Verified'].includes(automationStatus)) {
    errors.push(`Row ${rowNumber}: invalid Automation Status: ${automationStatus}`);
  }
  if (findingType && !['None', 'Bug', 'Observation', 'Blocker', 'Risk'].includes(findingType)) {
    errors.push(`Row ${rowNumber}: invalid Finding Type: ${findingType}`);
  }
  if (findingType && findingType !== 'None' && !findingId) {
    errors.push(`Row ${rowNumber}: Finding Type is ${findingType} but Finding ID is blank.`);
  }
  if (findingId && !/^(BUG|OBS|BLK|RISK)(?:-[A-Z0-9]+(?:-[A-Z0-9]+)*)?-\d{3}$/.test(findingId)) {
    errors.push(`Row ${rowNumber}: Finding ID should look like BUG-001, OBS-001, BUG-MODULE-001, or OBS-MODULE-001, got: ${findingId}`);
  }

  if (approvalStatus === 'Approved' && rowApproval !== 'Approved') {
    errors.push(`Row ${rowNumber}: workbook approval is Approved, so every test row must also be Approved.`);
  }
  if (rowApproval !== 'Approved' && runStatus && runStatus !== 'Not Run') {
    errors.push(`Row ${rowNumber}: only rows with Approval Status Approved may be executed.`);
  }
  if (runStatus === 'Not Run' && actualResult) {
    errors.push(`Row ${rowNumber}: Actual Result should be blank when Run Status is Not Run.`);
  }
  if (['Pass', 'Fail', 'Blocked'].includes(runStatus) && !actualResult) {
    errors.push(`Row ${rowNumber}: Actual Result is required when Run Status is ${runStatus}.`);
  }
  if (runStatus === 'Fail' && (findingType === 'None' || !findingType || !findingId)) {
    errors.push(`Row ${rowNumber}: failed tests require a non-None Finding Type and Finding ID.`);
  }
  if (runStatus === 'Blocked' && (findingType !== 'Blocker' || !findingId)) {
    errors.push(`Row ${rowNumber}: blocked tests require Finding Type Blocker and a Finding ID.`);
  }
  if (findingType === 'None' && findingId) {
    errors.push(`Row ${rowNumber}: Finding ID must be blank when Finding Type is None.`);
  }
  if (findingId && !findingType) {
    errors.push(`Row ${rowNumber}: Finding Type is required when Finding ID is present.`);
  }
  if (automationStatus === 'Verified' && (!automationFile || !automationResult || automationResult === 'Not Run' || automationResult === 'Blocked')) {
    errors.push(`Row ${rowNumber}: verified automation requires an Automation File and successful Automation Result.`);
  }
  if (automationStatus === 'Automated' && !automationFile) {
    errors.push(`Row ${rowNumber}: automated tests require an Automation File.`);
  }
  if (automationResult === 'Verified' && automationStatus !== 'Verified') {
    errors.push(`Row ${rowNumber}: Automation Result Verified requires Automation Status Verified.`);
  }
  if (
    automationResult === 'Blocked' &&
    (findingType !== 'Blocker' || !findingId)
  ) {
    errors.push(
      `Row ${rowNumber}: blocked automation results require Finding Type Blocker and a Finding ID.`,
    );
  }
  if (automationFile) {
    const automationPath = path.resolve(repoRoot, automationFile);
    if (!automationFile.startsWith('qa-agent-system/automation-repo/')) {
      warnings.push(`Row ${rowNumber}: Automation File should point under qa-agent-system/automation-repo/: ${automationFile}`);
    } else if (!fs.existsSync(automationPath)) {
      warnings.push(`Row ${rowNumber}: Automation File does not exist: ${automationFile}`);
    }
  }
}

finish();

function finish() {
  for (const warning of warnings) {
    console.warn(`WARN: ${warning}`);
  }
  for (const error of errors) {
    console.error(`ERROR: ${error}`);
  }
  if (errors.length > 0) {
    console.error(`Tracker validation failed with ${errors.length} error(s) and ${warnings.length} warning(s).`);
    process.exit(1);
  }
  console.log(`Tracker validation passed with ${warnings.length} warning(s).`);
}

function requireValue(label, candidate) {
  if (!String(candidate ?? '').trim()) {
    errors.push(`${label} is required.`);
  }
}

function requireRowValue(rowNumber, label, candidate) {
  if (!String(candidate ?? '').trim()) {
    errors.push(`Row ${rowNumber}: ${label} is required.`);
  }
}

function value(row, index) {
  if (index === undefined) {
    return '';
  }
  return String(row[index] ?? '').trim();
}

function loadSheet(name) {
  const target = sheets.find((sheet) => sheet.name === name);
  if (!target) {
    errors.push(`Workbook is missing required sheet: ${name}`);
    return [];
  }
  const xml = readText(files, `xl/${target.target}`, true);
  return parseSheetRows(xml, sharedStrings);
}

function fieldsFromOverview(rows) {
  const fields = new Map();
  for (const row of rows) {
    for (let index = 0; index < row.length; index += 1) {
      const key = String(row[index] ?? '').trim();
      const val = row[index + 1];
      if (key) {
        fields.set(key, String(val ?? '').trim());
      }
    }
  }
  return fields;
}

function parseSheets(xml, rels) {
  return [...xml.matchAll(/<(?:\w+:)?sheet\b[^>]*name="([^"]+)"[^>]*(?:\w+:)?id="([^"]+)"/g)].map((match) => {
    const target = rels.get(match[2]);
    return {
      name: decodeXml(match[1]),
      target: target?.replace(/^\/?xl\//, '') ?? '',
    };
  });
}

function parseRelationships(xml) {
  const rels = new Map();
  for (const match of xml.matchAll(/<(?:\w+:)?Relationship\b[^>]*Target="([^"]+)"[^>]*Id="([^"]+)"/g)) {
    rels.set(match[2], match[1]);
  }
  for (const match of xml.matchAll(/<(?:\w+:)?Relationship\b[^>]*Id="([^"]+)"[^>]*Target="([^"]+)"/g)) {
    rels.set(match[1], match[2]);
  }
  return rels;
}

function parseSharedStrings(xml) {
  if (!xml) {
    return [];
  }
  return [...xml.matchAll(/<si>([\s\S]*?)<\/si>/g)].map((match) =>
    [...match[1].matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((textMatch) => decodeXml(textMatch[1])).join('')
  );
}

function parseSheetRows(xml, strings) {
  const rows = [];
  for (const rowMatch of xml.matchAll(/<(?:\w+:)?row\b[^>]*>([\s\S]*?)<\/(?:\w+:)?row>/g)) {
    const row = [];
    for (const cellMatch of rowMatch[1].matchAll(/<(?:\w+:)?c\b([^>]*?)(?<!\/)>([\s\S]*?)<\/(?:\w+:)?c>/g)) {
      const attributes = cellMatch[1];
      const body = cellMatch[2];
      const ref = /r="([A-Z]+)(\d+)"/.exec(attributes)?.[1] ?? '';
      const index = columnIndex(ref);
      const type = /t="([^"]+)"/.exec(attributes)?.[1] ?? '';
      const raw = /<(?:\w+:)?v>([\s\S]*?)<\/(?:\w+:)?v>/.exec(body)?.[1] ?? '';
      const inline = /<(?:\w+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?t>/.exec(body)?.[1];
      row[index] = type === 's' ? strings[Number(raw)] : decodeXml(inline ?? raw);
    }
    rows.push(row);
  }
  return rows;
}

function readText(filesByName, name, required) {
  const buffer = filesByName.get(name);
  if (!buffer) {
    if (required) {
      errors.push(`Workbook is missing internal file: ${name}`);
    }
    return '';
  }
  return buffer.toString('utf8');
}

function columnIndex(ref) {
  let total = 0;
  for (const char of ref) {
    total = total * 26 + char.charCodeAt(0) - 64;
  }
  return Math.max(total - 1, 0);
}

function decodeXml(valueToDecode) {
  return String(valueToDecode ?? '')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function findRepoRoot(start) {
  let current = path.resolve(start);
  while (current !== path.dirname(current)) {
    if (fs.existsSync(path.join(current, 'qa-agent-system'))) {
      return current;
    }
    current = path.dirname(current);
  }
  return process.cwd();
}

function readZipEntries(buffer) {
  const end = findEndOfCentralDirectory(buffer);
  const entryCount = buffer.readUInt16LE(end + 10);
  const centralDirectoryOffset = buffer.readUInt32LE(end + 16);
  const entries = new Map();
  let offset = centralDirectoryOffset;

  for (let index = 0; index < entryCount; index += 1) {
    if (buffer.readUInt32LE(offset) !== 0x02014b50) {
      throw new Error('Invalid ZIP central directory.');
    }

    const compression = buffer.readUInt16LE(offset + 10);
    const compressedSize = buffer.readUInt32LE(offset + 20);
    const fileNameLength = buffer.readUInt16LE(offset + 28);
    const extraLength = buffer.readUInt16LE(offset + 30);
    const commentLength = buffer.readUInt16LE(offset + 32);
    const localHeaderOffset = buffer.readUInt32LE(offset + 42);
    const name = buffer.slice(offset + 46, offset + 46 + fileNameLength).toString('utf8');

    const localFileNameLength = buffer.readUInt16LE(localHeaderOffset + 26);
    const localExtraLength = buffer.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + localFileNameLength + localExtraLength;
    const compressed = buffer.slice(dataStart, dataStart + compressedSize);

    if (compression === 0) {
      entries.set(name, compressed);
    } else if (compression === 8) {
      entries.set(name, zlib.inflateRawSync(compressed));
    }

    offset += 46 + fileNameLength + extraLength + commentLength;
  }

  return entries;
}

function findEndOfCentralDirectory(buffer) {
  for (let offset = buffer.length - 22; offset >= Math.max(0, buffer.length - 65557); offset -= 1) {
    if (buffer.readUInt32LE(offset) === 0x06054b50) {
      return offset;
    }
  }
  throw new Error('Could not find ZIP end of central directory.');
}
