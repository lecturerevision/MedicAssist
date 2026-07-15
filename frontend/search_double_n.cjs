const fs = require('fs');
const path = require('path');

const rootDir = 'frontend/src';

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else if (file.endsWith('.jsx')) {
      results.push(file);
    }
  });
  return results;
}

const files = walk(rootDir);
files.forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    if (line.includes('nn') && !line.includes('conn') && !line.includes('ann') && !line.includes('pinn') && !line.includes('bann')) {
      console.log(`FOUND nn: ${file}:${idx + 1}: ${line.trim()}`);
    }
  });
});
console.log('Double-n scan complete.');
