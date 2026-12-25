const fs = require('node:fs');
const path = require('node:path');
const { deflateSync, crc32 } = require('node:zlib');
const { loadFont } = require('./cover-font');

const width = 1200, height = 630, stride = width + 1;
const ink = [21, 25, 26];
const cream = [255, 249, 234];
const gold = [255, 190, 84];
const muted = [182, 194, 192];
const palette = [cream, gold, muted, [221, 111, 62], [66, 76, 76]].flatMap(color =>
  Array.from({ length: 17 }, (_, level) =>
    color.map((v, i) => Math.round(ink[i] + (v - ink[i]) * level / 16))).flat());

function uint(n) {
  const bytes = Buffer.alloc(4);
  bytes.writeUInt32BE(n);
  return bytes;
}

function chunk(type, data) {
  const bytes = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([uint(data.length), bytes, uint(crc32(bytes))]);
}

function png(pixels) {
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([uint(width), uint(height), Buffer.from([8, 3, 0, 0, 0])])),
    chunk('PLTE', Buffer.from(palette)),
    chunk('IDAT', deflateSync(pixels, { level: 3 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

function wrap(font, text) {
  const limit = 1064;
  const topics = text.split(' · ');
  if (topics.length > 1 && topics.length <= 3) {
    for (const size of [86, 78, 70, 64, 58]) {
      if (topics.every(topic => font.width(topic, size) <= limit)) return { lines: topics, size };
    }
  }
  for (const size of [86, 78, 70, 64, 58, 52, 46, 40, 34]) {
    const lines = [];
    let line = '';
    for (const word of text.split(' ')) {
      const next = line ? line + ' ' + word : word;
      if (font.width(next, size) <= limit) { line = next; continue; }
      if (line) lines.push(line);
      line = '';
      for (const char of word) {
        if (font.width(line + char, size) > limit) { lines.push(line); line = ''; }
        line += char;
      }
    }
    if (line) lines.push(line);
    if (lines.length * Math.round(size * 1.09) > 340) continue;
    // Move complete words onto short last lines when the result is more balanced.
    for (let i = lines.length - 1; i > 0; i--) {
      const left = lines[i - 1].split(' ');
      while (left.length > 1) {
        const right = left.at(-1) + ' ' + lines[i];
        if (font.width(right, size) >= font.width(left.join(' '), size)) break;
        left.pop();
        lines[i - 1] = left.join(' ');
        lines[i] = right;
      }
    }
    return { lines, size };
  }
  throw new Error('Cover headline is too long: ' + text);
}

function coverRenderer(publicDir) {
  const font = loadFont();
  const dir = path.join(publicDir, 'og');
  fs.mkdirSync(dir, { recursive: true });
  // Palette index zero is the background. Each row begins with the PNG filter byte.
  const base = Buffer.alloc(stride * height);
  const paint = (pixels, color) => (x, y, alpha) => {
    if (x < 0 || x >= width || y < 0 || y >= height) throw new Error('Cover text outside canvas');
    pixels[y * stride + 1 + x] = 17 * color + alpha;
  };
  for (let y = 52; y < 116; y++) {
    for (let x = 64; x < 128; x++) {
      const u = x - 64, v = y - 52;
      if (Math.hypot(Math.max(0, Math.abs(u - 31.5) - 19), Math.max(0, Math.abs(v - 31.5) - 19)) > 13) continue;
      if ((Math.abs(u + Math.abs(v - 31) - 31) <= 4 && Math.abs(v - 31) <= 15) ||
          (u >= 33 && u <= 51 && v >= 42 && v <= 47)) continue;
      base[y * stride + x + 1] = 33;
    }
  }
  for (const y of [149, 150]) base.fill(84, y * stride + 65, y * stride + 1137);
  for (let y = 505; y < height; y++) {
    for (let x = 836; x < width; x++) {
      const n = Math.floor((x + (y - 505) * 0.7 - 933) / 48);
      if (n >= 0 && n % 2 === 0) base[y * stride + x + 1] = [84, 67, 33, 16][n / 2];
    }
  }
  font.draw('CodeWithLLM', 39, 148, 98, paint(base, 0));

  return (post, language) => {
    const pixels = Buffer.from(base);
    const clean = value => [...value.normalize('NFC').replaceAll('‑', '-')].filter(font.supports).join('').replace(/\s+/g, ' ').trim();
    const label = post.date ? post.date.slice(0, 10).replaceAll('-', ' / ') :
      (language === 'uk' ? 'ПОСІБНИК' : 'GUIDE');
    const date = label + '     ' + (language === 'uk' ? 'UA' : 'EN');
    font.draw(date, 29, 1136 - font.width(date, 29), 95, paint(pixels, 2));
    const { lines, size } = wrap(font, clean(post.headline) || 'CodeWithLLM');
    const gap = Math.round(size * 1.09);
    const first = Math.round(327 + size * 0.32 - (lines.length - 1) * gap / 2);
    lines.forEach((line, i) => font.draw(line, size, 64, first + i * gap, paint(pixels, 0)));
    const tags = [];
    for (const tag of post.tags) {
      const label = clean('#' + tag);
      if (tags.length < 3 && font.width([...tags, label].join('    '), 27) < 755) tags.push(label);
    }
    font.draw(tags.join('    ') || 'aicode.danvoronov.com', 27, 65, 564, paint(pixels, 1));
    const name = language + '-' + (post.date || post.route).replace(/[:/]/g, '-') + '.png';
    fs.writeFileSync(path.join(dir, name), png(pixels));
    return '/og/' + name;
  };
}

module.exports = { coverRenderer };
