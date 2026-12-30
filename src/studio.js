import * as T from "three";
// Analytic softboxes and a dark horizon for chrome. No third-party environment map.
export function studio() {
  const w = 512,
    h = 256,
    pixels = new Float32Array(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const a = x / w,
        b = y / h;
      let v = b < 0.43 ? 0.13 + 0.21 * (0.43 - b) : b < 0.55 ? 0.028 : 0.27;
      if (b > 0.83) v = 1.24;
      if (b > 0.58 && b < 0.8 && ((a > 0.075 && a < 0.26) || (a > 0.54 && a < 0.66))) v = 4.5;
      if (b > 0.32 && b < 0.75 && ((a > 0.38 && a < 0.42) || (a > 0.86 && a < 0.895))) v = 2.4;
      if (b > 0.45 && b < 0.48) v = 0.64;
      pixels.set(
        [v * (b < 0.45 ? 1.12 : 0.98), v, v * (b < 0.45 ? 0.85 : 1.02), 1],
        (y * w + x) * 4,
      );
    }
  const tex = new T.DataTexture(pixels, w, h, T.RGBAFormat, T.FloatType);
  tex.mapping = T.EquirectangularReflectionMapping;
  tex.needsUpdate = true;
  return tex;
}
