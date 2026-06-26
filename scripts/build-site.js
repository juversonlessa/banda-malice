/**
 * Reestrutura o site desempacotado em public/ pronto para evolução e deploy.
 * Não altera design nem funcionalidade — apenas organização de arquivos.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const RAW = path.join(ROOT, 'unpacked', 'index.raw.html');
const PUBLIC = path.join(ROOT, 'public');

const ASSET_MAP = {
  '61531845-4a7d-4125-b248-fea3802ff489.jpeg': 'images/hero-bg.jpeg',
  '66d2d902-e307-4192-a683-3054a9cf1351.png': 'images/album-cover.png',
  '9d82a4ae-cee7-44a3-979c-d545fcc96b75.png': 'images/band-photo.png',
  'f9345570-22cb-43c0-8292-2dec441aae9d.png': 'images/member-placeholder.png',
  'd5499db9-d075-403c-8c2d-6dc3ac15ae58.png': 'images/single-cover.png',
  'c4dd1a76-f883-4985-8164-1331b1269287.js': 'js/vendor/dc-runtime.js',
  '8090dd9c-cfdf-4c83-93b1-833ae05258c0.js': 'js/vendor/image-slot.js',
};

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyAssets() {
  const srcAssets = path.join(ROOT, 'unpacked', 'assets');
  for (const [uuidName, destRel] of Object.entries(ASSET_MAP)) {
    const src = path.join(srcAssets, uuidName);
    const dest = path.join(PUBLIC, 'assets', destRel);
    ensureDir(path.dirname(dest));
    fs.copyFileSync(src, dest);
  }

  const fontsDir = path.join(PUBLIC, 'assets', 'fonts');
  ensureDir(fontsDir);
  for (const file of fs.readdirSync(srcAssets)) {
    if (file.endsWith('.woff2')) {
      fs.copyFileSync(path.join(srcAssets, file), path.join(fontsDir, file));
    }
  }
}

function extractBetween(html, startRe, endTag) {
  const start = html.search(startRe);
  if (start < 0) return null;
  const openEnd = html.indexOf('>', start) + 1;
  const closeStart = html.indexOf(endTag, openEnd);
  return html.slice(openEnd, closeStart).trim();
}

function rewritePaths(content) {
  let out = content;
  for (const [uuidName, destRel] of Object.entries(ASSET_MAP)) {
    out = out.split(`assets/${uuidName}`).join(`/assets/${destRel}`);
  }
  out = out.replace(/url\("assets\/([a-f0-9-]+\.woff2)"\)/g, 'url("/assets/fonts/$1")');
  return out;
}

function build() {
  if (!fs.existsSync(RAW)) {
    require('./unpack-bundle.js');
  }

  const html = fs.readFileSync(RAW, 'utf8');

  const fontsCss = extractBetween(html, /<style>/, '</style>');
  const siteCssStart = html.indexOf('<style>\n  *{ box-sizing:border-box');
  const siteCssEnd = html.indexOf('</style>', siteCssStart);
  const siteCss = html.slice(html.indexOf('>', siteCssStart) + 1, siteCssEnd).trim();

  const appScriptStart = html.indexOf('<script type="text/x-dc"');
  const appScriptOpenEnd = html.indexOf('>', appScriptStart) + 1;
  const appScriptEnd = html.indexOf('</script>', appScriptOpenEnd);
  const appScript = html.slice(appScriptOpenEnd, appScriptEnd).trim();

  const bodyStart = html.indexOf('<div style="position:relative; width:100%');
  const bodyEnd = html.indexOf('</x-dc>');
  const bodyContent = html.slice(bodyStart, bodyEnd).trim();

  ensureDir(path.join(PUBLIC, 'css'));
  ensureDir(path.join(PUBLIC, 'js'));
  copyAssets();

  fs.writeFileSync(path.join(PUBLIC, 'css', 'fonts.css'), rewritePaths(fontsCss));
  fs.writeFileSync(path.join(PUBLIC, 'css', 'site.css'), siteCss);
  fs.writeFileSync(path.join(PUBLIC, 'js', 'app.js'), appScript);

  const indexHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Banda Malice — Rock de Brasília</title>
  <meta name="description" content="Banda Malice — rock alternativo de Brasília. Ouça o álbum de estreia Sob a Pele, confira a agenda de shows e entre em contato para booking.">
  <meta name="theme-color" content="#08080a">
  <script src="/assets/js/vendor/dc-runtime.js"></script>
</head>
<body>
<x-dc>
<helmet>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="/css/fonts.css">
  <link rel="stylesheet" href="/css/site.css">
  <script src="/assets/js/vendor/image-slot.js"></script>
</helmet>

${rewritePaths(bodyContent)}

</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1280,"height":900},"accentColor":{"editor":"color","default":"#e01717","tsType":"string"},"showPastShows":{"editor":"boolean","default":true,"tsType":"boolean"}}'>
${appScript}
</script>
</body>
</html>
`;

  fs.writeFileSync(path.join(PUBLIC, 'index.html'), indexHtml);
  console.log('Site built at', PUBLIC);
}

build();
