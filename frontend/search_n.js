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
  
  // Look for standalone 'n' in text nodes or suspicious conditional renders
  // E.g., nested inside JSX like <div>n</div> or conditional like {n} or >n<
  // Let's do a search for stray characters
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    // Look for standalone "n" character
    // A standalone n in HTML/JSX text would look like ">n<" or " n " or similar
    if (line.includes('>n<') || line.trim() === 'n' || line.includes('{"n"}')) {
      console.log(`Match standard: ${file}:${idx + 1}: ${line.trim()}`);
    }
    // Also look for conditional renders returning 'n' or n
    if (line.includes('&& n') && !line.includes('&& n.') && !line.includes('&& name')) {
      console.log(`Match logical: ${file}:${idx + 1}: ${line.trim()}`);
    }
  });
});
console.log('Scan complete.');
