import fs from 'fs';
import path from 'path';
const skip = new Set(['node_modules', '.git', '.next', 'dist', 'build', 'out', 'coverage']);
let out = '';
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(ts|tsx|js|jsx|json|css|md)$/i.test(entry.name) && entry.name !== 'package-lock.json') {
      out += `\n\n=== FILE: ${full} ===\n` + fs.readFileSync(full, 'utf8');
    }
  }
}
walk('.');
fs.writeFileSync('project_code.txt', out, 'utf8');
console.log('DONE');
