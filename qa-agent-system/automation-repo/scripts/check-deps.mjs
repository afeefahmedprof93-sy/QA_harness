import fs from 'node:fs';
import path from 'node:path';

const requiredBins = [
  path.join('node_modules', '.bin', process.platform === 'win32' ? 'tsc.cmd' : 'tsc'),
  path.join('node_modules', '.bin', process.platform === 'win32' ? 'playwright.cmd' : 'playwright'),
];

const missing = requiredBins.filter((candidate) => !fs.existsSync(path.resolve(candidate)));

if (missing.length > 0) {
  console.error('Automation dependencies are not installed.');
  console.error('Run this from qa-agent-system/automation-repo first:');
  console.error('');
  console.error('  npm install');
  console.error('  npx playwright install chromium');
  console.error('');
  process.exit(1);
}

console.log('Automation dependencies are installed.');
