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
    const matches = line.match(/\bn\b/g);
    if (matches) {
      // Exclude common code variables like:
      // n =>, n.something, (n), = n, etc.
      // We want to see the lines to manually audit them
      const trimmed = line.trim();
      const isCode = trimmed.includes('=>') || 
                     trimmed.includes('n.') || 
                     trimmed.includes('let n') || 
                     trimmed.includes('const n') || 
                     trimmed.includes('for (') || 
                     trimmed.includes('function ') ||
                     trimmed.includes('.n') ||
                     trimmed.includes('n =') ||
                     trimmed.includes('n ===') ||
                     trimmed.includes('n :') ||
                     trimmed.includes('n,') ||
                     trimmed.includes('&& n') ||
                     trimmed.includes('? n') ||
                     trimmed.startsWith('//') ||
                     trimmed.startsWith('*');
                     
      if (!isCode) {
        console.log(`${file}:${idx + 1}: ${trimmed}`);
      }
    }
  });
});
console.log('Word boundary scan complete.');
