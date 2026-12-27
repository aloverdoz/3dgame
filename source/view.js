import * as T from "three";
import { base, terrain, colors, marks, boxes, dist, rad } from "./sim.js";
export function view(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: false }),
    scene = new T.Scene(),
    camera = new T.PerspectiveCamera(73, 1, 0.03, 11000);
  renderer.setPixelRatio(Math.min(1.35, devicePixelRatio));
  let resize = () => {
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener("resize", resize);
  camera.rotation.order = "YXZ";
  scene.add(camera);
  scene.background = new T.Color(0x9bd5ed);
  scene.fog = new T.FogExp2(0xbee1eb, 0.0027);
  scene.add(new T.HemisphereLight(0xfff8ea, 0x899ac0, 1.8));
  let sun = new T.DirectionalLight(0xffe6bc, 2.1);
  sun.position.set(-80, 120, 60);
  scene.add(sun);
  const cube = new T.BoxGeometry(),
    rock = new T.DodecahedronGeometry(0.58),
    disc = new T.CylinderGeometry(0.5, 0.5, 1, 64),
    cone = new T.CylinderGeometry(0.5, 0.06, 1, 24);
  let batch = new Map(),
    tmp = new T.Object3D(),
    col = new T.Color();
  function add(x, y, z, w, h, d, c, geo = cube, a = 0, r = 0) {
    if (!batch.has(geo)) batch.set(geo, []);
    batch.get(geo).push([x, y, z, w, h, d, c, a, r]);
  }
  function flush(root) {
    for (let [geo, arr] of batch) {
      let m = new T.InstancedMesh(geo, new T.MeshLambertMaterial(), arr.length);
      arr.forEach(([x, y, z, w, h, d, c, a, r], i) => {
        tmp.position.set(x, y, z);
        tmp.rotation.set(0, a, r);
        tmp.scale.set(w, h, d);
        tmp.updateMatrix();
        m.setMatrixAt(i, tmp.matrix);
        m.setColorAt(i, col.set(c));
      });
      root.add(m);
    }
    batch.clear();
  }
  let seed = 341,
    rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  add(0, -95, 0, 640, 189, 640, 0x596378, cone);
  add(0, -1, 0, 642, 2, 642, 0x929e66, disc);
  for (let i = 0; i < 180; i++) {
    let a = i * 2.4,
      r = 301 + rand() * 12;
    add(Math.sin(a) * r, -13, Math.cos(a) * r, 35, 28, 30, 0x646976, rock, a);
    add(
      Math.sin(a) * 900,
      -230,
      Math.cos(a) * 900,
      500,
      130,
      420,
      0xefffff,
      rock,
    );
  }
  for (let i = -4; i <= 4; i++) {
    let x = i * 68,
      L = Math.sqrt(314 ** 2 - x * x);
    for (let flip of [0, 1]) {
      let street = (u, v, w, d, h, y, c) =>
        flip ? add(v, y, u, d, h, w, c) : add(u, y, v, w, h, d, c);
      street(x, 0, 14, L * 2, 0.03, 0.01, 0x485364);
      for (let z = -Math.floor(L / 8) * 8; z < L; z += 8) {
        street(x, z, 0.17, 3, 0.02, 0.04, 0xffd686);
        for (let s of [-1, 1])
          street(x + s * 6, z, 0.13, 8, 0.01, 0.035, 0xeee7d9);
        if (z % 32 === 0) {
          street(x + 7, z, 0.14, 0.14, 5, 2.5, 0x283345);
          street(x + 6.6, z, 1.1, 0.32, 0.2, 5, 0xffefb7);
        }
      }
    }
  }
  for (let b of terrain) {
    let { x, z, w, h, d, type } = b;
    if (type === "rock") {
      add(x, h * 0.41, z, w, h, d, 0x767979, rock, rand());
      continue;
    }
    if (type === "box") {
      add(x, h / 2, z, w, h, d, rand() > 0.5 ? 0xb45937 : 0x397480);
      for (let j = -2.9; j < 3; j += 0.55)
        add(x + j, h / 2, z, 0.07, h, 2.65, 0x444c57);
      continue;
    }
    let accent = [0xcb6549, 0x36838a, 0xd4a03e, 0x58718d][
      Math.floor(rand() * 4)
    ];
    add(x, 0.045, z, 32, 0.08, 34, 0xbfb9a6);
    add(x, h / 2, z, w, h, d, 0xe6dcc6);
    add(x, h, z, w + 0.5, 0.45, d + 0.5, accent);
    add(x + 3, h + 0.8, z, 4, 1.6, 4, 0x6a7377);
    for (let s of [-1, 1]) {
      add(x - 5, 1.6, z + s * 9.54, 3, 3.2, 0.2, 0x344354);
      add(x + 6, h / 2, z + s * 9.55, 2, h, 0.21, accent);
      for (let y = 2; y < h; y += 3) {
        for (let l = -3; l <= 3; l++)
          add(x + s * 8.01, y, z + l * 2.5, 0.1, 1.5, 2, 0x284456);
        add(x, y, z + s * 9.51, 9, 1.4, 0.15, 0x325264);
      }
    }
  }
  for (let i = 0; i < 850; i++) {
    let x = rand() * 600 - 300,
      z = rand() * 600 - 300;
    if (
      Math.hypot(x, z) > 300 ||
      Math.abs(x % 68) < 9 ||
      Math.abs(z % 68) < 9 ||
      Math.abs(x % 68) > 59 ||
      Math.abs(z % 68) > 59
    )
      continue;
    let h = 2 + rand() * 5;
    if (i % 3) {
      add(x, h / 2, z, 0.38, h, 0.38, 0x715848);
      add(x, h, z, 4, h * 0.9, 4, 0x34766a, rock, i);
    }
    add(x, 0.55, z, 2.7, 1.5, 2, 0x5b8948, rock, i);
    add(x + 0.35, 0.1, z, 3, 0.02, 2.5, 0x647951, disc);
  }
  for (let t = 0; t < 4; t++) {
    let { x, z } = base(t);
    add(x, -35, z, 110, 68, 110, 0x555568, cone);
    add(x, -0.5, z, 110, 1, 110, 0x505c6e, disc);
    add(x, 0.01, z, 28, 0.04, 28, colors[t], disc);
    add(x, 0.04, z, 26, 0.05, 26, 0x344252, disc);
    for (let s of [-1, 1]) add(x + s * 4, 0.08, z, 1, 0.1, 14, 0xffffff);
    add(x, 0.08, z, 8, 0.1, 1, 0xffffff);
  }
  flush(scene);
  const ring = (r, c) => {
    let mesh = new T.Mesh(
      new T.CylinderGeometry(r, r, 3, 100, 1, true),
      new T.MeshBasicMaterial({
        color: c,
        transparent: true,
        opacity: 0.27,
        side: T.DoubleSide,
        depthWrite: false,
      }),
    );
    scene.add(mesh);
    return mesh;
  };
  let zone = ring(40, 0xffda58),
    hq = ring(40, 0x54fddb);
  let gun = new T.Group();
  camera.add(gun);
  add(0.22, -0.27, -0.55, 0.14, 0.18, 0.55, 0x202835);
  add(0.22, -0.24, -0.93, 0.085, 0.09, 0.38, 0x131e26);
  add(0.22, -0.245, -0.75, 0.15, 0.11, 0.26, 0x926245);
  add(0.22, -0.15, -0.5, 0.085, 0.08, 0.105, 0x151c24);
  add(0.22, -0.14, -0.441, 0.045, 0.033, 0.01, 0x67e3dc);
  for (let i = 0; i < 8; i++)
    add(0.22, -0.18, -0.34 - i * 0.054, 0.14, 0.02, 0.018, 0x384353);
  add(0.11, -0.365, -0.55, 0.16, 0.15, 0.4, 0x445850, cube, -0.48);
  flush(gun);
  let dynamic = new T.InstancedMesh(cube, new T.MeshLambertMaterial(), 4000);
  dynamic.frustumCulled = false;
  scene.add(dynamic);
  let n = 0,
    previousFrame = 0,
    slow = 0;
  function block(x, y, z, w, h, d, c, a = 0, r = 0, pitch = 0) {
    if (n >= 4000) return;
    tmp.position.set(x, y, z);
    tmp.rotation.set(pitch, a, r, "YXZ");
    tmp.scale.set(w, h, d);
    tmp.updateMatrix();
    dynamic.setMatrixAt(n, tmp.matrix);
    dynamic.setColorAt(n++, col.set(c));
  }
  return (s, p, a, v) => {
    let now = performance.now();
    if (now - previousFrame > 130 && ++slow === 5) {
      renderer.setPixelRatio(0.58);
      resize();
    }
    previousFrame = now;
    n = 0;
    let air = p.state === "air",
      home = p.state === "base";
    scene.fog.density = air || home ? 0.00027 : 0.0027;
    camera.position.set(p.x, p.y + (p.state === "down" ? 0.38 : 1.6), p.z);
    camera.rotation.set(v, a, 0);
    gun.visible = p.state === "land";
    gun.rotation.x = p.reload ? -0.65 : p.cd > 0.06 ? 0.06 : 0;
    gun.position.y = 0.006 * Math.sin(performance.now() / 400);
    zone.position.set(s.zone.x, 1.5, s.zone.z);
    block(s.zone.x, 70, s.zone.z, 0.45, 140, 0.45, 0xffcb37);
    hq.visible = false;
    for (let b of s.bs) {
      let c = colors[b.t] || 0x999999;
      if (b.kind === -1) {
        if (b.t === p.t) {
          hq.visible = true;
          hq.position.set(b.x, 1.5, b.z);
        }
        block(b.x, 2.7, b.z, 0.12, 5.4, 0.12, 0x232e36);
        block(b.x + 0.84, 5, b.z, 1.7, 0.9, 0.09, c);
      }
      if (b.open) block(b.x - 1.5, 1.5, b.z + 1.5, 0.4, 3, 3, c);
      for (let o of boxes(b)) {
        block(
          o.x,
          o.y + o.h / 2,
          o.z,
          o.w,
          o.h,
          o.d,
          b.kind === 0 ? 0xab9067 : 0x4a5560,
        );
        block(o.x, o.y + o.h, o.z, o.w + 0.03, 0.07, o.d + 0.03, c);
      }
      if (b.kind >= 0 && b.stage < 3) {
        let m = marks(b)[b.hits];
        for (let r of [-0.78, 0.78])
          block(m.x, m.y + 0.08, m.z, 0.65, 0.1, 0.11, 0xffcc18, a, r);
      }
    }
    function soldier(q) {
      let { x, y, z, t } = q,
        c = colors[t],
        suit = q.camo ? 0x566144 : 0x303f51;
      if (q.state === "down") {
        block(x, 0.21, z, 0.55, 0.42, 1.6, c);
        return;
      }
      for (let i of [-1, 1])
        block(x + i * 0.16, y + 0.4, z, 0.25, 0.8, 0.29, suit);
      block(x, y + 1.12, z, 0.68, 0.77, 0.44, suit, q.a);
      block(x, y + 1.39, z, 0.83, 0.19, 0.52, c, q.a);
      block(x, y + 1.68, z, 0.44, 0.43, 0.43, 0x18272e, q.a);
      block(x, y + 1.87, z, 0.49, 0.15, 0.5, c, q.a);
      block(
        x - 0.5 * Math.sin(q.a),
        y + 1.23,
        z - 0.5 * Math.cos(q.a),
        0.16,
        0.19,
        1,
        0x192331,
        q.a,
      );
      if (t === p.t) block(x, y + 2.35, z, 0.3, 0.3, 0.3, c, 0, 0.78);
    }
    if (air && p.air) {
      let cabin = new T.Vector3();
      function frame(x, y, z, w, h, d) {
        cabin
          .set(x, y, z)
          .applyQuaternion(camera.quaternion)
          .add(camera.position);
        block(cabin.x, cabin.y, cabin.z, w, h, d, 0x263344, a, 0, v);
      }
      for (let x of [-0.65, 0.65]) frame(x, 0, -1, 0.055, 2, 0.07);
      frame(0, -0.55, -1, 3, 0.18, 0.12);
      frame(0, 0.61, -1, 3, 0.12, 0.15);
    }
    if (home) {
      let q = { ...p, x: p.x - 3 * Math.sin(a), z: p.z - 3 * Math.cos(a) };
      soldier(q);
      block(q.x, 0.47, q.z, 2.7, 0.94, 2, 0x2d3e50);
    }
    for (let q of s.ps)
      if (
        q.id !== p.id &&
        ["land", "down"].includes(q.state) &&
        dist(p, q) < 300
      )
        soldier(q);
    for (let f of s.fx)
      if (f.r)
        block(f.x, 1, f.z, f.life * 10, f.life * 7, f.life * 10, 0xff8725);
      else {
        let h = Math.min(f.len / 2, 24);
        block(
          f.x - h * Math.sin(f.a) * Math.cos(f.v),
          f.y + h * Math.sin(f.v),
          f.z - h * Math.cos(f.a) * Math.cos(f.v),
          0.024,
          0.024,
          h * 2,
          0xffde81,
          f.a,
          0,
          f.v,
        );
      }
    dynamic.count = n;
    dynamic.instanceMatrix.needsUpdate = true;
    if (dynamic.instanceColor) dynamic.instanceColor.needsUpdate = true;
    renderer.render(scene, camera);
  };
}
