const fs = require('fs');
const path = require('path');

const baseDir = path.join(__dirname, '..');

// 1. Clean HTML files
const files = ['public/index.html', 'index.html'];
files.forEach(relPath => {
  const fullPath = path.join(baseDir, relPath);
  if (!fs.existsSync(fullPath)) return;
  let content = fs.readFileSync(fullPath, 'utf8');

  // Remove Presentation nav link
  content = content.replace(/<li>\s*<a class="nav-link" href="\/presentation\.html"[^>]*>[\s\S]*?<\/a>\s*<\/li>\r?\n?/g, '');

  // Remove Download PPT link
  content = content.replace(/<a href="\/download-ppt"[^>]*>[\s\S]*?<\/a>\r?\n?/g, '');

  // Clean up any extra wrapper div around auth buttons
  content = content.replace(
    /<div style="display: flex; align-items: center; gap: 8px;">\s*<div id="auth-buttons-container">([\s\S]*?)<\/div>\s*<\/div>/g,
    '<div id="auth-buttons-container">$1</div>'
  );

  fs.writeFileSync(fullPath, content, 'utf8');
  console.log('Cleaned presentation links from', relPath);
});

// 2. Remove presentation files
const presentationFiles = [
  'presentation.html',
  'LifeLink_Presentation.pptx',
  'public/LifeLink_Presentation.pptx'
];

presentationFiles.forEach(relPath => {
  const fullPath = path.join(baseDir, relPath);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
    console.log('Deleted presentation file:', relPath);
  } else {
    console.log('File does not exist (already removed):', relPath);
  }
});

console.log('Presentation removal complete!');
