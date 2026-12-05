// Course thumbnails for the demo data: a gradient with the course title, rendered with sharp.
const path = require('node:path');
const sharp = require(path.join(__dirname, '../../node_modules/sharp'));

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

async function thumbnail(label, from, to) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>
    <rect width="800" height="450" fill="url(#g)"/>
    <circle cx="660" cy="90" r="140" fill="#ffffff" opacity="0.12"/><circle cx="120" cy="420" r="110" fill="#ffffff" opacity="0.10"/>
    <text x="60" y="250" font-family="DejaVu Sans, Segoe UI, Arial" font-size="60" font-weight="700" fill="#ffffff">${escape(label)}</text></svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

module.exports = { thumbnail };
