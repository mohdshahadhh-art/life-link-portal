const fs = require('fs');
const content = fs.readFileSync('public/index.html', 'utf8');
const script = content.substring(content.indexOf('<script>') + 8, content.lastIndexOf('</script>'));
try {
  new Function(script);
  console.log('index.html SCRIPT SYNTAX: 100% CLEAN & VALID!');
} catch (e) {
  console.error('Syntax error in index.html script:', e);
  process.exit(1);
}
