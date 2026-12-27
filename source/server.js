import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { WebSocketServer } from "ws";
import { world } from "./sim.js";
import { randomUUID } from "node:crypto";
const dir = __dirname,
  save = path.join(dir, "profiles.json"),
  db = fs.existsSync(save) ? JSON.parse(fs.readFileSync(save)) : {};
let w = world(),
  sessions = new Map();
const server = http.createServer((req, res) => {
  if (req.url !== "/" && req.url !== "/index.html") {
    res.writeHead(404);
    res.end();
    return;
  }
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  fs.createReadStream(path.join(dir, "index.html")).pipe(res);
});
const ws = new WebSocketServer({ server, maxPayload: 2048 });
function persist() {
  for (let [socket, { id, key }] of sessions) {
    let { cash, xp, skills } = w.s.ps[id];
    db[key] = { cash, xp, skills };
  }
  fs.writeFileSync(save + ".tmp", JSON.stringify(db));
  fs.renameSync(save + ".tmp", save);
}
ws.on("connection", (socket) => {
  socket.on("message", (raw) => {
    let u;
    try {
      u = JSON.parse(raw);
    } catch {
      return;
    }
    if (!u || typeof u !== "object") return;
    let session = sessions.get(socket);
    if (!session) {
      let key =
        typeof u.key === "string" && Object.hasOwn(db, u.key)
          ? u.key
          : randomUUID();
      if ([...sessions.values()].some((s) => s.key === key))
        return socket.close();
      let player = w.join(u.t, db[key]);
      if (!player) return socket.close();
      sessions.set(socket, { id: player.id, key });
      socket.send(JSON.stringify({ id: player.id, key }));
      return;
    }
    let num = (x) => (Number.isFinite(x) ? Math.max(-1, Math.min(x, 1)) : 0);
    if (typeof u.action === "string" && !session.action) {
      session.action = u.action;
      session.i = Number.isInteger(u.i) && u.i >= 0 ? u.i : 0;
    }
    session.u = {
      a: u.a,
      v: num(u.v) * 1.54,
      f: num(u.f),
      r: num(u.r),
      run: !!u.run,
      fire: !!u.fire,
      e: !!u.e,
    };
  });
  socket.on("close", () => {
    let o = sessions.get(socket);
    if (o) {
      persist();
      sessions.delete(socket);
      w.spawn(o.id, w.s.ps[o.id].t, true);
    }
  });
});
setInterval(() => {
  if (!sessions.size) return;
  for (let o of sessions.values()) {
    w.input(o.id, { ...o.u, action: o.action, i: o.i });
    o.action = null;
  }
  w.tick(0.05);
  let ps = w.s.ps.map(({ id, t, x, y, z, a, state, camo }) => ({
    id,
    t,
    x: +x.toFixed(2),
    y,
    z: +z.toFixed(2),
    a: +a.toFixed(2),
    state,
    camo,
  }));
  let json = JSON.stringify({ ...w.s, ps });
  for (let [socket, o] of sessions)
    if (socket.readyState === 1 && socket.bufferedAmount < 100000)
      socket.send("[" + json + "," + JSON.stringify(w.s.ps[o.id]) + "]");
}, 50);
setInterval(() => {
  if (sessions.size) persist();
}, 5000);
server.listen(process.env.PORT || 8791, () =>
  console.log("http://localhost:" + server.address().port),
);
