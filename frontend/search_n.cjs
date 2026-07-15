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
    if (line.includes('>n<') || line.trim() === 'n' || line.includes('{"n"}')) {
      console.log(`Match standard: ${file}:${idx + 1}: ${line.trim()}`);
    }
    if (line.includes('&& n') && !line.includes('&& n.') && !line.includes('&& name')) {
      console.log(`Match logical: ${file}:${idx + 1}: ${line.trim()}`);
    }
  });
});
console.log('Scan complete.');
