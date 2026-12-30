// All six maps are generated here. The instrument face uses a system font,
// so the rasterized dial can vary across platforms.
import sharp from 'sharp';

async function instruments() {
  let svg =
    '<svg width="960" height="528" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 88"><rect width="160" height="88" fill="#e6e6e3"/><rect x="5" y="6" width="72" height="76" rx="5" fill="#303237"/><rect x="7" y="8" width="68" height="72" rx="3" fill="#15181e"/>';
  const write = (x, y, text, size = 4, color = '#393a3b') =>
    (svg +=
      '<text x="' +
      x +
      '" y="' +
      y +
      '" font-family="sans-serif" font-weight="600" font-size="' +
      size +
      '" text-anchor="middle" fill="' +
      color +
      '">' +
      text +
      '</text>');
  const p = (a, r) => [41 - r * Math.cos(a), 49 - r * Math.sin(a)];
  const line = (a, r, d, c, w) => {
    let [x, y] = p(a, r),
      [u, v] = p(a, d);
    svg += '<path d="M' + x + ' ' + y + 'L' + u + ' ' + v + '" stroke="' + c + '" stroke-width="' + w + '"/>';
  };
  for (let i = 0; i <= 6; i++) {
    const a = 0.015 + i * 0.508;
    line(a, 21, i % 2 ? 25 : 26, '#edece8', 1);
    if (!(i % 2)) write(...p(a, 30).map((x, j) => (j ? x + 2 : x)), i * 5, 6.2, '#efeee5');
  }
  for (let i = 0; i <= 4; i++) {
    const a = i * 0.64;
    line(a, 16, 19, '#e5a331', 0.7);
    const [x, y] = p(a, 13);
    write(x, y + 1, i * 10, 3, '#e5a331');
  }
  write(40, 57, 'km/h', 3.4, '#ffc84d');
  write(41, 76, 'mph', 4, '#e7e7e5');
  svg += '<rect x="21" y="60" width="40" height="10" rx="1" fill="#06080c"/>';
  for (let i = 0; i < 5; i++) {
    svg +=
      '<rect x="' +
      (22 + 7.8 * i) +
      '" y="61" width="7" height="8" rx=".8" fill="' +
      (i === 4 ? '#c6c7c1' : '#303039') +
      '"/>';
    write(25.5 + i * 7.8, 66.5, '–', 5, i === 4 ? '#333333' : '#eeeeee');
  }
  for (const [label, x, y, c] of [
    ['HIGH BEAM', 95, 17, '#282c85'],
    ['TURN', 95, 44, '#ed9318'],
    ['OIL', 95, 71, '#99291a'],
    ['START', 132, 71, '#225748'],
  ]) {
    write(x, y - 7, label, 4.4);
    svg +=
      '<rect x="' +
      (x - 9) +
      '" y="' +
      (y - 5) +
      '" width="18" height="10" rx="4" fill="#4c4b46"/><rect x="' +
      (x - 8.5) +
      '" y="' +
      (y - 4.5) +
      '" width="17" height="9" rx="4" fill="' +
      c +
      '"/>';
    for (let j = -3; j <= 3; j++)
      svg +=
        '<path d="M' + (x - 6) + ' ' + (y + j) + 'h12" stroke="#080707" opacity=".26" stroke-width=".35"/>';
  }
  write(132, 10, 'IGNITION', 4.6);
  write(132, 16, 'START', 3.8);
  write(115, 24, 'OFF', 3.6);
  write(148, 24, 'RUN', 3.6);
  svg += '</svg>';
  return sharp(Buffer.from(svg))
    .resize(1024, 512, { fit: 'fill' })
    .png({ palette: true, colours: 128 })
    .toBuffer();
}
function grain(n, scale, seed = 115) {
  const pixels = Buffer.alloc(n * n * 3);
  const noise = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296 - 0.5;
  const field = Array.from({ length: n * n }, noise);
  const value = (x, y) => field[((x + n) % n) + n * ((y + n) % n)];
  for (let i = 0; i < n * n; i++) {
    const x = i % n,
      y = Math.floor(i / n);
    const a = (value(x + 1, y) - value(x - 1, y)) * scale,
      b = (value(x, y + 1) - value(x, y - 1)) * scale;
    pixels[i * 3] = 128 + a;
    pixels[i * 3 + 1] = 128 + b;
    pixels[i * 3 + 2] = Math.sqrt(127 * 127 - a * a - b * b) + 128;
  }
  return sharp(pixels, { raw: { width: n, height: n, channels: 3 } })
    .png()
    .toBuffer();
}
async function weather() {
  let seed = 53;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const size = 256,
    h = 64,
    gray = Buffer.alloc(size * h * 3);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < size; x++) {
      const i = (x + y * size) * 3;
      const speck = rand() < 0.045 ? rand() * 47 : 0,
        edge = Math.pow(Math.abs((y - 32) / 32), 6);
      const value = 250 - rand() * 13 - speck - 16 * edge * (1 + Math.sin(x * 0.095));
      gray[i] = value;
      gray[i + 1] = value - speck * 0.38;
      gray[i + 2] = value - speck * 0.62 - edge * 9;
    }
  return sharp(gray, { raw: { width: size, height: h, channels: 3 } })
    .jpeg({ quality: 85 })
    .toBuffer();
}
// Fluted reflector, concentric prisms and a red waffle lens. Small tiling-free maps.
async function optics(kind) {
  const n = kind === 'beam' ? 256 : 128,
    w = Buffer.alloc(3 * n * n);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = (2 * i) / n - 1,
        y = (2 * j) / n - 1,
        r = Math.hypot(x, y),
        pi = Math.PI;
      const groove = (t, k) => Math.pow(Math.abs(Math.cos(t * k * pi)), 7);
      let f =
        kind === 'beam'
          ? 0.735 +
            0.17 * Math.tanh(y * 7) +
            0.105 * Math.cos(5 * r) +
            0.085 * Math.sin(37 * x) -
            0.19 * groove(x, 14) -
            0.041 * groove(y, 8) +
            0.14 * groove(r, 1)
          : kind === 'amber'
            ? 0.91 -
              0.17 * groove(r, 9) -
              0.24 * Math.min(r, 1) * groove(Math.atan2(y, x) / pi, 26) -
              0.11 * r * r
            : 0.82 + 0.1 * Math.cos(r * 6) - 0.21 * groove(x, 14) - 0.17 * groove(y, 8);
      if (kind === 'beam' && Math.abs(r - 0.88) < 0.024) f *= 0.74;
      if (kind === 'beam' && r < 0.245)
        f += 0.22 * Math.sin(r * 41) * (0.245 - r) * 5 - 0.24 * Math.exp(-r * r * 90);
      const v = Math.max(0, Math.min(255, Math.floor(f * 255)));
      w.fill(v, 3 * (i + n * j), 3 * (i + n * j + 1));
    }
  return sharp(w, { raw: { width: n, height: n, channels: 3 } })
    .png({ palette: true, colours: 64 })
    .toBuffer();
}

