// Gera a imagem de capa (1600x900 PNG) de um artigo, no estilo do blog, sem serviços externos nem custo.
//
//   node scripts/cover-server.mjs content/posts/<slug>.md
//
// Sobe um servidor local temporário; abra o endereço mostrado (no navegador do app ou no seu). A página desenha a capa
// com as fontes do blog (public/fonts), salva `content/posts/<slug>.cover.png` e o servidor encerra sozinho.
// A imagem é enviada no Studio, junto com o texto alternativo (coverAlt do artigo).
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { parseFrontMatter } from './post-to-ndjson.mjs';

const input = process.argv[2];
if (!input) {
  console.error('Uso: node scripts/cover-server.mjs content/posts/<slug>.md');
  process.exit(2);
}
const { meta } = parseFrontMatter(readFileSync(input, 'utf8'));
for (const key of ['title', 'category', 'coverAlt']) {
  if (!meta[key]) {
    console.error(`Metadado ausente: ${key}`);
    process.exit(1);
  }
}
const out = resolve(dirname(input), `${basename(input, '.md')}.cover.png`);
const fontsDir = resolve(import.meta.dirname, '../public/fonts');
const PORT = Number(process.env.COVER_PORT ?? 8803);

const page = `<!doctype html><meta charset="utf-8"><title>Capa</title>
<style>
@font-face { font-family: Lora; font-weight: 400 700; src: url('/fonts/lora-normal-latin.woff2') format('woff2'); }
@font-face { font-family: Inter; font-weight: 400 700; src: url('/fonts/inter-normal-latin.woff2') format('woff2'); }
body { margin: 0; background: #222; color: #fff; font: 14px sans-serif; }
canvas { width: 100%; max-width: 960px; display: block; }
</style>
<canvas id="c" width="1600" height="900"></canvas><p id="s">Gerando…</p>
<script>
(async () => {
  const meta = await (await fetch('/meta.json')).json();
  await Promise.all([document.fonts.load('600 80px Lora'), document.fonts.load('600 28px Inter'), document.fonts.load('600 44px Lora')]);
  const c = document.getElementById('c'), x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 1600, 900);
  g.addColorStop(0, '#1e3a8a'); g.addColorStop(1, '#0b1730');
  x.fillStyle = g; x.fillRect(0, 0, 1600, 900);
  x.fillStyle = 'rgba(143,180,255,0.10)'; x.beginPath(); x.arc(1350, 160, 380, 0, 7); x.fill();
  x.fillStyle = 'rgba(255,255,255,0.05)'; x.beginPath(); x.arc(1480, 820, 300, 0, 7); x.fill();
  x.fillStyle = 'rgba(143,180,255,0.18)';
  for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(1010 + i * 52, 70 + j * 52, 3, 0, 7); x.fill(); }
  x.textBaseline = 'alphabetic';
  x.fillStyle = '#8fb4ff'; x.font = '600 30px Inter';
  x.fillText(meta.category.toUpperCase().split('').join(String.fromCharCode(8202)), 110, 150);
  x.fillStyle = '#fff';
  const lines = (size) => {
    x.font = '600 ' + size + 'px Lora';
    const words = meta.title.split(' '), rows = []; let row = '';
    for (const w of words) { const t = row ? row + ' ' + w : w; if (x.measureText(t).width > 1300 && row) { rows.push(row); row = w; } else row = t; }
    rows.push(row); return rows;
  };
  let size = 96, rows = lines(size);
  while (rows.length > 4 && size > 56) { size -= 6; rows = lines(size); }
  x.font = '600 ' + size + 'px Lora';
  const top = 450 - (rows.length * size * 1.18) / 2 + size;
  rows.forEach((r, i) => x.fillText(r, 110, top + i * size * 1.18));
  x.font = '600 52px Lora'; x.fillStyle = '#fff'; x.fillText('Blog', 110, 800);
  const w = x.measureText('Blog').width; x.fillStyle = '#8fb4ff'; x.fillText('.', 110 + w, 800);
  const res = await fetch('/save', { method: 'POST', body: c.toDataURL('image/png').split(',')[1] });
  document.getElementById('s').textContent = res.ok ? 'Capa salva. Pode fechar esta aba.' : 'Falha ao salvar.';
})();
</script>`;

const server = createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/save') {
    let body = '';
    req.on('data', (d) => (body += d));
    req.on('end', () => {
      writeFileSync(out, Buffer.from(body, 'base64'));
      console.log(`Capa salva em ${out}`);
      res.end('ok');
      setTimeout(() => process.exit(0), 200);
    });
  } else if (req.url === '/meta.json') {
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ title: meta.title, category: meta.category }));
  } else if (req.url?.startsWith('/fonts/') && /^\/fonts\/[\w.-]+\.woff2$/.test(req.url) && existsSync(resolve(fontsDir, basename(req.url)))) {
    res.setHeader('content-type', 'font/woff2');
    res.end(readFileSync(resolve(fontsDir, basename(req.url))));
  } else {
    res.setHeader('content-type', 'text/html; charset=utf-8');
    res.end(page);
  }
});
server.listen(PORT, '127.0.0.1', () => console.log(`Abra http://localhost:${PORT}/ para gerar a capa (encerra sozinho ao salvar).`));
setTimeout(() => {
  console.error('Tempo esgotado sem gerar a capa.');
  process.exit(1);
}, 120_000);
