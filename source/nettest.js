import WebSocket from "ws";
import assert from "node:assert/strict";
let all = [];
function connect(t) {
  return new Promise((resolve, reject) => {
    let socket = new WebSocket("ws://127.0.0.1:8791");
    all.push(socket);
    socket.on("error", reject);
    socket.on("open", () => socket.send(JSON.stringify({ t })));
    socket.on("message", (raw) => {
      let m = JSON.parse(raw);
      if (m.key) socket.send(JSON.stringify({ action: "wing" }));
      else if (
        m[1].state === "air" &&
        m[0].ps.filter((p) => p.state === "air").length >= 2
      )
        resolve(m[1].id);
    });
  });
}
let timer = setTimeout(() => process.exit(1), 5000);
let [a, b] = await Promise.all([connect(0), connect(1)]);
assert.notEqual(a, b);
console.log("Two clients in flight", a, b);
all.forEach((s) => s.close());
clearTimeout(timer);
