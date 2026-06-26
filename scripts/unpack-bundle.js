const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'entrega', 'index.html'), 'utf8');

function extractScript(type) {
  const re = new RegExp(`<script type="${type}">\\s*([\\s\\S]*?)\\s*</script>`);
  const match = html.match(re);
  if (!match) throw new Error(`Missing ${type}`);
  return JSON.parse(match[1]);
}

const manifest = extractScript('__bundler/manifest');
const extResources = extractScript('__bundler/ext_resources');
const template = extractScript('__bundler/template');

const outDir = path.join(ROOT, 'unpacked');
const assetsDir = path.join(outDir, 'assets');
fs.mkdirSync(assetsDir, { recursive: true });

const blobPaths = {};
for (const [uuid, entry] of Object.entries(manifest)) {
  let bytes = Buffer.from(entry.data, 'base64');
  if (entry.compressed) {
    bytes = zlib.gunzipSync(bytes);
  }
  const ext = entry.mime.split('/').pop().replace('javascript', 'js');
  const filename = `${uuid}.${ext === 'svg+xml' ? 'svg' : ext}`;
  const filePath = path.join(assetsDir, filename);
  fs.writeFileSync(filePath, bytes);
  blobPaths[uuid] = `assets/${filename}`;
}

const resourceMap = {};
for (const entry of extResources) {
  if (blobPaths[entry.uuid]) resourceMap[entry.id] = blobPaths[entry.uuid];
}

let output = template;
for (const [uuid, relPath] of Object.entries(blobPaths)) {
  output = output.split(uuid).join(relPath);
}

output = output.replace(/\s+integrity="[^"]*"/gi, '').replace(/\s+crossorigin="[^"]*"/gi, '');

fs.writeFileSync(path.join(outDir, 'index.raw.html'), output);
fs.writeFileSync(path.join(outDir, 'resource-map.json'), JSON.stringify(resourceMap, null, 2));

console.log('Unpacked', Object.keys(manifest).length, 'assets');
console.log('Template length:', output.length);
console.log('Output:', outDir);
