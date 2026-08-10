import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const rawId = process.argv[2];
const passthroughArgs = process.argv.slice(3);

if (!rawId) {
  console.error('Usage: npm run test:req -- req-auth-001');
  process.exit(2);
}

const normalized = rawId
  .toLowerCase()
  .replace(/_/g, '-')
  .replace(/\.spec\.ts$/, '');
const testsDir = path.resolve('tests');
const matches = walk(testsDir).filter(
  (file) => path.basename(file, '.spec.ts').toLowerCase() === normalized,
);

if (matches.length === 0) {
  console.error(
    `No requirement spec found for ${rawId}. Expected a file like tests/<module>/${normalized}.spec.ts`,
  );
  process.exit(1);
}

if (matches.length > 1) {
  console.error(`Multiple requirement specs found for ${rawId}:`);
  for (const match of matches) {
    console.error(`  ${path.relative(process.cwd(), match)}`);
  }
  process.exit(1);
}

const relativeSpec = path.relative(process.cwd(), matches[0]);
const result = spawnSync('npx', ['playwright', 'test', relativeSpec, ...passthroughArgs], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

process.exit(result.status ?? 1);

function walk(directory) {
  if (!fs.existsSync(directory)) {
    return [];
  }

  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.spec.ts')) {
      files.push(fullPath);
    }
  }
  return files;
}
