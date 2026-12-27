import {
  world,
  profile,
  teams,
  roles,
  colors,
  guns,
  shop,
  plans,
  terrain,
  dist,
  level,
  weight,
  points,
  base,
} from "./sim.js";
import { view } from "./view.js";
const $ = (id) => document.getElementById(id),
  panel = $("panel"),
  map = $("map"),
  draw = view($("world"));
let w,
  s,
  p,
  id,
  t = 0,
  a = 0,
  v = 0,
  ws,
  screen = "",
  tab = 0,
  keys = {},
  fire = false,
  queue = [],
  big = false,
  prev = "",
  last = performance.now(),
  acc = 0,
  revision = "",
  mouse = false;
const money = (n) => n + " ₽",
  btn = (name, action, cl = "") =>
    '<button class="' +
    cl +
    '" data-act="' +
    action +
    '">' +
    name +
    "</button>",
  clock = (n) =>
    Math.floor(Math.ceil(n) / 60) +
    ":" +
    String(Math.ceil(n) % 60).padStart(2, "0");
function menu() {
  screen = "menu";
  panel.hidden = false;
  $("hud").hidden = true;
  w = world(true);
  s = w.s;
  p = { ...w.join(t), state: "air", x: -208, y: 142, z: 217 };
  a = -0.77;
  v = -0.54;
  panel.innerHTML =
    '<small>РУБЕЖ &nbsp; / &nbsp; 01 &nbsp; + &nbsp; ВЫСОТА 3960</small><h1>ОБЛАЧНЫЙ<br>РУБЕЖ</h1><p>Четыре отряда по 25 бойцов. Высадись на острове и удерживай движущийся круг. Каждые 10 секунд численного перевеса и каждое устранение приносят по очку.</p><small>ВЫБЕРИ ОТРЯД</small><div class="grid">' +
    teams
      .map((n, i) =>
        btn(
          '<span style="color:' + colors[i] + '">◆</span> ' + n,
          "team" + i,
          i === t ? "active" : "",
        ),
      )
      .join("") +
    '</div><div class="row">' +
    btn("Тренировка · 60 очков", "quick", "gold") +
    btn("Матч · 1000", "solo") +
    (location.protocol !== "file:" ? btn("По сети", "net") : "") +
    "</div><p>Тренировка сокращает перелёт до 3–6 секунд. В одиночной игре остальные места занимают боты.</p>";
}
function start(mode) {
  screen = "";
  prev = "";
  revision = "";
  queue = [];
  keys = {};
  if (mode === "net") {
    panel.innerHTML = "Подключение…";
    ws = new WebSocket(
      (location.protocol === "https:" ? "wss://" : "ws://") + location.host,
    );
    ws.onopen = () => ws.send(JSON.stringify({ t, key: localStorage.skyKey }));
    ws.onmessage = (e) => {
      let m = JSON.parse(e.data);
      if (m.key) {
        localStorage.skyKey = m.key;
        id = m.id;
        return;
      }
      s = m[0];
      p = s.ps[id] = m[1];
      refresh();
    };
    ws.onclose = () => {
      alert("Соединение закрыто. Проверь сервер и другие вкладки.");
      location.reload();
    };
    return;
  }
  w = world(mode === "quick");
  s = w.s;
  p = w.join(
    t,
    JSON.parse(localStorage["sky" + s.quick] || "null") || profile(),
  );
  id = p.id;
  refresh();
}
function store() {
  let text =
    "<small>БАЗА • " +
    teams[p.t].toUpperCase() +
    " / БЕЗОПАСНАЯ ЗОНА</small><h2>Снабженец &nbsp; <em>" +
    money(p.cash) +
    "</em></h2>Ур. " +
    level(p) +
    " · Груз " +
    weight(p) +
    " / " +
    (p.bag ? 60 : 25) +
    " · Материалы " +
    [p.wood, p.stone, p.iron].join(" / ") +
    '<div class="row">' +
    ["Снаряжение", "Оружие", "Авиация", "Навыки"]
      .map((n, i) => btn(n, "tab" + i, tab === i ? "active" : ""))
      .join("") +
    '</div><div class="grid">';
  shop.forEach(([n, k, c], i) => {
    if ((i < 12 ? 0 : i < 15 ? 2 : 1) !== tab) return;
    let g = guns[i - 15];
    text += btn(
      n +
        "<em>" +
        money(c) +
        "</em>" +
        (g
          ? "<br><small>" + roles[g[4]] + " · " + g[5] * 200 + " XP</small>"
          : p[k]
            ? " ×" + Number(p[k])
            : ""),
      "buy" + i,
    );
  });
  if (tab === 3)
    roles.forEach(
      (name, i) =>
        (text += btn(
          name +
            " · " +
            p.xp[i] +
            " XP<br> + " +
            ["Скорость", "Лечение", "Прочность", "Доход"][i] +
            " " +
            p.skills[i] +
            "/5",
          "skill" + i,
        )),
    );
  panel.innerHTML =
    text +
    "</div><p>" +
    (tab === 3
      ? "Свободных очков: " + points(p) + " · 1 за 300 XP"
      : tab === 2
        ? "Груз загружается до вылета. Доставка к ПШК — клавиша T."
        : guns[p.gun][0] +
          " · " +
          p.ammo +
          " патронов · Покупки на одну жизнь") +
    '</p><div class="row">' +
    btn(
      "Крыло " + (p.lock > 0 ? clock(p.lock) : s.quick ? "0:06" : "3:00"),
      "wing",
      "gold",
    ) +
    btn("Вертолёт " + (s.quick ? "0:03" : p.fast ? "1:00" : "1:30"), "fly") +
    btn(p.seat != null ? "Покинуть борт" : "Пассажир", "seat") +
    "</div><b>" +
    (p.until > s.clock ? p.msg : "Для стройки купи ПШК, молоток и материалы") +
    "</b>";
}
function refresh() {
  let state = s.win >= 0 ? "win" : p.state;
  if (state !== prev) {
    prev = state;
    a = p.a;
    v = state === "air" ? -0.15 : 0;
    panel.hidden = ["land", "air"].includes(state);
    $("hud").hidden = !panel.hidden;
    if (!panel.hidden) {
      document.exitPointerLock();
      fire = false;
    }
    revision = "";
  }
  if (state === "base") {
    let k = JSON.stringify([
      p.cash,
      p.msg,
      p.until > s.clock,
      Math.ceil(p.lock),
      tab,
      p.skills,
      p.seat,
      p.gun,
      p.clip,
    ]);
    if (k !== revision) {
      store();
      revision = k;
    }
  } else if (state === "win")
    panel.innerHTML =
      "<small>МАТЧ ЗАВЕРШЁН</small><h1>" +
      teams[s.win] +
      "</h1>Новый матч через " +
      Math.ceil(s.reset - s.clock) +
      " с";
  else if (state === "down")
    panel.innerHTML =
      "<small>РАНЕНИЕ</small><h2>Помощь союзника · " +
      clock(p.wait) +
      "</h2><p>После возвращения на базу крыло временно недоступно. Вертолёт можно использовать сразу.</p>" +
      btn("Вернуться на базу", "give");
  else hud();
}
function hud() {
  let z = s.zone,
    b = s.bs.find((b) => b.kind === -1 && b.t === p.t),
    plan = plans[p.plan],
    near = s.bs.find((o) => o.kind === -1 && dist(p, o) < 5);
  $("top").innerHTML =
    teams
      .map(
        (n, i) =>
          '<strong style="color:' +
          colors[i] +
          '">' +
          n +
          " " +
          s.score[i] +
          "  [" +
          (z.count?.[i] || 0) +
          "]</strong>",
      )
      .join("　") +
    "　/ " +
    s.goal +
    "<br>" +
    (teams[z.team] || "Нет перевеса") +
    '　<progress value="' +
    z.time +
    '" max="10"></progress>　' +
    Math.round(dist(p, z)) +
    " м";
  $("bottom").innerHTML =
    p.state === "air"
      ? (p.air ? "ВЕРТОЛЁТ" : "КРЫЛО") +
        "　" +
        clock(p.left) +
        " · A / D — смещение посадки"
      : "<b>♥ " +
        p.hp +
        "　" +
        guns[p.gun][0] +
        "　" +
        (p.reload ? "Смена магазина" : p.clip + " / " + p.ammo) +
        "　" +
        money(p.cash) +
        "</b><br>H ПШК　V " +
        plan[0] +
        " (" +
        plan[4].join("/") +
        ")　B строить　" +
        [p.wood, p.stone, p.iron].join("/") +
        "<br>F лечение　G граната　X заряд　E действие　M карта　I помощь";
  let hint = p.hold
    ? "Взаимодействие " + Math.floor((100 * p.hold) / p.need) + "%"
    : !mouse
      ? "Щёлкни для управления мышью"
      : near
        ? near.t === p.t
          ? "T · Груз / купить набор за 195 ₽ · " + near.stock.length + " шт."
          : "Удерживай E для захвата"
        : b
          ? "ПШК · " + Math.round(dist(p, b)) + " м　/　стройка до 40 м"
          : "";
  if (keys.KeyI)
    hint =
      "WASD · Shift бег · ЛКМ огонь / удар по жёлтой метке · R перезарядка<br>Материалы — дерево / бетон / железо · B ставит фундамент в 4 м<br>E у двери или вышки · удерживай E у раненого или вражеского штаба";
  $("hint").hidden = !hint;
  $("hint").innerHTML = hint;
  $("toast").hidden = p.until <= s.clock;
  $("toast").textContent = p.msg || "";
  $("cross").textContent = p.hit > s.clock ? "✕" : "+";
  map.className = big ? "big" : "";
  let c = map.getContext("2d");
  c.clearRect(0, 0, 700, 700);
  c.save();
  c.translate(350, 350);
  if (!big && p.state === "land") {
    c.scale(2, 2);
    c.translate(-p.x, -p.z);
  }
  function dot(o, r, color, line = false) {
    c.beginPath();
    c.arc(o.x, o.z, r, 0, 6.284);
    c.fillStyle = c.strokeStyle = color;
    c.lineWidth = 3;
    line ? c.stroke() : c.fill();
  }
  dot({ x: 0, z: 0 }, 320, "#39565a");
  c.fillStyle = "#213542";
  for (let b of terrain) c.fillRect(b.x - b.w / 2, b.z - b.d / 2, b.w, b.d);
  dot(z, 40, "#ffde5033");
  dot(z, 40, "#ffdc62", true);
  for (let b of s.bs) {
    dot(b, b.kind === -1 ? 7 : 3, colors[b.t] || "#888");
    if (b.kind === -1) dot(b, 40, colors[b.t], true);
  }
  for (let q of s.ps)
    if (q.state === "land" || q.state === "down")
      dot(q, q.state === "down" ? 2 : 4, colors[q.t]);
  if (p.state === "land") {
    dot(p, 6, "white");
    c.translate(p.x, p.z);
    c.rotate(-a);
    c.fillStyle = "white";
    c.fillRect(-1, -18, 2, 18);
  }
  c.restore();
}
panel.onclick = (e) => {
  let code = e.target.closest("button")?.dataset.act;
  if (!code) return;
  let [, name, n] = code.match(/([a-z]+)(\d*)/);
  if (name === "team") {
    t = +n;
    menu();
  } else if (["solo", "quick", "net"].includes(name)) start(name);
  else if (name === "tab") {
    tab = +n;
    store();
  } else {
    queue.push({ action: name, i: +n });
    if (["wing", "fly"].includes(name)) $("world").requestPointerLock();
  }
};
$("world").onclick = () => {
  if (panel.hidden) $("world").requestPointerLock();
};
document.onpointerlockchange = () => {
  mouse = !!document.pointerLockElement;
  fire = false;
};
document.onmousemove = (e) => {
  if (mouse && panel.hidden) {
    a -= e.movementX * 0.002;
    v = Math.max(-1.5, Math.min(1.5, v - e.movementY * 0.002));
  }
};
document.onmousedown = (e) => (fire = mouse && e.button === 0);
document.onmouseup = () => (fire = false);
window.onblur = () => {
  fire = false;
  keys = {};
};
document.onkeydown = (e) => {
  keys[e.code] = true;
  if (e.repeat || !panel.hidden) return;
  if (e.code === "KeyM") big = !big;
  let action = {
    KeyE: "use",
    KeyB: "build",
    KeyH: "hq",
    KeyV: "plan",
    KeyT: "supply",
    KeyG: "grenade",
    KeyF: "heal",
    KeyX: "bomb",
    KeyR: "reload",
  }[e.code];
  if (action) queue.push({ action });
};
document.onkeyup = (e) => (keys[e.code] = false);
function step() {
  if (screen || (ws && ws.readyState !== 1)) return;
  let u = {
    a,
    v,
    f: Number(!!keys.KeyW) - Number(!!keys.KeyS),
    r: Number(!!keys.KeyD) - Number(!!keys.KeyA),
    run: keys.ShiftLeft,
    e: keys.KeyE,
    fire,
    ...queue.shift(),
  };
  if (ws) {
    ws.send(JSON.stringify({ ...u, v: v / 1.54 }));
    return;
  }
  w.input(id, u);
  w.tick(0.05);
  p = s.ps[id];
  refresh();
}
function save() {
  if (!screen && !ws)
    localStorage["sky" + s.quick] = JSON.stringify({
      cash: p.cash,
      xp: p.xp,
      skills: p.skills,
    });
}
setInterval(save, 2000);
window.onpagehide = save;
function frame(now) {
  acc += Math.min(0.5, (now - last) / 1000);
  last = now;
  while (acc >= 0.05) {
    step();
    acc -= 0.05;
  }
  draw(s, p, a, v);
  requestAnimationFrame(frame);
}
menu();
requestAnimationFrame(frame);
