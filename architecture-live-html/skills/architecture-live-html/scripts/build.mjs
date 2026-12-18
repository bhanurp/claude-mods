#!/usr/bin/env node
// Usage: node build.mjs <diagram.json> <output.html>
// Puts the diagram data into assets/template.html and writes one self-contained HTML file.
import fs from 'node:fs';

const [dataPath, outPath] = process.argv.slice(2);
if (!dataPath || !outPath) {
  console.error('Usage: node build.mjs <diagram.json> <output.html>');
  process.exit(2);
}
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const template = fs.readFileSync(new URL('../assets/template.html', import.meta.url), 'utf8');
const block = /(<script type="application\/json" id="diagram">)[\s\S]*?(<\/script>)/;
if (!block.test(template)) throw new Error('template.html has no diagram data block');
// "<" becomes \u003c so that a label cannot close the script block.
const json = JSON.stringify(data, null, 2).replace(/</g, '\\u003c');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const title = data.title || 'Live flow diagram';
// Search text for a Claude artifact: what the page is and what a person does in it (max 600 characters).
const search = `${title}. ${data.subtitle ? data.subtitle + '. ' : ''}A live architecture flow diagram. Select a flow (${(data.flows || []).map(f => f.name).join(', ')}), then use Play, Pause, Next and Prev to follow the numbered steps along the arrows. Also known as an animated or step-through flow diagram.`;
const html = template
  .replace(block, (_, open, close) => `${open}\n${json}\n${close}`)
  .replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)}</title>`)
  .replace(/(<meta name="claude:search" content=")[^"]*(">)/, (_, a, b) => a + esc(search.slice(0, 590)) + b);
fs.writeFileSync(outPath, html);
console.log(`Wrote ${outPath}`);
