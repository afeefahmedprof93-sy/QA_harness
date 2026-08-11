import fs from 'node:fs';
import path from 'node:path';

const repoRoot = process.cwd();
const errors = [];
const warnings = [];

const sourceFiles = walk(repoRoot)
  .filter((file) => /\.(ts|tsx)$/.test(file))
  .filter((file) => !file.includes(`${path.sep}node_modules${path.sep}`));

const specFiles = sourceFiles.filter(
  (file) => file.includes(`${path.sep}tests${path.sep}`) && file.endsWith('.spec.ts'),
);

if (specFiles.length === 0) {
  errors.push('No Playwright spec files found under tests/.');
}

for (const file of sourceFiles) {
  const relative = path.relative(repoRoot, file);
  const text = fs.readFileSync(file, 'utf8');

  check(!text.includes('test.only('), `${relative}: remove test.only before committing.`);
  check(!text.includes('describe.only('), `${relative}: remove describe.only before committing.`);
  check(!text.includes('page.pause('), `${relative}: remove page.pause before committing.`);
  check(
    !text.includes('waitForTimeout('),
    `${relative}: avoid arbitrary waits; use locator/action/assertion waiting.`,
  );
  check(
    !/\.locator\(['"`][^'"`]*:nth-child\(/.test(text),
    `${relative}: avoid brittle nth-child CSS selectors in locators.`,
  );

  if (relative.startsWith(`tests${path.sep}`)) {
    check(
      relative.split(path.sep).length >= 3,
      `${relative}: specs should be grouped under tests/<module>/.`,
    );
    check(
      /^tests\/[a-z0-9-]+\/req-[a-z0-9-]+-\d{3}\.spec\.ts$/.test(
        relative.replaceAll(path.sep, '/'),
      ),
      `${relative}: spec filename should look like tests/<module>/req-module-001.spec.ts.`,
    );
    check(
      text.includes("from '../../src/utils/fixtures'") ||
        text.includes('from "../../src/utils/fixtures"'),
      `${relative}: import test/expect from src/utils/fixtures.`,
    );
    validateTestTitles(relative, text);
  }
}

const configPath = path.join(repoRoot, 'playwright.config.ts');
if (!fs.existsSync(configPath)) {
  errors.push('Missing playwright.config.ts.');
} else {
  const config = fs.readFileSync(configPath, 'utf8');
  check(
    config.includes("screenshot: 'only-on-failure'") ||
      config.includes('screenshot: "only-on-failure"'),
    'playwright.config.ts: keep screenshots enabled on failure.',
  );
  check(
    config.includes("video: 'retain-on-failure'") || config.includes('video: "retain-on-failure"'),
    'playwright.config.ts: keep video retained on failure.',
  );
  check(
    config.includes("trace: 'retain-on-failure'") || config.includes('trace: "retain-on-failure"'),
    'playwright.config.ts: keep traces retained on failure.',
  );
  check(config.includes('html'), 'playwright.config.ts: keep the HTML reporter configured.');
  check(
    config.includes('process.env.BASE_URL'),
    'playwright.config.ts: baseURL should remain environment-driven through BASE_URL.',
  );
}

for (const generated of ['node_modules', 'playwright-report', 'test-results']) {
  if (fs.existsSync(path.join(repoRoot, generated))) {
    warnings.push(`${generated}/ exists locally; ensure it stays ignored and is not committed.`);
  }
}

for (const warning of warnings) {
  console.warn(`WARN: ${warning}`);
}
for (const error of errors) {
  console.error(`ERROR: ${error}`);
}

if (errors.length > 0) {
  console.error(
    `Automation quality check failed with ${errors.length} error(s) and ${warnings.length} warning(s).`,
  );
  process.exit(1);
}

console.log(
  `Automation quality check passed for ${sourceFiles.length} TypeScript file(s) with ${warnings.length} warning(s).`,
);

function validateTestTitles(relative, text) {
  const testCalls = [
    ...text.matchAll(/\btest(?!\.describe|\.use)(?:\.\w+)?\(\s*(['"`])([\s\S]*?)\1\s*,/g),
  ];
  for (const match of testCalls) {
    const title = match[2].replace(/\s+/g, ' ').trim();
    if (!title.includes('TC-')) {
      errors.push(
        `${relative}: test title should include one or more tracker test case IDs: "${title}"`,
      );
    }
  }
}

function check(condition, message) {
  if (!condition) {
    errors.push(message);
  }
}

function walk(directory) {
  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (
      entry.name.startsWith('.') ||
      entry.name === 'node_modules' ||
      entry.name === 'playwright-report' ||
      entry.name === 'test-results'
    ) {
      continue;
    }
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(fullPath));
    } else {
      files.push(fullPath);
    }
  }
  return files;
}
