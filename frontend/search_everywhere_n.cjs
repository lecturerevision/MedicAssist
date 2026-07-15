const fs = require('fs');
const path = require('path');

const rootDir = 'frontend';

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    // Skip node_modules and dist
    if (file === 'node_modules' || file === 'dist' || file === '.git') return;
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      results.push(file);
    }
  });
  return results;
}

const files = walk(rootDir);
files.forEach(file => {
  if (file.endsWith('.log') || file.endsWith('.png') || file.endsWith('.jpg') || file.endsWith('.svg') || file.endsWith('.ico') || file.endsWith('.lock')) return;
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    // Print lines containing exact patterns of 'n' as a text token or single letter
    if (line.includes('>n<') || line.includes('{"n"}') || line.includes('n') && line.trim() === 'n') {
      console.log(`FOUND EXACT n: ${file}:${idx + 1}: ${line.trim()}`);
    }
  });
});
console.log('Search everywhere finished.');
