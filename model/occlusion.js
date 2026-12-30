// Bake diffuse contact shading with orthographic depth maps distributed over a sphere.
// This runs once during export. No runtime shadow pass or texture requests.
import * as T from 'three';
export function shade(root) {
  const size = 896,
    half = size / 2,
    density = 480,
    samples = 42;
  root.updateMatrixWorld();
  const meshes = [];
  let count = 0;
  root.traverse((m) => {
    if (m.isMesh) {
      meshes.push({ m, offset: count });
      count += m.geometry.attributes.position.count;
    }
  });
  const pos = new Float32Array(count * 3),
    norm = new Float32Array(count * 3),
    px = new Float32Array(count),
    py = new Float32Array(count),
    pz = new Float32Array(count);
  const amount = new Float32Array(count),
    total = new Float32Array(count),
    depth = new Float32Array(size * size);
  for (const { m, offset } of meshes) {
    const g = m.geometry.clone().applyMatrix4(m.matrixWorld);
    pos.set(g.attributes.position.array, offset * 3);
    norm.set(g.attributes.normal.array, offset * 3);
  }
  for (let pass = 0; pass < samples; pass++) {
    const d = new T.Vector3().setFromSphericalCoords(
      1,
      Math.acos(1 - (2 * (pass + 0.5)) / samples),
      pass * 2.399963,
    );
    const u = new T.Vector3().crossVectors(d, new T.Vector3(0, 1, 0)).normalize(),
      v = new T.Vector3().crossVectors(d, u);
    depth.fill(-5);
    for (let i = 0; i < count; i++) {
      const x = pos[3 * i],
        y = pos[3 * i + 1] - 0.55,
        z = pos[3 * i + 2];
      px[i] = half + density * (x * u.x + y * u.y + z * u.z);
      py[i] = half + density * (x * v.x + y * v.y + z * v.z);
      pz[i] = x * d.x + y * d.y + z * d.z;
    }
    for (const { m, offset } of meshes) {
      const idx = m.geometry.index.array;
      for (let i = 0; i < idx.length; i += 3) {
        const a = idx[i] + offset,
          b = idx[i + 1] + offset,
          c = idx[i + 2] + offset;
        const x = px[a],
          y = py[a],
          bx = px[b] - x,
          by = py[b] - y,
          cx = px[c] - x,
          cy = py[c] - y;
        const det = bx * cy - by * cx;
        if (Math.abs(det) < 0.001) continue;
        const x0 = Math.max(0, Math.ceil(Math.min(x, px[b], px[c]))),
          x1 = Math.min(size - 1, Math.max(x, px[b], px[c]));
        const y0 = Math.max(0, Math.ceil(Math.min(y, py[b], py[c]))),
          y1 = Math.min(size - 1, Math.max(y, py[b], py[c]));
        for (let j = y0; j <= y1; j++)
          for (let k = x0; k <= x1; k++) {
            const t = ((k - x) * cy - (j - y) * cx) / det,
              r = ((j - y) * bx - (k - x) * by) / det;
            if (t < 0 || r < 0 || t + r > 1) continue;
            const index = j * size + k;
            depth[index] = Math.max(depth[index], (1 - t - r) * pz[a] + t * pz[b] + r * pz[c]);
          }
      }
    }
    for (let i = 0; i < count; i++) {
      const dot = d.x * norm[i * 3] + d.y * norm[i * 3 + 1] + d.z * norm[i * 3 + 2];
      if (dot <= 0.05) continue;
      total[i] += dot;
      const distance = depth[Math.round(py[i]) * size + Math.round(px[i])] - pz[i];
      if (distance > 0.0017 / dot) amount[i] += dot / (1 + distance * 2.5);
    }
  }
  for (const { m, offset } of meshes) {
    const g = m.geometry,
      n = g.attributes.position.count,
      color = new Uint8Array(3 * n);
    for (let j = 0; j < n; j++) {
      const occluded = amount[offset + j] / (total[offset + j] || 1);
      color.fill(Math.round(255 * Math.pow(1 - 0.91 * occluded, 1.62)), j * 3, j * 3 + 3);
    }
    g.setAttribute('color', new T.BufferAttribute(color, 3, true));
    m.material.vertexColors = true;
  }
}