// GLTFExporter produced a single binary buffer for the geometry.
// Append aligned image data and point each material at its embedded map.
export async function detail(input) {
  const src = Buffer.from(input),
    size = src.readUInt32LE(12);
  const json = JSON.parse(src.subarray(20, 20 + size).toString());
  const chunks = [src.subarray(28 + size)];
  json.images = [];
  json.textures = [];
  json.samplers = [{ magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 }];
  const pad = (n) => Buffer.alloc((4 - (n % 4)) % 4);
  function addTexture(materialName, data, normal = false, mimeType = 'image/png') {
    const mat = json.materials.find((m) => m.name === materialName);
    if (!mat) throw Error('Missing ' + materialName);
    const bufferView =
      json.bufferViews.push({
        buffer: 0,
        byteLength: data.length,
        byteOffset: chunks.reduce((a, c) => a + c.length, 0),
      }) - 1;
    chunks.push(data, pad(data.length));
    const source = json.images.push({ bufferView, mimeType, name: materialName }) - 1;
    const index = json.textures.push({ source, sampler: 0 }) - 1;
    if (normal) mat.normalTexture = { index, scale: normal };
    else mat.pbrMetallicRoughness.baseColorTexture = { index };
  }
  addTexture('Fluted glass', await optics('beam'));
  addTexture('Amber lens', await optics('amber'));
  addTexture('Tail lens', await optics('tail'));
  addTexture('Instruments', await instruments());
  addTexture('Vinyl', await grain(128, 48), 0.56);
  addTexture('Brushed aluminum', await weather(), false, 'image/jpeg');
  const binary = Buffer.concat(chunks);
  json.buffers[0].byteLength = binary.length;
  const str = Buffer.from(JSON.stringify(json)),
    text = Buffer.concat([str, pad(str.length).fill(32)]);
  const out = Buffer.alloc(28 + text.length + binary.length);
  out.write('glTF');
  out.writeUInt32LE(2, 4);
  out.writeUInt32LE(out.length, 8);
  out.writeUInt32LE(text.length, 12);
  out.write('JSON', 16);
  text.copy(out, 20);
  out.writeUInt32LE(binary.length, 20 + text.length);
  out.write('BIN', 24 + text.length);
  binary.copy(out, 28 + text.length);
  return new Uint8Array(out);
}
