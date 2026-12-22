import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const textExtensions = new Set(['.html', '.css', '.js', '.mjs', '.md', '.txt', '.xml', '.json', '.svg']);
const blockedDirectories = new Set(['.git', 'node_modules', 'vendor']);
const questionRun = String.fromCharCode(63).repeat(3);
const placeholderValues = [
  ['YOUR-DOMAIN', '.com'].join(''),
  ['+20 100 ', '000 0000'].join(''),
  ['201', '000000000'].join(''),
  ['TODO: replace with the published ', 'phone'].join(''),
  ['TODO: add published street ', 'address'].join(''),
];
const problems = [];

function scanDirectory(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes:true })) {
    if (entry.isDirectory()) {
      if (!blockedDirectories.has(entry.name)) scanDirectory(path.join(directory, entry.name));
      continue;
    }
    const filePath = path.join(directory, entry.name);
    if (!textExtensions.has(path.extname(entry.name).toLowerCase())) continue;
    const relative = path.relative(root, filePath).replaceAll(path.sep, '/');
    // The README explains the need to replace values, and this checker contains
    // the patterns it searches for. Neither is site data to be validated.
    if (relative === 'README.md' || relative === 'scripts/check-placeholders.mjs') continue;
    const text = fs.readFileSync(filePath, 'utf8');
    if (text.includes(questionRun)) problems.push(`${relative}: corrupted question-mark run`);
    for (const value of placeholderValues) {
      if (text.includes(value)) problems.push(`${relative}: replace placeholder ${value}`);
    }
  }
}

scanDirectory(root);
if (problems.length) {
  console.error('Pre-launch placeholders remain:');
  for (const problem of [...new Set(problems)]) console.error(`- ${problem}`);
  process.exitCode = 1;
} else {
  console.log('No phone, domain, or encoding placeholders remain.');
}
