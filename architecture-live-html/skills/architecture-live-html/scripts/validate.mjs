#!/usr/bin/env node
// Usage: node validate.mjs <diagram.html> [--no-browser]
// 1. Data checks on the embedded diagram block. 2. Self-contained check.
// 3. Browser check: headless Chrome plays each flow to the end and reads the result from the DOM.
//    It also reads the list of edges that go through a node.
// Exit 1 when an error is found. Warnings do not change the exit code.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const file = args.find(a => !a.startsWith('--'));
if (!file) {
  console.error('Usage: node validate.mjs <diagram.html> [--no-browser]');
  process.exit(2);
}
const TYPES = ['frontend', 'backend', 'database', 'cloud', 'security', 'messagebus', 'external'];
const errors = [], warnings = [];
const html = fs.readFileSync(file, 'utf8');

// --- self-contained ---
if (/<(script|img|iframe|audio|video)\b[^>]*\ssrc\s*=|<link\b[^>]*\shref\s*=|@import|url\(\s*['"]?(https?:)?\/\//i.test(html)) {
  errors.push('The file loads an external resource. Keep all CSS and JS inline.');
}

// --- data ---
let D = {};
const block = html.match(/<script type="application\/json" id="diagram">([\s\S]*?)<\/script>/);
if (!block) errors.push('No diagram data block found.');
else try { D = JSON.parse(block[1]); } catch (e) { errors.push(`Diagram data is not valid JSON: ${e.message}`); }

const nodes = D.nodes || [], edges = D.edges || [], flows = D.flows || [];
if (block && (!nodes.length || !edges.length || !flows.length)) errors.push('nodes, edges and flows must each have one entry or more.');

const unique = (items, what) => {
  const seen = new Set();
  for (const it of items) {
    if (!it.id) errors.push(`A ${what} has no id.`);
    else if (seen.has(it.id)) errors.push(`Duplicate ${what} id "${it.id}".`);
    seen.add(it.id);
  }
  return seen;
};
const nodeIds = unique(nodes, 'node'), edgeIds = unique(edges, 'edge');
unique(flows, 'flow');

const box = n => { const [x, y] = n.pos, [w, h] = n.size || [150, 60]; return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 }; };
const placed = [];
for (const n of nodes) {
  if (!n.label) errors.push(`Node "${n.id}" has no label.`);
  if (n.type && !TYPES.includes(n.type)) errors.push(`Node "${n.id}" has unknown type "${n.type}". Use one of: ${TYPES.join(', ')}.`);
  const nums = [...(n.pos || []), ...(n.size || [150, 60])];
  if (nums.length !== 4 || nums.some(v => typeof v !== 'number')) { errors.push(`Node "${n.id}" needs "pos": [x, y] with numbers.`); continue; }
  placed.push(n);
}
for (let i = 0; i < placed.length; i++) for (let j = i + 1; j < placed.length; j++) {
  const a = box(placed[i]), b = box(placed[j]), gap = 20;
  if (a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap) {
    errors.push(`Nodes "${placed[i].id}" and "${placed[j].id}" overlap or are less than ${gap}px apart.`);
  }
}
for (const g of D.groups || []) for (const id of g.wraps || []) {
  if (!nodeIds.has(id)) errors.push(`Group "${g.label}" names unknown node "${id}".`);
}

const byId = Object.fromEntries(placed.map(n => [n.id, n]));
const pairSeen = new Set(), touched = new Set();
for (const e of edges) {
  if (!e.label || !String(e.label).trim()) errors.push(`Edge "${e.id}" has no label.`);
  if (!nodeIds.has(e.from) || !nodeIds.has(e.to)) { errors.push(`Edge "${e.id}" names an unknown node.`); continue; }
  if (e.from === e.to) errors.push(`Edge "${e.id}" starts and ends on the same node.`);
  const key = `${e.from}>${e.to}`;
  if (pairSeen.has(key)) errors.push(`More than one edge goes from "${e.from}" to "${e.to}". Keep one edge and use it in more than one step.`);
  pairSeen.add(key);
  touched.add(e.from).add(e.to);
  // Label gap budget (from archify): 6.5px per character + 21px between side-by-side nodes.
  const a = byId[e.from] && box(byId[e.from]), b = byId[e.to] && box(byId[e.to]);
  if (a && b && !e.via && Math.abs(b.cx - a.cx) >= Math.abs(b.cy - a.cy)) {
    const gap = Math.max(a.x, b.x) - Math.min(a.x + a.w, b.x + b.w), need = Math.ceil(6.5 * (String(e.label || '').length + 5) + 21);
    if (gap < need) warnings.push(`Edge "${e.id}": the gap is ${gap}px but its label needs about ${need}px. Move the nodes apart or shorten the label.`);
  }
}
for (const n of nodes) if (!touched.has(n.id)) warnings.push(`Node "${n.id}" has no edge.`);

const usedEdges = new Set();
const edgeById = Object.fromEntries(edges.map(e => [e.id, e]));
if (!/<meta name="claude:search" content="[^"]+">/.test(html)) warnings.push('No <meta name="claude:search"> tag. A Claude artifact needs it. Build the file with scripts/build.mjs.');
for (const f of flows) {
  if (!/^[A-Za-z0-9-]+$/.test(f.id || '')) errors.push(`Flow id "${f.id}" must use only letters, digits and hyphens.`);
  if (/^(settings|sidebar|customize|upgrade|downloads|comment-.*)$/.test(f.id || '')) errors.push(`Flow id "${f.id}" is a reserved name on claude.ai. Use a different id.`);
  if (!f.name) errors.push(`Flow "${f.id}" has no name.`);
  if (!(f.steps || []).length) { errors.push(`Flow "${f.id}" has no steps.`); continue; }
  const reached = new Set();
  f.steps.forEach((s, i) => {
    if (!edgeIds.has(s.edge)) { errors.push(`Flow "${f.id}" step ${i + 1} names unknown edge "${s.edge}".`); return; }
    usedEdges.add(s.edge);
    const e = edgeById[s.edge];
    if (i && !reached.has(e.from)) warnings.push(`Flow "${f.id}" step ${i + 1} starts at "${e.from}", but no earlier step reached that node. Check the step order.`);
    reached.add(e.from).add(e.to);
  });
}
for (const e of edges) if (!usedEdges.has(e.id)) warnings.push(`Edge "${e.id}" is not used by a flow.`);

// --- browser ---
function chrome(url, budgetMs, profile) {
  const candidates = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', 'google-chrome', 'chromium', 'chromium-browser'].filter(Boolean);
  for (const bin of candidates) {
    const r = spawnSync(bin, ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${profile}`, `--virtual-time-budget=${budgetMs}`, '--dump-dom', url],
      { encoding: 'utf8', timeout: 90000, maxBuffer: 64 * 1024 * 1024 });
    if (r.error && r.error.code === 'ENOENT') continue;
    return r.stdout || '';
  }
  return null;
}
const attr = (dom, name) => ((dom.match(/<html[^>]*>/) || [''])[0].match(new RegExp(`${name}="([^"]*)"`)) || [])[1];
const count = (dom, re) => (dom.match(re) || []).length;

let browser = 'skipped (--no-browser)';
if (!errors.length && !args.includes('--no-browser')) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'architecture-live-'));
  const base = pathToFileURL(path.resolve(file)).href;
  try {
    for (const f of flows) {
      const n = f.steps.length;
      const flowNodes = new Set(f.steps.flatMap(s => [edgeById[s.edge].from, edgeById[s.edge].to])).size;
      const flowEdges = new Set(f.steps.map(s => s.edge)).size;
      // Step-through: stop on step 1.
      const one = chrome(`${base}#flow=${encodeURIComponent(f.id)}&step=1`, 3000, profile);
      if (one === null) { browser = 'skipped (Chrome not found; set CHROME_PATH)'; warnings.push('Browser check did not run: Chrome was not found.'); break; }
      if (attr(one, 'data-error')) { errors.push(`Browser: ${attr(one, 'data-error')}`); break; }
      for (const c of f === flows[0] && attr(one, 'data-crossings') ? attr(one, 'data-crossings').split(' | ') : []) {
        const [edge, node] = c.replace(/&gt;/g, '>').split(' > ');
        errors.push(`Edge "${edge}" goes through node "${node}". No free path was found. Move a node, or add "via" waypoints to the edge.`);
      }
      if (count(one, /class="node/g) !== nodes.length || count(one, /class="line"/g) !== edges.length) errors.push(`Browser: flow "${f.id}" did not draw all nodes and edges.`);
      if (attr(one, 'data-step') !== '1' || count(one, /class="edge active"/g) !== 1) errors.push(`Browser: flow "${f.id}" did not stop on step 1 with one active edge.`);
      // Play: run to the end.
      const end = chrome(`${base}#flow=${encodeURIComponent(f.id)}&once`, n * 3000 + 5000, profile);
      if (attr(end, 'data-state') !== 'done' || attr(end, 'data-step') !== String(n)) {
        errors.push(`Browser: flow "${f.id}" did not play to the end (state=${attr(end, 'data-state')}, step=${attr(end, 'data-step')} of ${n}).`);
      }
      if (count(end, /class="node[^"]* lit/g) !== flowNodes) errors.push(`Browser: flow "${f.id}" highlighted ${count(end, /class="node[^"]* lit/g)} nodes, expected ${flowNodes}.`);
      if (count(end, /class="edge (done|active)"/g) !== flowEdges) errors.push(`Browser: flow "${f.id}" marked ${count(end, /class="edge (done|active)"/g)} edges, expected ${flowEdges}.`);
      browser = 'passed (each flow: step 1 stop, then play to the end)';
    }
  } finally {
    fs.rmSync(profile, { recursive: true, force: true });
  }
  if (errors.length) browser = 'failed';
} else if (errors.length) browser = 'skipped (fix the data errors first)';

for (const w of warnings) console.log(`WARN  ${w}`);
for (const e of errors) console.log(`ERROR ${e}`);
console.log(`${nodes.length} nodes, ${edges.length} edges, ${flows.length} flows. Browser check: ${browser}.`);
console.log(errors.length ? `FAIL (${errors.length} errors, ${warnings.length} warnings)` : `PASS (${warnings.length} warnings)`);
process.exit(errors.length ? 1 : 0);
