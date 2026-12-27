import WebSocket from "ws";
import assert from "node:assert/strict";
const clients = [],
  ids = new Set();
let frames = 0,
  bytes = 0,
  ready = 0;
for (let i = 0; i < 100; i++) {
  let sock = new WebSocket("ws://127.0.0.1:8792");
  clients.push(sock);
  sock.on("open", () => sock.send(JSON.stringify({ t: i % 4 })));
  sock.on("message", (raw) => {
    if (raw[0] === 123) {
      ids.add(JSON.parse(raw).id);
      sock.send(JSON.stringify({ action: "wing" }));
      return;
    }
    if (!sock.seen) {
      sock.seen = true;
      ready++;
    }
    frames++;
    bytes += raw.length;
  });
}
const send = setInterval(() => {
  for (let sock of clients) if (sock.seen) sock.send('{"f":1,"r":0,"a":0}');
}, 50);
setTimeout(() => {
  clearInterval(send);
  clients.forEach((c) => c.close());
  console.log({ ids: ids.size, ready, frames, MB: bytes / 1000000 });
  assert.equal(ids.size, 100);
  assert.equal(ready, 100);
}, 8000);
