const fs = require('fs');
const content = fs.readFileSync('frontend/src/pages/Home.jsx', 'utf8');
const lines = content.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('pt-4')) {
    console.log(`${idx + 1}: ${JSON.stringify(line)}`);
  }
});
