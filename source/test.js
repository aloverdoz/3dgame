import { world, marks, dist } from "./sim.js";
import assert from "node:assert/strict";
let w = world(),
  p = w.join(0),
  q = w.join(1);
w.s.ps = [p, q];
function act(p, action, extra = {}) {
  w.input(p.id, { action, ...extra });
  w.tick(0.05);
}
act(p, "wing");
assert.equal(p.left, 180);
Object.assign(q, { fast: true });
act(q, "fly");
assert.equal(q.left, 60);
for (let i = 0; i < 3602; i++) w.tick(0.05);
assert.equal(p.state, "land");
Object.assign(p, {
  x: 0,
  z: 0,
  a: 0,
  hammer: true,
  kit: true,
  wood: 10,
  stone: 10,
});
act(p, "hq");
p.kit = true;
act(p, "hq");
assert.equal(w.s.bs.length, 1);
p.x = 41;
act(p, "build");
assert.equal(w.s.bs.length, 1);
p.x = 8;
act(p, "build");
let b = w.s.bs[1];
for (let i = 0; i < 6; i++) {
  let m = marks(b)[b.hits];
  act(p, null, {
    a: Math.atan2(p.x - m.x, p.z - m.z),
    v: Math.atan2(m.y - 1.6, dist(p, m)),
    fire: true,
  });
  w.input(0, {});
  for (let j = 0; j < 6; j++) w.tick(0.05);
}
assert.equal(b.stage, 3);
assert.equal(p.cash, 4175);
Object.assign(q, { x: 0, z: 0 });
for (let i = 0; i < 162; i++) act(q, "use", { e: true });
assert.equal(b.t, 1);
assert.equal(w.s.bs[0].t, 1);
Object.assign(w.s.zone, { x: 0, z: 0, time: 0, team: -1 });
q.x = 85;
let score = w.s.score[0];
for (let i = 0; i < 201; i++) w.tick(0.05);
assert.equal(w.s.score[0], score + 1);
console.log("Flight, HQ, radius, six hits, capture and scoring OK");
let demo = world(true),
  builder = demo.join(0);
for (let i = 0; i < 5; i++) {
  demo.input(builder.id, { action: "buy", i });
  demo.tick(0.05);
}
assert.deepEqual(
  [builder.cash, builder.wood, builder.stone, builder.iron],
  [3275, 5, 5, 5],
);
demo.input(builder.id, { action: "wing" });
for (let i = 0; i < 122; i++) demo.tick(0.05);
demo.input(builder.id, { action: "hq" });
demo.tick(0.05);
assert.equal(demo.s.bs.length, 1);
console.log("Shop and training deployment OK");
