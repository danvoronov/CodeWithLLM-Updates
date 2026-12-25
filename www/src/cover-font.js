// Only the subset of TrueType needed for static Latin and Cyrillic headlines.
// Read the build host's bold face once and cache antialiased glyphs by size.
const fs = require('node:fs');

function loadFont() {
  const file = [
    process.env.COVER_FONT,
    '/usr/share/fonts/liberation/LiberationSans-Bold.ttf',
    '/usr/share/fonts/truetype/liberation2/LiberationSans-Bold.ttf',
    '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
    '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
    '/usr/share/fonts/noto/NotoSans-Bold.ttf',
    'C:/Windows/Fonts/arialbd.ttf',
    '/System/Library/Fonts/Supplemental/Arial Bold.ttf'
  ].find(name => name && fs.existsSync(name));
  if (!file) throw new Error('Set COVER_FONT to a Latin/Cyrillic .ttf font for social cards');
  const data = fs.readFileSync(file);
  const u16 = offset => data.readUInt16BE(offset);
  const i16 = offset => data.readInt16BE(offset);
  const u32 = offset => data.readUInt32BE(offset);
  const tables = {};
  for (let i = 0; i < u16(4); i++) {
    const offset = 12 + i * 16;
    tables[data.toString('ascii', offset, offset + 4)] = u32(offset + 8);
  }
  const { head, hhea, hmtx, loca, glyf, cmap } = tables;
  if (!glyf || !cmap) throw new Error('COVER_FONT must use TrueType outlines');
  const units = u16(head + 18);
  const metrics = u16(hhea + 34);
  const location = i16(head + 50) ? id => u32(loca + id * 4) : id => u16(loca + id * 2) * 2;
  let map;
  for (let i = 0; i < u16(cmap + 2); i++) {
    const offset = cmap + u32(cmap + 8 + 8 * i);
    if (u16(offset) === 4) { map = offset; break; }
  }
  if (!map) throw new Error('COVER_FONT needs a Unicode format 4 character map');
  const segments = u16(map + 6) / 2;
  function glyphId(code) {
    for (let i = 0; i < segments; i++) {
      const end = map + 14 + i * 2;
      if (code > u16(end)) continue;
      const start = end + 2 + segments * 2;
      if (code < u16(start)) return 0;
      const delta = i16(start + segments * 2);
      const range = start + segments * 4;
      const id = u16(range) ? u16(range + u16(range) + (code - u16(start)) * 2) : code;
      return id ? (id + delta) & 65535 : 0;
    }
    return 0;
  }

  function contours(id, depth = 0) {
    if (location(id) === location(id + 1)) return [];
    if (depth > 8) throw new Error('Invalid composite glyph');
    const base = glyf + location(id);
    const count = i16(base);
    let p = base + 10;
    if (count < 0) {
      const paths = [];
      let flags;
      do {
        flags = u16(p);
        const child = u16(p + 2);
        p += 4;
        const word = flags & 1;
        const x = word ? i16(p) : data.readInt8(p);
        const y = word ? i16(p + 2) : data.readInt8(p + 1);
        p += word ? 4 : 2;
        const scale = () => { p += 2; return i16(p - 2) / 16384; };
        let a = 1, b = 0, c = 0, d = 1;
        if (flags & 8) a = d = scale();
        if (flags & 64) { a = scale(); d = scale(); }
        if (flags & 128) { a = scale(); b = scale(); c = scale(); d = scale(); }
        for (const path of contours(child, depth + 1)) {
          paths.push(path.map(point => ({
            x: point.x * a + point.y * c + x, y: point.x * b + point.y * d + y, on: point.on
          })));
        }
      } while (flags & 32);
      return paths;
    }
    if (!count) return [];
    const ends = Array.from({ length: count }, (_, i) => u16(p + 2 * i));
    p += count * 2;
    p += 2 + u16(p);
    const flags = [];
    while (flags.length <= ends.at(-1)) {
      const flag = data[p++];
      const repeat = flag & 8 ? data[p++] : 0;
      for (let i = 0; i <= repeat; i++) flags.push(flag);
    }
    function axis(short, same) {
      let pos = 0;
      return flags.map(flag => {
        if (flag & short) pos += data[p++] * (flag & same ? 1 : -1);
        else if (!(flag & same)) { pos += i16(p); p += 2; }
        return pos;
      });
    }
    const xs = axis(2, 16), ys = axis(4, 32);
    const points = flags.map((flag, i) => ({ x: xs[i], y: ys[i], on: flag & 1 }));
    return ends.map((end, i) => points.slice(i ? ends[i - 1] + 1 : 0, end + 1));
  }

  const cache = new Map();
  function glyph(char) {
    if (!cache.has(char)) {
      const id = glyphId(char.codePointAt(0));
      cache.set(char, { id, width: u16(hmtx + Math.min(id, metrics - 1) * 4), masks: new Map() });
    }
    return cache.get(char);
  }
  function width(text, size) {
    let total = 0;
    for (const char of text) total += glyph(char).width;
    return Math.round(total * size / units);
  }
  function draw(text, size, x, baseline, paint) {
    for (const char of text) {
      const { id, width, masks } = glyph(char);
      if (!masks.has(size)) masks.set(size, rasterize(contours(id), size / units));
      const left = Math.round(x);
      for (const [dx, dy, alpha] of masks.get(size)) paint(left + dx, baseline + dy, alpha);
      x += width * size / units;
    }
  }
  return { width, draw, supports: char => glyph(char).id !== 0 };
}

// Flatten quadratic curves, then scan at four subpixels per axis.
function rasterize(paths, scale) {
  const rows = new Map();
  function line(a, b) {
    if (a.y > b.y) [a, b] = [b, a];
    for (let y = Math.ceil(a.y - 0.5); y + 0.5 < b.y; y++) {
      if (!rows.has(y)) rows.set(y, []);
      rows.get(y).push(a.x + (b.x - a.x) * (y + 0.5 - a.y) / (b.y - a.y));
    }
  }
  for (const path of paths) {
    const points = [];
    for (const [i, point] of path.entries()) {
      const next = path[(i + 1) % path.length];
      points.push({ x: point.x * scale * 4, y: -point.y * scale * 4, on: point.on });
      if (!point.on && !next.on) {
        points.push({ x: (point.x + next.x) * scale * 2, y: -(point.y + next.y) * scale * 2, on: true });
      }
    }
    for (const [i, a] of points.entries()) {
      if (!a.on) continue;
      const b = points[(i + 1) % points.length];
      if (b.on) { line(a, b); continue; }
      const c = points[(i + 2) % points.length];
      let last = a;
      for (let j = 1; j <= 8; j++) {
        const t = j / 8, u = 1 - t;
        const next = { x: u*u*a.x + 2*u*t*b.x + t*t*c.x, y: u*u*a.y + 2*u*t*b.y + t*t*c.y };
        line(last, next);
        last = next;
      }
    }
  }
  const pixels = new Map();
  for (const [y, xs] of rows) {
    xs.sort((a, b) => a - b);
    const row = Math.floor(y / 4);
    if (!pixels.has(row)) pixels.set(row, new Map());
    const coverage = pixels.get(row);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      for (let x = Math.ceil(xs[i] - 0.5); x + 0.5 < xs[i + 1]; x++) {
        const col = Math.floor(x / 4);
        coverage.set(col, (coverage.get(col) || 0) + 1);
      }
    }
  }
  return [...pixels].flatMap(([y, row]) => [...row].map(([x, alpha]) => [x, y, alpha]));
}

module.exports = { loadFont };
