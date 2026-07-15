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
  
  // Let's strip comments first
  const cleanContent = content.replace(/\/\*[\s\S]*?\*\/|([^\\:]|^)\/\/.*$/gm, '$1');
  
  // Find all instances of "n" that are outside of <...> (tags) and {...} (code)
  // To keep it simple and robust, let's find occurrences of > followed by whitespace/newlines, then a standalone 'n', then whitespace/newlines, followed by <.
  // E.g., >\s*n\s*<
  const tagTextRegex = />\s*n\s*</g;
  let match;
  while ((match = tagTextRegex.exec(cleanContent)) !== null) {
    console.log(`Match tag-text: ${file} at position ${match.index}: ${match[0]}`);
  }

  // Also, let's search for " n " or "n" in plain text nodes.
  // E.g. text between tags. Let's find everything between > and <
  const betweenTags = cleanContent.match(/>([^<]+)</g);
  if (betweenTags) {
    betweenTags.forEach(text => {
      // Remove > and <
      const inner = text.slice(1, -1).trim();
      if (inner === 'n') {
        console.log(`Match EXACT inner n: ${file} inside text block: ${text}`);
      } else if (inner.split(/\s+/).includes('n')) {
        console.log(`Match word n in inner: ${file} inside text block: ${text}`);
      }
    });
  }
});
console.log('Regex scan complete.');
