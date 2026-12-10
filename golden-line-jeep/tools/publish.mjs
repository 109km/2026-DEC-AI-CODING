// Post-processes the single-file Vite build in dist/index.html so the loading screen paints immediately
// before the inline module script parses.
import fs from 'node:fs';
import path from 'node:path';

const target = path.resolve('dist/index.html');
let html = fs.readFileSync(target, 'utf8');
if (/<script[^>]+src=/i.test(html) || /<link[^>]+href="(?!data:)/i.test(html)) {
  throw new Error('build is not self-contained: found an external script or stylesheet reference');
}
const open = html.indexOf('<script type="module"');
const close = html.indexOf('</script>', open) + '</script>'.length;
if (open < 0 || close < open) throw new Error('build has no inline module script to move');
const script = html.slice(open, close);
const page = html.slice(0, open) + html.slice(close);
const end = page.lastIndexOf('</body>');
html = page.slice(0, end) + script + '\n' + page.slice(end);
html = html.replace('<!doctype html>', '<!doctype html>\n<!-- Built file. Edit src/ and run `npm run build`. -->');
fs.writeFileSync(target, html);
console.log(`[publish] dist/index.html ${(fs.statSync(target).size / 1024 / 1024).toFixed(2)} MB`);
