import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

// Right-handed, +X toward the headlamp, +Y up, +Z exhaust side.
// The drawing grid uses nominal millimetres. These are silhouette estimates.
export function createBike() {
  const root = new T.Group();
  root.name = 'Yamahopper';
  root.userData = { purpose: 'Illustrative exterior only', revision: 3 };
  const V = (p) => new T.Vector3(...p),
    pi = Math.PI,
    tau = 2 * pi,
    both = [-1, 1];
  const materials = new Map();
  function finish(name, color, metalness = 0.05, roughness = 0.5, glow = 0) {
    const m = new T.MeshStandardMaterial({
      name,
      color,
      metalness,
      roughness,
      emissive: color,
      emissiveIntensity: glow,
    });
    materials.set(m, name);
    return m;
  }
  const needle = finish('Needle', 0xffac32, 0.04, 0.35, 0.06);
  const face = finish('Instruments', 0xffffff, 0.02, 0.52),
    stamp = finish('Stamped alloy', 0x858480, 0.55, 0.47);
  const satin = finish('Cast aluminum', 0xbdbbb4, 0.56, 0.48),
    nickel = finish('Zinc steel', 0x87857f, 0.85, 0.32),
    shieldAlloy = finish('Brushed aluminum', 0xc9c5b9, 0.72, 0.44),
    cord = finish('Sleeving', 0x45454a, 0.16, 0.59);
  const blue = finish('Midnight enamel', 0x1c3474, 0.35, 0.215),
    cream = finish('Warm ivory', 0xffe9bf, 0.08, 0.35),
    chrome = finish('Bright chrome', 0xc3c7ca, 1, 0.118),
    metal = finish('Satin alloy', 0xaaa89e, 0.72, 0.37),
    dark = finish('Graphite metal', 0x373635, 0.68, 0.38),
    black = finish('Black enamel', 0x18191e, 0.32, 0.26),
    rubber = finish('Rubber', 0x212126, 0.02, 0.83),
    tread = finish('Tread', 0x28282b, 0.01, 0.78),
    leather = finish('Vinyl', 0x26252a, 0.055, 0.59),
    seam = finish('Welt', 0x494344, 0.1, 0.48),
    amber = finish('Amber lens', 0xff7808, 0.17, 0.19, 0.145),
    red = finish('Tail lens', 0xda2116, 0.22, 0.23, 0.095),
    lens = finish('Fluted glass', 0xfff8ea, 0.34, 0.24, 0.025),
    ivory = finish('Dial', 0xe6e2d8, 0.22, 0.34),
    bronze = finish('Pipe', 0x58463b, 0.64, 0.51);
  let group, buckets;

  // Each assembly becomes a selectable glTF node. Merge only the pieces
  // sharing both its assembly and its material to keep draw calls low.
  function start(id, name) {
    close();
    group = new T.Group();
    group.name = name;
    group.userData = { assembly: id, quality: 'illustration' };
    root.add(group);
    buckets = new Map();
  }
  function close() {
    if (!group) return;
    for (const [m, list] of buckets) {
      const g = mergeVertices(mergeGeometries(list), 0.00001);
      const ix = g.index.array,
        tri = [];
      for (let i = 0; i < ix.length; i += 3) {
        const a = ix[i],
          b = ix[i + 1],
          c = ix[i + 2];
        if (a !== b && b !== c && a !== c) tri.push(a, b, c);
      }
      g.setIndex(tri);
      if (m === leather) g.computeTangents();
      const mesh = new T.Mesh(g, m);
      mesh.name = group.name + ' • ' + materials.get(m);
      group.add(mesh);
    }
    // One local origin per collection, so assembly transforms remain editable.
    const center = new T.Box3().setFromObject(group).getCenter(new T.Vector3());
    group.position.copy(center);
    group.children.forEach((o) => o.geometry.translate(-center.x, -center.y, -center.z));
  }

  // Build in millimetres, then convert to metres for glTF. The lens and
  // heat shield patterns use planar projections in the bike's frame.
  function put(g, m, p = [0, 0, 0], rot = [0, 0, 0]) {
    if (rot.isQuaternion) g.applyQuaternion(rot);
    else g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)));
    g.translate(...p);
    g.scale(0.001, 0.001, 0.001);
    if (g.index) g = g.toNonIndexed();
    if (m === lens || m === red || (m === amber && group.userData.assembly !== 'controls')) {
      const pos = g.attributes.position,
        uv = [];
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i) * 1000,
          y = pos.getY(i) * 1000,
          z = pos.getZ(i) * 1000;
        if (m === lens) uv.push(0.5 + z / 150, 0.5 - (y - 624) / 150);
        if (m === red) uv.push(0.5 + z / 126, 0.5 - (y - 580) / 74);
        if (m === amber)
          uv.push(0.5 + (Math.abs(z) - (x < 0 ? 174 : 181)) / 66, 0.5 - (y - (x < 0 ? 499 : 831)) / 66);
      }
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    } else if (m === shieldAlloy) {
      const pos = g.attributes.position,
        uv = [];
      for (let i = 0; i < pos.count; i++) {
        const u = 1000 * pos.getX(i) + 480,
          v = 1000 * pos.getY(i) - 217;
        uv.push(0.5 + (0.99 * u - 0.139 * v) / 396, 0.5 + (0.139 * u + 0.99 * v) / 98);
      }
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    } else if (m !== face && m !== leather) g.deleteAttribute('uv');
    g.deleteAttribute('uv1');
    if (!buckets.has(m)) buckets.set(m, []);
    buckets.get(m).push(g);
  }
  const block = (p, d, r, m, rot) =>
    put(r ? new RoundedBoxGeometry(...d, 1, r) : new T.BoxGeometry(...d), m, p, rot);
  const oval = (p, d, m, rot, n = 16) =>
    put(new T.SphereGeometry(1, n, Math.ceil(n / 2)).scale(...d), m, p, rot);
  function rod(a, b, r, m, rEnd = r, n = 16) {
    const axis = V(b).sub(V(a));
    put(
      new T.CylinderGeometry(rEnd, r, axis.length(), Math.min(n, r < 8 ? 8 : r < 22 ? 12 : 32)),
      m,
      V(a).lerp(V(b), 0.5).toArray(),
      new T.Quaternion().setFromUnitVectors(V([0, 1, 0]), axis.normalize()),
    );
  }
  const disk = (x, y, z, r, depth, m, n = 32) =>
    rod([x, y, z - depth / 2], [x, y, z + depth / 2], r, m, r, n);
  const ring = (x, y, z, r, size, m, n = 48) =>
    put(new T.TorusGeometry(r, size, 5, Math.min(n, 48)), m, [x, y, z]);
  function curve(pts, r, m, n = 24, k = 9, closed = false) {
    put(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(pts.map(V), closed),
        r <= 4 ? Math.ceil(n * 0.78) : n,
        r,
        r <= 4 ? 5 : k,
        closed,
      ),
      m,
    );
  }
  function sheet(rows, m, flip = false) {
    const p = rows.flat(2),
      idx = [],
      w = rows[0].length;
    for (let i = 0; i < rows.length - 1; i++)
      for (let j = 0; j < w - 1; j++) {
        let a = i * w + j,
          b = a + w;
        idx.push(...(flip ? [a, a + 1, b, b, a + 1, b + 1] : [a, b, a + 1, b, b + 1, a + 1]));
      }
    let g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    if (m === leather) {
      const uv = [];
      for (let i = 0; i < rows.length; i++)
        for (let j = 0; j < w; j++) {
          const [x, y, z] = rows[i][j];
          uv.push((14 * j) / (w - 1), y / 64 + Math.hypot(x + 311, z) / 67);
        }
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    }
    put(g, m);
  }
  const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
  function arch(x, y, section, mat, from = 0, to = tau, n = 56) {
    section = section.map(([r, z]) => [r * 1.047, z]);
    sheet(
      range(n + 1, (i) => {
        let a = from + ((to - from) * i) / n;
        return section.map(([r, z]) => [x + r * Math.cos(a), y + r * Math.sin(a), z]);
      }),
      mat,
    );
  }
  function side(profile, z, d, bevel, m) {
    const shape = new T.Shape(profile.map((p) => new T.Vector2(...p)));
    put(
      new T.ExtrudeGeometry(shape, {
        depth: d - 2 * bevel,
        bevelSegments: 3,
        bevelThickness: bevel,
        bevelSize: bevel,
        curveSegments: 8,
      }),
      m,
      [0, 0, z - d / 2 + bevel],
    );
  }
  // Revolved shells along any axis. Each station is [distance, radius].
  function turned(origin, axis, stations, m, n = 28) {
    const w = V(axis).normalize(),
      u = V(Math.abs(w.z) < 0.9 ? [0, 0, 1] : [1, 0, 0])
        .cross(w)
        .normalize(),
      v = w.clone().cross(u);
    sheet(
      range(n + 1, (i) =>
        stations.map(([a, r]) =>
          V(origin)
            .addScaledVector(w, a)
            .addScaledVector(u, r * Math.cos((tau * i) / n))
            .addScaledVector(v, r * Math.sin((tau * i) / n))
            .toArray(),
        ),
      ),
      m,
    );
  }
  const bolt = (x, y, z, r = 6, s = Math.sign(z) || 1) => {
    disk(x, y, z, r * 1.35, 2.5, dark, 12);
    disk(x, y, z + s * 2.8, r, 5, metal, 6);
    disk(x, y, z + s * 5.4, r * 0.46, 0.9, dark, 6);
  };
  // Finite end loops and an intentionally dipped, asymmetric cushion profile.
  function loop([y, x, a, b, tilt = 0, bowl = 0], n = 48) {
    const exp = (f) => Math.sign(f) * Math.pow(Math.abs(f), 0.665);
    return range(n + 1, (i) => {
      const t = (tau * i) / n,
        c = exp(Math.cos(t)),
        w = exp(Math.sin(t));
      const fold = 18 * t + 0.039 * y + 1.6 * Math.sin(5 * t) + 0.8 * Math.cos(0.015 * y + 4 * t);
      const puckers =
        (Math.sin(fold) + 0.5 * Math.cos(2 * fold)) *
        Math.pow(Math.abs(w), 3) *
        Math.exp(-Math.pow((y - 628) / 42, 2));
      return [
        x + a * c,
        y + c * tilt + bowl * (c * c - 0.35) + puckers * 1.5,
        (b - 2.85 * puckers) * w * (1 - 0.16 * c),
      ];
    });
  }
  function loft(sections, m) {
    sheet(
      sections.map((s) => loop(s, m === leather ? 112 : 48)),
      m,
    );
  }

  // Nominal axle coordinates shared by the wheels, fork and final drive.
  const X = 526,
    R = -526,
    Y = 222;
  for (const x of [R, X]) {
    const front = x === X;
    start(front ? 'front' : 'rear', front ? 'Front wheel' : 'Rear wheel');
    arch(
      x,
      Y,
      [
        [166, -13],
        [174, -22],
        [185, -26],
        [197, -24],
        [206, -17],
        [209, -8],
        [210, 0],
        [209, 8],
        [206, 17],
        [197, 24],
        [185, 26],
        [174, 22],
        [166, 13],
        [166, -13],
      ],
      rubber,
      0,
      tau,
      80,
    );
    arch(
      x,
      Y,
      [
        [159, -10],
        [163, -16],
        [169, -17],
        [174, -14],
        [174, 14],
        [169, 17],
        [163, 16],
        [159, 10],
        [159, -10],
      ],
      chrome,
      0,
      tau,
      72,
    );
    for (const s of both) {
      ring(x, Y, s * 16, 177, 2, chrome);
      ring(x, Y, s * 25.8, 198, 0.9, tread);
      ring(x, Y, s * 24.3, 187, 0.9, rubber);
      ring(x, Y, s * 11, 168, 1.6, metal);
      turned(
        [x, Y, 0],
        [0, 0, s],
        [
          [0, 42],
          [21, 43],
          [24, 47],
          [25, 58],
          [29, 59],
          [32, 56],
          [32, 51],
          [35, 51],
          [36, 47],
          [40, 47],
          [42, 43],
          [44, 23],
          [50, 17],
          [50, 1],
        ],
        satin,
        34,
      );
      disk(x, Y, 47 * s, 16, 14, metal);
      bolt(x, Y, 59 * s, 9);
      for (let i = 0; i < 14; i++) {
        const a = ((2 * i + (s === 1 ? 1 : 0)) * tau) / 28,
          b = a + (i % 2 === 0 ? 1 : -1) * 0.88;
        const tip = [x + 167 * Math.cos(a), Y + 167 * Math.sin(a), s * 4];
        const hub = [x + 54 * Math.cos(b), Y + 54 * Math.sin(b), s * (i % 2 ? 31 : 26)];
        rod(hub, tip, 1.46, metal, 1.29, 5);
        rod(tip, V(tip).lerp(V(hub), 0.085).toArray(), 2.6, nickel, 2, 6);
        disk(hub[0], hub[1], s * 32, 2.4, 4, metal, 6);
      }
      // Alternating shoulder blocks taper around the tire and lean in the rolling direction.
      for (let i = 0; i < (front ? 64 : 50); i++) {
        const count = front ? 64 : 50,
          a = ((i + (s > 0 ? 0.5 : 0)) * tau) / count;
        const lug = range(4, (k) => {
          const d = [0.25, 8, 16, 22][k],
            rr = [222, 221, 217, 210][k] - (front ? 0.7 : 0);
          const width = (front ? 6.8 : 8.8) * (k === 1 ? 1.2 : 1),
            offset = (k === 2 ? 5 : k * 1.6) + (i % 2 === 0 ? 0 : 1);
          return [
            [rr - 5, -width],
            [rr, -width + 0.9],
            [rr, width - 0.9],
            [rr - 5, width],
            [rr - 5, -width],
          ].map(([r, u]) => [
            x + r * Math.cos(a) - (u + offset) * Math.sin(a),
            Y + r * Math.sin(a) + (u + offset) * Math.cos(a),
            d * s,
          ]);
        });
        sheet(lug, tread, s > 0);
      }
    }
    rod([x, Y - 169, 0], [x, Y - 151, 0], 3, black);
    rod([x, Y - 157, 0], [x, Y - 151, 0], 3.7, nickel);
    // Cam lever and threaded cable adjuster on the drum side.
    const sideSign = front ? 1 : -1,
      bx = x - 31,
      by = Y + 13;
    const z = sideSign * (front ? 46 : 58);
    disk(bx, by, z, 10, 16, metal);
    bolt(bx, by, z + sideSign * 8, 5);
    rod([bx, by, z], [bx - 22, by + 42, z], 5.5, nickel, 7, 10);
    disk(bx - 22, by + 42, z, 8, 12, metal);
    bolt(bx - 22, by + 42, z + sideSign * 6, 4);
    rod([bx - 30, by + 38, z], [bx + 16, by + 56, z], 2.5, metal);
    if (front) {
      curve(
        [
          [bx - 20, by + 43, z],
          [x - 7, 293, 46],
          [x - 29, 357, 50],
          [436, 518, 62],
          [372, 589, 45],
        ],
        2.7,
        cord,
      );
      rod([x - 58, 265, 47], [x - 42, 288, 48], 4, chrome);
      for (let j = 0; j < 5; j++) disk(x - 55 + j * 3, 270 + j * 3, 46, 4, 3, nickel, 8);
    } else {
      curve(
        [
          [-575, 275, -63],
          [-556, 296, -79],
          [-512, 301, -87],
          [-477, 285, -91],
        ],
        3,
        black,
      );
    }
  }
  start('frame', 'Frame and seat');
  curve(
    [
      [-323, 626, 0],
      [-292, 532, 0],
      [-268, 465, 0],
      [-238, 435, 0],
      [-186, 421, 0],
      [-66, 404, 0],
      [17, 402, 0],
      [82, 417, 0],
      [140, 455, 0],
      [238, 548, 0],
      [329, 624, 0],
    ],
    20.2,
    blue,
    54,
    18,
  );
  rod([-289, 528, 0], [-320, 608, 0], 29, blue);
  rod([359, 568, 0], [278, 815, 0], 31, blue, 30);
  rod([361, 564, 0], [355, 586, 0], 36, chrome);
  rod([286, 792, 0], [281, 809, 0], 36, chrome);
  side(
    [
      [249, 544],
      [299, 562],
      [352, 570],
      [314, 670],
      [293, 621],
    ],
    0,
    32,
    5,
    blue,
  );
  rod([300, 598, 0], [288, 588, 0], 24, blue, 22);
  loft(
    [
      [529, -303, 1, 1],
      [535, -305, 67, 66],
      [547, -307, 107, 91],
      [568, -307, 143, 111],
      [593, -308, 163, 121],
      [609, -309, 165, 124],
      [614, -309, 1, 1],
    ],
    black,
  );
  curve(loop([594, -308, 163, 121]).slice(0, -1), 2.6, dark, 56, 6, true);
  const seat = [
    [602, -310, 1, 1],
    [603, -309, 158, 122, -3],
    [608, -310, 170, 130, -4],
    [618, -311, 173, 132, -4],
    [638, -311, 174, 133, -5],
    [667, -311, 173, 132, -6, 4],
    [687, -311, 171, 130, -7, 9],
    [699, -311, 167, 126, -7, 11],
    [705, -311, 161, 121, -7, 12],
    [709, -312, 146, 112, -6, 10],
    [711, -314, 121, 94, -5, 8],
    [712, -314, 83, 65, -3, 4],
    [712, -314, 44, 34, -2, 1],
    [712, -314, 0.01, 0.01],
  ];
  loft(seat, leather);
  for (const j of [3, 8])
    curve(
      loop(seat[j], 112)
        .slice(0, -1)
        .map(([x, y, z]) => [x + (x + 311) * 0.004, y, z * 1.007]),
      1.65,
      seam,
      119,
      6,
      true,
    );
  for (const sign of both) {
    curve(
      seat.slice(2, 9).map((sec, k) => loop(sec, 200)[100 - sign * (42 - k * 2)]),
      1.45,
      black,
      16,
      6,
    );
    for (let k = 0; k < 9; k++) {
      const mark = loop(seat[2], 180)[90 - sign * (20 + 7 * k)];
      rod(mark, [mark[0] * 1.005, mark[1], mark[2] * 1.02], 2.7, metal, 2.3, 7);
    }
  }
  block([-500, 542, 0], [88, 125, 172], 16, black, [0, 0, 0.06]);
  block([-490, 514, 0], [92, 24, 177], 10, dark, [0, 0, 0.06]);
  for (let a of both) {
    rod([-302, 514, a * 14], [-312, 534, a * 87], 11, dark);
    disk(-309, 532, a * 85, 14, 13, metal);
    bolt(-309, 532, a * 92, 7);
  }
  for (const s of both) {
    const shape = [
      [-165, 394],
      [-156, 405],
      [-106, 408],
      [-80, 404],
      [-64, 393],
      [-61, 369],
      [-58, 323],
      [-32, 249],
      [-43, 238],
      [-71, 245],
      [-100, 320],
      [-119, 351],
      [-156, 360],
      [-167, 371],
    ];
    side(shape, 105 * s, 43, 7, cream);
    curve(
      [
        [-150, 381, 128 * s],
        [-106, 379, 128 * s],
        [-91, 362, 128 * s],
        [-80, 315, 128 * s],
        [-55, 252, 128 * s],
      ],
      2.2,
      cream,
      18,
      6,
    );
    rod([-45, 241, s * 99], [-46, 235, s * 155], 11, dark);
    rod([-46, 235, s * 148], [-46, 235, s * 245], 17, rubber);
    for (let i = 0; i < 10; i++) disk(-46, 235, (154 + 9 * i) * s, 19, 4, tread, 16);
    curve(
      [
        [-209, 201, s * 57],
        [-247, 131, s * 79],
        [-269, 35, s * 106],
        [-287, 7, s * 114],
      ],
      8,
      dark,
      12,
    );
    rod([-270, 7, s * 114], [-308, 7, s * 114], 7, dark);
  }
  rod([-111, 375, -114], [-111, 375, 114], 28, cream);
  block([-111, 390, 0], [70, 34, 196], 14, cream);
  for (const sign of both) {
    bolt(-148, 393, 128 * sign, 3.7);
    bolt(-66, 262, 127 * sign, 3.5);
    curve(
      [
        [-165, 408, 105 * sign],
        [-145, 418, 85 * sign],
        [-103, 419, 78 * sign],
        [-65, 405, 78 * sign],
      ],
      3.1,
      cream,
      15,
    );
  }
  rod([-45, 238, -137], [-45, 238, 137], 10, dark);
  rod([-269, 46, -106], [-269, 46, 106], 7, dark);
  // Small stays and hardware under the saddle and rear box.
  for (const s of both) {
    rod([-481, 538, 77 * s], [-387, 566, 70 * s], 8, dark);
    rod([-318, 541, 77 * s], [-405, 553, 77 * s], 8, dark);
    bolt(-488, 539, 88 * s, 5);
    rod([-259, 318, 52 * s], [-247, 444, 12 * s], 9, dark);
    rod([-242, 437, 20 * s], [-251, 429, 49 * s], 9, nickel);
    bolt(-251, 429, s * 50, 5.5);
  }
  rod([-290, 489, 0], [-264, 437, 0], 31, rubber, 31);
  for (let j = 0; j < 5; j++)
    rod([-290 + 5 * j, 488 - 10 * j, 0], [-288 + 5 * j, 484 - 10 * j, 0], 35, black, 35);
  curve(
    [
      [-501, 265, -99],
      [-390, 292, -109],
      [-251, 315, -97],
      [-178, 405, -24],
      [-48, 400, -20],
      [37, 399, -20],
      [108, 428, -20],
      [211, 523, -20],
      [312, 613, -29],
    ],
    3.5,
    black,
  );
  // Front suspension, arched fender, lower and upper crowns.
  start('fork', 'Fork and fender');
  const section = [
    [229, -42],
    [233, -42],
    [240, -35],
    [246, -22],
    [248, 0],
    [246, 22],
    [240, 35],
    [233, 42],
    [229, 42],
    [234, 32],
    [240, 20],
    [242, 0],
    [240, -20],
    [234, -32],
    [229, -42],
  ];
  arch(X, Y, section, cream, 0.85, 3.24, 48);
  for (const a of [0.85, 3.24]) {
    const P = (r, z) => [X + 1.047 * r * Math.cos(a), Y + 1.047 * r * Math.sin(a), z];
    const lip = section.slice(0, 9).map(([r, z]) => P(r - 2, z));
    curve(lip, 2.2, cream, 16, 6);
    const endCap = section
      .slice(0, 9)
      .map(([r, z], i) => [P(r, z), P(i === 0 || i === 8 ? r - 0.3 : r - 6, z)]);
    sheet(endCap, cream, a === 0.85);
    sheet(endCap, cream, a !== 0.85);
    for (const sign of both) disk(...P(233, 40 * sign), 4, 5, metal, 8);
  }
  for (const t of [1.06, 1.14])
    rod(
      [X + 255 * Math.cos(t), Y + 255 * Math.sin(t), 0],
      [X + 261 * Math.cos(t), Y + 261 * Math.sin(t), 0],
      4,
      metal,
      4,
      8,
    );
  for (const s of both) {
    const z = s * 54;
    curve(
      [
        [526, 222, z],
        [494, 231, z],
        [474, 261, z],
        [449, 342, z],
        [433, 392, z],
      ],
      10.5,
      chrome,
      19,
      12,
    );
    rod([454, 326, z], [379, 557, z], 17, blue);
    rod([455, 325, z], [451, 337, z], 18, dark);
    rod([393, 512, z], [380, 552, z], 24, blue);
    disk(X, Y, z, 17, 12, metal);
    disk(X, Y, z + s * 9, 10, 9, chrome, 6);
    curve(
      [
        [522, 223, z],
        [397, 204, z],
        [282, 199, 40 * s],
      ],
      3,
      chrome,
    );
    rod([X, Y, z], [669, 423, 37 * s], 3, chrome);
    disk(440, 453, 42 * s, 6, 10, metal, 8);
    curve(
      [
        [440, 437, z],
        [449, 456, 45 * s],
        [455, 461, 35 * s],
      ],
      5,
      cream,
    );
  }
  block([371, 553, 0], [62, 29, 144], 10, blue, [0, 0, 0.29]);
  rod([358, 560, 0], [380, 543, 0], 27, blue);

  start('power', 'Engine and drive');
  side(
    [
      [-265, 238],
      [-247, 213],
      [-184, 189],
      [-114, 200],
      [-82, 235],
      [-71, 288],
      [-85, 326],
      [-128, 345],
      [-210, 347],
      [-261, 317],
    ],
    0,
    160,
    10,
    satin,
  );
  disk(-177, 271, 0, 82, 171, nickel);
  for (const s of both) {
    const x = s > 0 ? -181 : -168;
    turned(
      [x, 270, 0],
      [0, 0, s],
      [
        [70, 82],
        [82, 82],
        [86, 80],
        [87, 77],
        [96, 77],
        [99, 75],
        [107, 73],
        [115, 66],
        [118, 61],
        [119, 52],
        [120, 18],
        [120, 0.01],
      ],
      satin,
      42,
    );
    ring(x, 270, 87 * s, 78, 1.8, nickel);
    for (const a of [0.12, 1.15, 2.51, 3.74, 4.8, 5.54]) {
      const u = x + 79 * Math.cos(a),
        v = 270 + 79 * Math.sin(a);
      disk(u, v, 84 * s, 9.2, 35, satin, 14);
      bolt(u, v, s * 102, 5.8);
    }
    rod([-105, 316, 66 * s], [-28, 341, 60 * s], 8.5, satin, 6);
  }
  // Simple strokes suggest the lettering cast into the engine cover.
  const glyphs = {
    Y: [
      [0, 1, 3, 5],
      [6, 1, 3, 5],
      [3, 5, 3, 11],
    ],
    A: [
      [0, 11, 3, 1],
      [3, 1, 6, 11],
      [1, 8, 5, 8],
    ],
    M: [
      [0, 11, 0, 1],
      [0, 1, 3, 8],
      [3, 8, 6, 1],
      [6, 1, 6, 11],
    ],
    H: [
      [0, 1, 0, 11],
      [6, 1, 6, 11],
      [0, 6, 6, 6],
    ],
  };
  for (const s of both)
    for (const [j, char] of [...'YAMAHA'].entries()) {
      const stroke = (x, y) => [
        (s > 0 ? -181 : -168) + s * (j * 10.5 + x * 1.18 - 29.75),
        277 - y * 1.2,
        s * 120.15,
      ];
      for (const [a, b, c, d] of glyphs[char]) rod(stroke(a, b), stroke(c, d), 0.91, stamp, 0.91, 5);
    }
  // Two perpendicular fin banks and the dark tubular guard are visible below the step.
  rod([-95, 273, 0], [7, 294, 0], 45, dark, 42);
  for (let j = 0; j < 7; j++) block([-84 + 10 * j, 275 + j * 2, 0], [4.5, 109, 118], 2, satin, [0, 0, 0.2]);
  block([3, 295, 0], [51, 93, 94], 11, nickel, [0, 0, 0.19]);
  for (let j = 0; j < 6; j++) {
    block(
      [6, 264 + j * 14, 0],
      [63 - (j === 5 ? 11 : 0), 5, 123 - (j === 5 ? 17 : 0)],
      2,
      satin,
      [0, 0, 0.18],
    );
  }
  for (let j = -2; j <= 2; j++) block([15, 249, j * 17], [48, 34, 4], 1.4, satin, [0, 0, 0.19]);
  for (let sign of both)
    for (let u of [-1, 1]) {
      rod([-7, 296 + 31 * sign, 40 * u], [39, 304 + 31 * sign, 40 * u], 5.4, nickel, 5.4, 8);
      rod([37, 304 + 31 * sign, 40 * u], [44, 305 + 31 * sign, 40 * u], 6.9, metal, 6.9, 6);
    }
  rod([27, 298, 0], [56, 304, 0], 13, chrome, 9, 6);
  rod([53, 304, 0], [83, 309, 0], 9, ivory, 9, 12);
  curve(
    [
      [66, 307, 0],
      [91, 311, 0],
      [98, 308, 22],
      [97, 305, 49],
    ],
    11,
    rubber,
    16,
  );
  curve(
    [
      [97, 305, 47],
      [71, 299, 74],
      [32, 307, 79],
      [-16, 373, 78],
      [-131, 376, 68],
      [-210, 363, 65],
    ],
    4.8,
    black,
  );
  curve(
    [
      [-61, 220, -72],
      [43, 222, -78],
      [70, 225, -61],
      [70, 225, 61],
      [42, 222, 78],
      [-61, 220, 72],
    ],
    6,
    dark,
  );
  for (const s of both) {
    rod([-62, 220, 72 * s], [-97, 234, 70 * s], 6, dark);
    rod([-95, 235, 70 * s], [-95, 268, 70 * s], 6, dark);
    rod([-50, 308, 69 * s], [-87, 319, 68 * s], 4, black);
    rod([-18, 262, 60 * s], [-56, 250, 68 * s], 4, black);
  }
  for (const sign of both)
    curve(
      [
        [-50, 308, sign * 69],
        [39, 312, sign * 75],
        [72, 288, sign * 62],
        [55, 267, sign * 47],
        [-18, 262, sign * 60],
      ],
      4,
      black,
    );
  block([-182, 360, 7], [66, 56, 128], 7, dark);
  curve(
    [
      [-173, 380, 65],
      [-168, 410, 49],
      [-223, 445, 28],
      [-253, 464, 16],
      [-268, 488, 18],
    ],
    3,
    dark,
  );
  curve(
    [
      [-207, 354, 92],
      [-235, 329, 87],
      [-255, 325, 66],
      [-267, 384, 37],
      [-239, 421, 17],
    ],
    2.6,
    black,
  );
  block([-212, 371, 77], [55, 31, 37], 7, black);
  rod([-200, 346, -21], [-218, 399, -21], 24, metal);
  curve(
    [
      [-222, 365, 0],
      [-262, 361, 0],
      [-292, 383, 0],
    ],
    14,
    black,
  );
  rod([-264, 371, 0], [-326, 403, 0], 24, rubber, 37);
  rod([-326, 403, 0], [-330, 405, 0], 37, black, 35, 24);
  rod([-264, 371, 0], [-270, 374, 0], 25, chrome, 26, 24);
  for (let i = 0; i < 8; i++)
    rod([-275 - i * 6, 375 + 3 * i, 0], [-277 - i * 6, 376 + 3 * i, 0], 29 + i, black);
  // Final drive and angled monoshock. Housing flares toward each bolted flange.
  const shaft = [-0.995, -0.105, 0];
  turned(
    [-214, 253, -76],
    shaft,
    [
      [0, 26],
      [34, 29],
      [50, 41],
      [77, 42],
      [82, 38],
      [88, 29],
      [169, 26],
      [175, 30],
      [187, 30],
      [191, 23],
      [207, 22],
      [210, 35],
      [221, 35],
      [226, 41],
      [240, 43],
      [247, 42],
      [255, 35],
      [265, 23],
      [270, 9],
    ],
    metal,
  );
  for (const d of [78, 180, 212, 227]) {
    const p = V([-214, 253, -76]).addScaledVector(V(shaft), d);
    turned(
      p.toArray(),
      shaft,
      [
        [0, 22],
        [1, 42],
        [4, 42],
        [5, 22],
      ],
      d === 180 ? dark : metal,
      22,
    );
  }
  turned(
    [-526, Y, -28],
    [0, 0, -1],
    [
      [0, 48],
      [10, 58],
      [16, 59],
      [17, 64],
      [22, 64],
      [24, 62],
      [48, 60],
      [66, 58],
      [77, 53],
      [80, 49],
      [83, 45],
      [84, 0.1],
    ],
    metal,
    40,
  );
  for (let i = 0; i < 6; i++) {
    const a = (i * pi) / 3 + 0.36,
      x = -526 + 57 * Math.cos(a),
      y = Y + 57 * Math.sin(a);
    disk(x, y, -73, 8, 44, metal, 12);
    bolt(x, y, -96, 5.6);
  }
  for (const j of [0, 1]) {
    rod([-425, 206 + 44 * j, -96], [-461, 201 + 44 * j, -96], 6, metal);
    bolt(-440, 209 + 36 * j, -104, 4.3);
  }
  const bottom = [-490, 266, -82],
    top = [-309, 532, -82],
    axis = V(top).sub(V(bottom)).normalize();
  const springPoint = (t, r = 0, a = 0) =>
    V(bottom)
      .addScaledVector(axis, t)
      .addScaledVector(V([axis.y, -axis.x, 0]), r * Math.cos(a))
      .addScaledVector(V([0, 0, 1]), r * Math.sin(a))
      .toArray();
  rod(bottom, top, 13.5, metal);
  for (const [t, r, len, m] of [
    [0, 22, 22, metal],
    [22, 28, 6, chrome],
    [169, 29, 7, metal],
    [175, 18, 138, chrome],
    [290, 23, 11, dark],
  ]) {
    rod(springPoint(t), springPoint(t + len), r, m);
  }
  curve(
    range(140, (i) => springPoint(27 + (143 * i) / 139, 23.5, (8.5 * tau * i) / 139)),
    5.2,
    chrome,
    135,
    7,
  );
  for (const [x, y, z] of [top, bottom]) {
    disk(x, y, z, 17, 40, metal, 20);
    disk(x, y, z - 21, 12, 3, rubber);
    bolt(x, y, z - 23, 8);
  }
  // Folded kick starter, pivot boss, and serrated rubber.
  disk(-281, 214, -107, 18, 62, metal);
  bolt(-281, 214, -140, 8);
  curve(
    [
      [-281, 214, -141],
      [-297, 228, -148],
      [-336, 329, -138],
      [-362, 377, -124],
    ],
    7.8,
    chrome,
    18,
  );
  disk(-362, 377, -139, 11, 25, metal);
  disk(-362, 377, -178, 9, 62, dark);
  for (let j = 0; j < 10; j++) disk(-362, 377, -158 - j * 5, 11, 3, rubber, 10);
  // Fuel line and carburetor casting below the frame.
  block([-238, 353, -67], [52, 45, 63], 9, satin);
  disk(-240, 356, -94, 19, 14, dark);
  bolt(-240, 356, -103);
  rod([-243, 365, -66], [-257, 391, -73], 14, metal);
  curve(
    [
      [-242, 365, -92],
      [-261, 401, -101],
      [-303, 464, -64],
      [-338, 495, -37],
      [-356, 542, -35],
    ],
    4,
    bronze,
    24,
  );
  rod([-310, 473, -57], [-330, 490, -44], 10, cream, 7);
  curve(
    [
      [-235, 370, -75],
      [-216, 426, -65],
      [-251, 478, -45],
      [-291, 524, -39],
    ],
    2.5,
    black,
  );
  disk(-198, 339, 93, 21, 29, dark);
  disk(-198, 339, 110, 13, 5, metal);
  start('exhaust', 'Exhaust');
  curve(
    [
      [-28, 246, 29],
      [-17, 190, 52],
      [-88, 163, 77],
      [-213, 153, 92],
      [-289, 176, 100],
      [-359, 197, 102],
    ],
    15,
    bronze,
    32,
    12,
  );
  rod([-271, 176, 102], [-666, 237, 102], 37, dark, 40, 24);
  rod([-660, 237, 102], [-703, 245, 102], 14, dark);
  rod([-700, 244, 102], [-704, 245, 102], 10, black);
  // The stainless cover is a folded shell. Its six holes reveal the black can below.
  const shield = (u, v, z) => [-480 + u * 0.99 + v * 0.139, 217 - u * 0.139 + v * 0.99, z];
  const path = (shape, x, y, w, h, r) => {
    shape.moveTo(x + r, y);
    shape.lineTo(x + w - r, y);
    shape.quadraticCurveTo(x + w, y, x + w, y + r);
    shape.lineTo(x + w, y + h - r);
    shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    shape.lineTo(x + r, y + h);
    shape.quadraticCurveTo(x, y + h, x, y + h - r);
    shape.lineTo(x, y + r);
    shape.quadraticCurveTo(x, y, x + r, y);
    return shape;
  };
  const guard = path(new T.Shape(), -192, -43, 384, 86, 14);
  for (const s of both)
    for (let j = -1; j <= 1; j++)
      guard.holes.push(path(new T.Path(), s * 75 - 65, j * 16 - 3.4, 130, 6.8, 3));
  put(
    new T.ExtrudeGeometry(guard, {
      depth: 2,
      bevelSegments: 1,
      bevelThickness: 0.75,
      bevelSize: 0.65,
      curveSegments: 4,
    }),
    shieldAlloy,
    shield(0, 0, 153),
    [0, 0, -0.14],
  );
  for (const s of both) {
    const cross = [
      [42, 154],
      [47, 150],
      [48, 140],
      [43, 117],
      [36, 100],
      [33, 101],
      [40, 117],
      [45, 140],
      [44, 149],
      [41, 152],
      [40, 154],
    ];
    sheet(
      range(17, (i) => cross.map(([v, z]) => shield((i - 8) * 22, v * s, z))),
      shieldAlloy,
      s > 0,
    );
    block(shield(185 * s, 0, 138), [17, 81, 33], 8, shieldAlloy, [0, 0, -0.14]);
    disk(...shield(125 * s, 33, 155), 8, 3, nickel, 14);
    disk(...shield(125 * s, 33, 157), 5.5, 3, dark, 6);
    rod(shield(125 * s, 33, 137), shield(125 * s, 33, 154), 6, dark);
    curve(
      [shield(153 * s, -20, 155), shield(150 * s, -28, 155), shield(123 * s, -29, 155), shield(0, -29, 155)],
      1.2,
      metal,
      12,
    );
  }
  rod([-275, 206, 92], [-241, 234, 96], 10, dark);
  bolt(-254, 227, 107, 8);
  rod([-283, 207, 97], [-250, 284, 103], 9, dark);
  bolt(-251, 283, 113, 8);
  start('rack', 'Rear carrier');
  function rack(x0, x1, y, w, r, n) {
    const bend = 14;
    let outline = [];
    for (const [x, z, start] of [
      [x1 - bend, w - bend, 0],
      [x0 + bend, w - bend, pi / 2],
      [x0 + bend, -w + bend, pi],
      [x1 - bend, -w + bend, 1.5 * pi],
    ]) {
      for (let i = 0; i <= 4; i++)
        outline.push([
          x + bend * Math.cos(start + (i * pi) / 8),
          y,
          z + bend * Math.sin(start + (i * pi) / 8),
        ]);
    }
    curve(outline, r, chrome, 64, 8, true);
    for (let i = 1; i <= n; i++) {
      const x = x0 + (i * (x1 - x0)) / (n + 1);
      rod([x, y, -w], [x, y, w], r * 0.8, chrome, r * 0.8, 8);
    }
  }
  // Double perimeter tubes, thin side stays, lamp ears and a slotted plate carrier.
  rack(-741, -473, 617, 100, 5.2, 4);
  for (const s of both) {
    const z = 100 * s;
    curve(
      [
        [-729, 617, z],
        [-723, 570, z],
        [-677, 538, z],
        [-518, 483, z],
        [-431, 474, 93 * s],
        [-309, 532, 83 * s],
      ],
      4.4,
      chrome,
      32,
    );
    curve(
      [
        [-473, 617, z],
        [-475, 571, z],
        [-487, 508, z],
        [-512, 484, z],
      ],
      3.8,
      chrome,
      18,
    );
    curve(
      [
        [-553, 617, z],
        [-574, 553, z],
        [-620, 532, z],
        [-680, 604, z],
        [-690, 617, z],
      ],
      3.8,
      chrome,
      22,
    );
    rod([-475, 617, z], [-407, 572, 80 * s], 4, chrome);
    rod([-544, 565, 80 * s], [-713, 573, 86 * s], 2.8, black);
    curve(
      [
        [-714, 572, 86 * s],
        [-692, 517, 84 * s],
        [-693, 502, 114 * s],
      ],
      2.7,
      rubber,
      16,
    );
    rod([-561, 617, z], [-521, 549, 74 * s], 3, chrome);
    rod([-431, 474, 93 * s], [-309, 532, 83 * s], 6, dark);
    rod([-431, 474, 93 * s], [-355, 568, 33 * s], 5, dark);
    bolt(-434, 475, 98 * s, 6);
    side(
      [
        [-735, 577],
        [-718, 613],
        [-702, 609],
        [-670, 503],
        [-695, 490],
        [-702, 535],
      ],
      z,
      6,
      2,
      metal,
    );
    bolt(-718, 586, 104 * s);
    bolt(-686, 502, 105 * s);
    rod([-697, 499, 96 * s], [-697, 499, 147 * s], 11, rubber);
    rod([-714, 576, 47 * s], [-714, 576, z], 8, metal);
  }
  block([-730, 579, 0], [46, 72, 118], 8, black);
  block([-753, 580, 0], [8, 74, 124], 3, dark);
  block([-774, 580, 0], [42, 72, 125], 9, red);
  block([-794, 580, 0], [6, 56, 102], 3, red);
  for (let s of both) {
    rod([-798, 580, 49 * s], [-800, 580, 49 * s], 3.7, metal);
    block([-751, 506, s * 53], [5, 23, 27], 2, metal, [0, 0, -0.2]);
    block([-755, 506, s * 53], [2, 7, 16], 0.9, dark);
  }
  block([-767, 544, 0], [24, 6, 72], 2, ivory);
  block([-744, 524, 0], [6, 55, 93], 2, metal, [0, 0, -0.2]);
  function blinker(x, y, z, dir) {
    const s = Math.sign(z);
    rod([x, y, dir === 1 ? 16 * s : 82 * s], [x, y, z], 7, dark, 10);
    const base = [x, y, z],
      forward = [dir, 0, 0];
    turned(
      base,
      forward,
      [
        [-32, 0.1],
        [-31, 8],
        [-25, 20],
        [-17, 27],
        [-9, 30],
        [5, 32],
        [7, 32],
      ],
      black,
      24,
    );
    turned(
      base,
      forward,
      [
        [5, 32],
        [7, 33],
        [10, 33],
        [11, 31],
      ],
      chrome,
      24,
    );
    turned(
      base,
      forward,
      [
        [10, 31],
        [13, 32],
        [23, 31],
        [26, 30.5],
        [27, 29],
        [29, 29],
        [31, 26],
        [32, 25],
        [34, 24],
        [35, 16],
        [36, 0.02],
      ],
      amber,
      36,
    );
    rod([x, y, z - 11 * s], [x, y, z - 48 * s], 14, black, 11, 16);
    for (let j = 0; j < 4; j++)
      rod([x, y, z - (35 + j * 3) * s], [x, y, z - (36.6 + j * 3) * s], 12, rubber, 12, 12);
  }
  for (let s of both) blinker(-697, 499, 174 * s, -1);
  start('lamp', 'Headlight and front carrier');
  // Small chrome platform above the headlamp.
  rack(367, 560, 711, 92, 3.5, 2);
  for (const s of both) {
    curve(
      [
        [557, 710, s * 84],
        [518, 703, s * 85],
        [486, 629, s * 88],
        [437, 577, s * 84],
        [378, 564, s * 54],
      ],
      3.7,
      chrome,
    );
    curve(
      [
        [367, 710, s * 88],
        [333, 689, s * 60],
        [303, 768, s * 44],
      ],
      4,
      chrome,
    );
    curve(
      [
        [357, 588, s * 42],
        [386, 575, s * 55],
        [475, 629, s * 83],
      ],
      6,
      metal,
    );
    disk(463, 625, 89 * s, 11, 12, chrome, 8);
    blinker(307, 831, s * 181, 1);
  }
  const head = [470, 624, 0],
    forward = [1, 0, 0];
  turned(
    head,
    forward,
    [
      [-77, 0.01],
      [-76, 22],
      [-64, 46],
      [-52, 64],
      [-39, 74],
      [-25, 80],
      [-13, 82],
      [26, 82],
      [32, 83],
    ],
    black,
    44,
  );
  turned(
    head,
    forward,
    [
      [26, 82],
      [27, 84],
      [33, 85],
      [47, 85],
      [53, 83],
      [56, 80],
      [56, 77],
      [53, 74],
      [49, 74],
    ],
    chrome,
    56,
  );
  turned(
    head,
    forward,
    [
      [50, 75],
      [53, 76],
      [55, 75.5],
      [54, 73],
    ],
    nickel,
    48,
  );
  turned(
    head,
    forward,
    [
      [51, 75],
      [55, 70],
      [59, 62],
      [62, 53],
      [65, 38],
      [67, 20],
      [68, 0.03],
    ],
    lens,
    56,
  );
  for (let s of both) {
    rod([525, 624 + s * 78, 0], [528, 624 + s * 78, 0], 3.4, nickel, 3.4, 8);
    rod([474, 625, 80 * s], [474, 625, 96 * s], 9, nickel, 9, 12);
    bolt(474, 625, s * 96, 7);
  }
  block([353, 734, 0], [69, 192, 102], 15, black, [0, 0, 0.31]);
  block([393, 744, 0], [9, 117, 87], 4, black, [0, 0, 0.31]);
  for (let j = -3; j <= 3; j++) block([415, 670, j * 11], [8, 30, 5], 1, dark, [0, 0, 0.31]);
  for (const sign of both)
    curve(
      [
        [342, 830, sign * 45],
        [350, 811, sign * 55],
        [400, 659, sign * 54],
        [403, 641, sign * 39],
      ],
      3,
      chrome,
      19,
    );
  start('controls', 'Handlebars and instruments');
  rod([280, 800, 0], [255, 877, 0], 24, chrome);
  rod([276, 819, 0], [262, 864, 0], 29, black);
  block([252, 876, 0], [55, 35, 132], 9, metal);
  for (let s of both) {
    curve(
      [
        [250, 875, 0],
        [248, 878, 78 * s],
        [247, 898, 127 * s],
        [232, 971, 176 * s],
        [209, 992, 206 * s],
        [172, 992, 280 * s],
      ],
      12,
      chrome,
      28,
      12,
    );
    rod([195, 992, 238 * s], [141, 992, 346 * s], 15, rubber, 16, 24);
    for (let j = 0; j < 19; j++)
      rod(
        [194 - 2.91 * j, 992, (240 + 5.82 * j) * s],
        [193 - 2.91 * j, 992, (242 + 5.82 * j) * s],
        j === 0 ? 22 : 17.3,
        tread,
        17.3,
        12,
      );
    rod([144, 992, 340 * s], [138, 992, 352 * s], 17, rubber, 15, 18);
    for (let k = 0; k < 7; k++) {
      const a = (k * tau) / 7;
      rod(
        [189 + 14 * Math.sin(a), 992 + 16 * Math.cos(a), (251 + 7 * Math.sin(a)) * s],
        [145 + 14 * Math.sin(a), 992 + 16 * Math.cos(a), (339 + 7 * Math.sin(a)) * s],
        1.3,
        tread,
        1.3,
        5,
      );
    }
    rod([218, 992, 218 * s], [258, 986, 238 * s], 9, nickel, 7);
    rod([247, 975, 245 * s], [247, 997, 245 * s], 5, metal, 6, 6);
    rod([221, 995, 220 * s], [258, 982, 193 * s], 6, chrome, 5, 8);
    rod([221, 995, 220 * s], [238, 988, 207 * s], 8, dark, 7, 6);
    rod([247, 975, 245 * s], [258, 980, 248 * s], 6, nickel);
    block([213, 990, 216 * s], [51, 39, 32], 6, metal, [0, 0.42 * s, 0]);
    rod([212, 1010, 210 * s], [212, 1014, 210 * s], 4, chrome, 4, 6);
    block([188, 992, 217 * s], [16, 18, 24], 4, dark, [0, 0.42 * s, 0]);
    block([179, 992, 217 * s], [4, 9, 11], 1.8, black, [0, 0.42 * s, 0]);
    rod([215, 991, 200 * s], [195, 992, 240 * s], 25, metal, 22, 20);
    block([202, 1007, 222 * s], [34, 24, 22], 5, dark, [0, 0.42 * s, 0]);
    block([198, 1020, 221 * s], [16, 8, 13], 2, black);
    curve(
      [
        [213, 990, 210 * s],
        [251, 983, 237 * s],
        [259, 973, 256 * s],
        [224, 957, 349 * s],
      ],
      5.4,
      metal,
      14,
    );
    oval([224, 957, s * 349], [8, 8, 8], metal, undefined, 12);
    curve(
      [
        [222, 995, s * 220],
        [287, 975, s * 168],
        [392, 861, s * 104],
        [394, 751, s * 80],
        [363, 625, s * 48],
        [382, 565, s * 42],
      ],
      3.2,
      rubber,
      32,
    );
    curve(
      [
        [202, 984, s * 209],
        [265, 952, s * 160],
        [335, 891, s * 85],
        [295, 749, s * 54],
        [343, 617, s * 30],
      ],
      2.5,
      black,
    );
  }
  rod([211, 1006, -221], [208, 1033, -223], 8, nickel, 7, 6);
  curve(
    [
      [211, 1009, -221],
      [205, 1048, -225],
      [208, 1118, -245],
      [213, 1146, -284],
    ],
    5,
    chrome,
  );
  rod([210, 1146, -288], [210, 1146, -305], 9, dark);
  put(new T.TorusGeometry(46.5, 2.5, 6, 38), chrome, [207, 1148, -305], [0, pi / 2 + 0.23, 0]);
  oval([210, 1148, -305], [12, 48, 48], black, [0, 0.23, 0], 32);
  oval([204, 1148, -303], [9, 44, 44], chrome, [0, 0.23, 0], 32);
  curve(
    [
      [382, 565, 42],
      [408, 499, 60],
      [462, 332, 69],
      [490, 255, 57],
      [508, 229, 50],
    ],
    2.7,
    black,
  );
  curve(
    [
      [380, 565, -42],
      [421, 486, -67],
      [476, 355, -74],
      [470, 269, -68],
      [489, 225, -62],
    ],
    3.4,
    rubber,
  );
  // Painted dial, blank mileage window, separate needle and slotted lock barrel.
  const panel = (a, b, h) => [253 + a * 0.85 - h * 0.53, 911 + a * 0.53 + h * 0.85, b];
  const tile = (a, b, h, l, w, d, c, r = 1) => block(panel(a, b, h), [l, d, w], r, c, [0, 0, 0.558]);
  tile(0, 0, -12, 96, 169, 58, black, 11);
  tile(0, 0, 16, 99, 171, 15, chrome, 6);
  tile(0, 0, 21, 96, 168, 9, dark, 4);
  tile(0, 0, 24, 94, 166, 5, metal, 2);
  tile(0, 0, 26, 91, 163, 3, ivory, 1.45);
  const panelFace = new T.BufferGeometry();
  const plane = [panel(-44, -80, 28), panel(-44, 80, 28), panel(44, 80, 28), panel(44, -80, 28)];
  panelFace.setAttribute('position', new T.Float32BufferAttribute(plane.flat(), 3));
  panelFace.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2));
  panelFace.setIndex([0, 1, 2, 0, 2, 3]);
  panelFace.computeVertexNormals();
  put(panelFace, face);
  const dial = (a, b, from, to, r, m, n = 24) => rod(panel(a, b, from), panel(a, b, to), r, m, r, n);
  rod(panel(-5, -34, 29.3), panel(-4.5, -61, 29.3), 1.05, needle, 0.7, 7);
  dial(-5, -39, 28, 31, 4.5, needle);
  dial(-5, -39, 31, 31.6, 2.6, needle);
  dial(11, 52, 28, 32, 13, dark);
  dial(11, 52, 32, 34, 11, chrome);
  dial(11, 52, 34, 37, 9, black);
  tile(11, 52, 37.5, 2.8, 14, 1.5, metal, 0);
  tile(11, 52, 38.4, 1.6, 12, 0.6, black, 0);
  dial(-54, 0, -5, 16, 14, chrome);
  dial(-54, 0, 16, 20, 8, nickel, 6);
  for (let s of both) {
    curve(
      [panel(-53, 0, 5), panel(-45, 35 * s, 3), panel(-21, 75 * s, -14), [250, 878, 94 * s]],
      5.5,
      chrome,
    );
    curve(
      [
        [189, 992, s * 210],
        [237, 953, s * 143],
        [293, 921, s * 76],
        [293, 884, s * 41],
        [301, 815, s * 45],
      ],
      3.7,
      black,
      25,
    );
    rod([308, 849, s * 43], [308, 818, s * 43], 6, nickel, 5, 8);
  }
  close();
  return root;
}
