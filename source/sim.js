import {hangar,refreshBag} from './base.js'
import {contents,remove,collect,pose,names} from "./field.js"
import {district,localIndex} from "./maps.js";
import * as arms from "./armory.js";
import {structure,difficulty} from "./buildings.js";
export const colors = ["#48ed94", "#49adff", "#ff545f", "#ffd044"],
  teams = ["Малахит", "Лазурь", "Коралл", "Янтарь"],
  roles = ["Штурмовик", "Медик", "Инженер", "Пилот"];
export const guns = [
  ["Карабин", 26, 0.17, 24, 0, 0],
  ["ПП «Шквал»", 19, 0.085, 35, 0, 1],
  ["Винтовка «Пик»", 78, 0.72, 8, 2, 1],
  ["Пистолет «Искра»", 33, 0.22, 16, 1, 1],
  ["Пулемёт «Борт»", 29, 0.12, 60, 3, 1],
];
export const shop = [
  ["Молоток", "hammer", 100],
  ["ПШК", "kit", 400],
  ["Дерево ×5", "wood", 50],
  ["Бетон ×5", "stone", 75],
  ["Железо ×5", "iron", 100],
  ["Боезапас +60", "ammo", 45],
  ["Медсумка +65", "med", 95],
  ["Граната", "frag", 90],
  ["Заряд", "bomb", 120],
  ["Броня", "armor", 250],
  ["Рюкзак", "bag", 150],
  ["Маскхалат", "camo", 180],
  ["Транспортный Ми-Л", "heli", 700],
  ["Скоростной Ми-С", "fast", 1200],
  ["Груз ×15", "cargo", 180],
  ...guns.map((g, i) => [g[0], "g" + i, i * 130]),
];
export const plans = [
  ["Мешки", 3, 1.2, 1, [2, 1, 0], 75],
  ["Вышка", 4, 5, 4, [5, 3, 3], 180],
  ["Дверь", 3, 3, 0.6, [2, 0, 1], 80],
  ["Блок", 4, 2.5, 1, [0, 3, 1], 95],
];
export const mats = ["wood", "stone", "iron"],
  dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z),
  rad = (a) => Math.hypot(a.x, a.z),
  base = (t) => ({
    x: [-2800, 2800, 2800, -2800][t],
    z: [-2800, -2800, 2800, 2800][t],
  });
export const facing = (p) => ({ x: -Math.sin(p.a), z: -Math.cos(p.a) }),
  ahead = (p, n) => ({ x: p.x + facing(p).x * n, z: p.z + facing(p).z * n });
export const terrain = [];
for (let i = -3; i <= 3; i++)
  for (let j = -3; j <= 3; j++) {
    let x = i * 68 + 32,
      z = j * 68 + 32;
    if (Math.hypot(x, z) > 265) continue;
    terrain.push(
      { x, z, w: 16, h: 5 + ((i * j + 10) % 4) * 3, d: 19, type: "house" },
      { x: x - 14, z: z + 11, w: 6, h: 2.6, d: 2.5, type: "box" },
    );
  }
for (let i = 0; i < 60; i++) {
  let x = 260 * Math.sin(i * 13.4),
    z = 260 * Math.cos(i * 13.4);
  terrain.push({ x, z, w: 4, h: 2 + (i % 4), d: 4, type: "rock" });
}
export function ray(p, b) {
  if(b.a){
    let x=b.x-p.x,z=b.z-p.z,c=Math.cos(b.a),s=Math.sin(b.a)
    return ray({x:0,z:0,y:p.y,eye:p.eye,v:p.v,a:p.a-b.a},{...b,a:0,x:x*c-z*s,z:x*s+z*c})
  }
  let c = Math.cos(p.v),
    f = facing(p),
    lo = 0,
    hi = 300;
  for (let [o, d, l] of [
    [b.x - p.x, f.x * c, b.w],
    [b.y + b.h / 2 - p.y - (p.eye??1.6), Math.sin(p.v), b.h],
    [b.z - p.z, f.z * c, b.d],
  ]) {
    let a = (o - l / 2) / (d || 1e-8),
      e = (o + l / 2) / (d || 1e-8);
    lo = Math.max(lo, Math.min(a, e));
    hi = Math.min(hi, Math.max(a, e));
  }
  return lo <= hi ? lo : Infinity;
}
terrain.forEach((b) => (b.y = 0));
export function boxes(b) {
  if (b.open) return [];
  if (b.kind !== 1 || b.stage < 3) return [b];
  return [
    { ...b, y: 4.7, h: 0.3 },
    ...[-1.8, 1.8].flatMap((x) =>
      [-1.8, 1.8].map((z) => ({
        ...b,
        x: b.x + x,
        z: b.z + z,
        w: 0.35,
        d: 0.35,
      })),
    ),
  ];
}
export function marks(b) {
  let l = b.w * 0.36,
    k = b.d * 0.36;
  return [
    { x: b.x - l, z: b.z - k },
    { x: b.x + l, z: b.z + k },
  ].map((m) => ({ ...m, y: b.h + 0.08 }));
}
export function profile() {
  return { cash: 4000, xp: [0, 0, 0, 0], skills: [0, 0, 0, 0] };
}
export const level = (p) => Math.floor(p.xp.reduce((a, b) => a + b) / 300),
  points = (p) => level(p) - p.skills.reduce((a, b) => a + b);
const inside = (p,b,r) => b.a ?
 (Math.abs((p.x-b.x)*Math.cos(b.a)-(p.z-b.z)*Math.sin(b.a))<b.w/2+r&&
 Math.abs((p.x-b.x)*Math.sin(b.a)+(p.z-b.z)*Math.cos(b.a))<b.d/2+r):
  Math.abs(p.x - b.x) < b.w / 2 + r && Math.abs(p.z - b.z) < b.d / 2 + r;
const gear = () => ({
  gun: 0,
  clip: 24,
  ammo: 120,
  med: 1,
  frag: 0,
  bomb: 0,
  wood: 0,
  stone: 0,
  iron: 0,
  cargo: 0,
});
export const weight = (p) =>
  p.wood + p.stone + p.iron + p.med + p.frag + p.bomb;
export function world(quick = false, settings = {}) {
  const ai=difficulty[settings.difficulty]||difficulty[1];
  const layout=settings.native&&[0,1,2].includes(settings.map)?district(settings.map):null
  const radius=layout?.radius||320
  const geometry=layout?.collision||(settings.native?terrain.flatMap(structure):terrain)
  const nearby=localIndex(geometry)
  let preparing=!!settings.waitForLaunch
  let s = {
    ps: [],
    bs: [],loot:[],
    zone: { x: 0, z: 0, a: 0, turn: 0, team: -1, time: 0 },
    score: [0, 0, 0, 0],
    clock: 0,
    quick,
    goal: quick ? 60 : 1000,
    win: -1,
    round: 1,
    fx: [],
  };
  let inputs = {},
    serial = 100;
  function spawn(id, t, bot, prof = profile(), lock = 0) {
    let b = base(t),
      r = quick ? 85 : radius*.76;
    let p = {
      id,
      t,
      bot,
      ...prof,
      ...gear(),
      ...b,
      a: Math.atan2(b.x, b.z),
      v: 0,
      y: 0,
      hp: 100,
      state: "base",
      lock,
      cd: 0,
      walk: 0,
      reload: 0,
      plan: 0,
      hold: 0,
      until: 0,
    };
    if (bot)
      Object.assign(p, {
        state: "land",
        x: (b.x / 3960) * r + Math.random() * 40 - 20,
        z: (b.z / 3960) * r + Math.random() * 40 - 20,
      });
    if(!bot&&settings.native) {
      Object.assign(p,arms.init(),{slots:0,items:[],vendorDistance:8.09,bx:-5.68,bz:1.75,baseAngle:p.a,a:0,ammo:0,roundType:1,shots:0,gun:0,owned:false,med:0,bandage:0,hand:"gun",stance:"stand",eye:1.6,nextSlide:0})
    }
    if(bot&&settings.native) {
      for(let j=0;j<20&&nearby(p).some(b=>b.y<1.8&&inside(p,b,.6));j++){
        p.x=(b.x/3960)*r+Math.random()*40-20;
        p.z=(b.z/3960)*r+Math.random()*40-20;
      }
    }
    s.ps[id] = p;
    inputs[id] = {};
    return p;
  }
  for (let i = 0; i < 100; i++) spawn(i, i % 4, true);
  function join(t, prof) {
    let p = s.ps.find((p) => p.bot && p.t === t) || s.ps.find((p) => p.bot);
    return p ? spawn(p.id, p.t, false, prof) : null;
  }
  function note(p, msg) {
    p.msg = msg;
    p.until = s.clock + 2.6;
  }
  function earn(p, n, i, x = n) {
    if (p.bot) return;
    if (i === 3) n = Math.round(n * (1 + 0.05 * p.skills[3]));
    p.cash += n;
    p.xp[i] += x;
    if (n) note(p, "+" + n + " ₽ · " + roles[i]);
  }
  function resp(p) {
    spawn(
      p.id,
      p.t,
      p.bot,
      { cash: p.cash, xp: p.xp, skills: p.skills },
      quick ? 5 : 120,
    );
  }
  function hurt(p, q, n) {
    if (q.t === p.t || q.state !== "land") return;
    q.hp -= n * (q.armor ? 0.7 : 1);
    if (q.hp <= 0) {
      q.hp = 0;
      q.state = "down";
      q.wait = q.bot ? 10 : quick ? 20 : 300;
      s.score[p.t]++;
      earn(p, 150, 0, 50);
    }
  }
  function blast(p, c, r, n) {
    s.fx.push({ ...c, y: 1, life: 0.45, r });
    for (let b of s.bs)
      if (b.kind >= 0 && b.t !== p.t && dist(b, c) < r) {
        b.hp -= n;
        if (b.hp <= 0) {
          s.bs = s.bs.filter((a) => a !== b);
          earn(p, 100, 2);
        }
      }
    for (let q of s.ps) if (dist(q, c) < r && q.y < r) hurt(p, q, 115);
  }
  function buy(p, i) {
    if(settings.native){
      if(i===5){if(p.cash<25||arms.used(p)>=arms.bags[p.pack][0])return note(p,"Недостаточно места или денег");p.cash-=25;p.bandage++;return note(p,"Бинт · −25 ₽")}
      if(i===10||i>=15)return
      let k=shop[i]?.[1]
      if(k in arms.slotCost&&arms.used(p)+Math.ceil(arms.slotCost[k])>arms.bags[p.pack][0])return note(p,"Рюкзак заполнен")
    }
    let item = shop[i];
    if (!item) return;
    let [name, k, c] = item;
    if (p.cash < c) return note(p, "Недостаточно денег");
    if (k === "cargo" && !p.heli && !p.fast)
      return note(p, "Сначала купи вертолёт");
    if (k[0] === "g") {
      let a = Number(k[1]),
        g = guns[a];
      if (p.xp[g[4]] < g[5] * 200)
        return note(p, "Нужно 200 опыта · " + roles[g[4]]);
      p.gun = a;
      p.clip = g[3];
    } else if (mats.includes(k) || ["med", "bomb", "frag"].includes(k)) {
      let n = mats.includes(k) ? 5 : 1;
      if (!settings.native&&weight(p) + n > (p.bag ? 60 : 25)) return note(p, "Рюкзак заполнен");
      p[k] += n;
    } else if (k === "ammo") p.ammo += 60;
    else if (k === "cargo" && p.cargo < 4) p.cargo++;
    else if (p[k]) return note(p, "Уже куплено или нет места");
    else p[k] = true;
    p.cash -= c;
    note(p, name + " · −" + c + " ₽");
  }
  function launch(p, heli) {
    if (heli && !p.heli && !p.fast) return note(p, "Нужен вертолёт");
    if (!heli && p.cargo) return note(p, "Груз требует вылета на вертолёте");
    if (!heli && p.lock > 0) return note(p, "Крыло временно заблокировано");
    let end = quick
      ? { x: -45, z: -45 }
      : { x: Math.sign(p.x) * (radius*.665), z: Math.sign(p.z) * (radius*.665) };
    if (quick) {
      end.x = Math.sign(p.x) * 68;
      end.z = Math.sign(p.z) * 68;
    }
    preparing=false
    let riders = heli
      ? s.ps.filter((q) => q.t === p.t && q.seat === p.id && q.state === "base")
      : [];
    for (let q of [p, ...riders])
      Object.assign(q, {
        ...(settings.native?{a:q.baseAngle,stance:"stand",eye:1.6}:{}),
        state: "air",
        pilot: p.id,
        air: heli,
        duration:heli?(p.fast?60:90):180,
        left: quick ? (heli ? 3 : 6) : heli ? (p.fast ? 60 : 90) : 180,
        end,
        seat: null,
        y: 500,
      });
    if (heli) {
      p.fast = false;
      p.heli = false;
    }
  }
  function build(p) {
    let pos = ahead(p, 4),
      b = s.bs.find((b) => b.t === p.t && b.kind === -1),
      [name, w, h, d, c] = plans[p.plan];
    if (
      !p.hammer ||
      !b ||
      dist(p, b) > 40 ||
      dist(pos, b) + Math.hypot(w, d) / 2 > 40
    )
      return note(p, "Нужны молоток и свой ПШК в радиусе 40 м");
    if (
      rad(pos) + 3 > radius ||
      [...nearby(pos), ...s.bs].some((a) =>
        inside(pos, a, Math.max(w, d) / 2 + 0.2),
      )
    )
      return note(p, "Площадка занята");
    if (c.some((n, i) => n > p[mats[i]]))
      return note(p, "Не хватает материалов");
    c.forEach((n, i) => (p[mats[i]] -= n));
    s.bs.push({
      ...pos,
      w,
      h: 0.22,
      d,
      y: 0,
      t: p.t,
      kind: p.plan,
      id: serial++,
      parent: b.id,
      hp: 200 + 10 * p.skills[2],
      stage: 0,
      hits: 0,
    });
    note(p, "Наведи прицел на крестик и нажми ЛКМ");
  }
  function interact(p, u, dt) {
    let near = s.bs
        .filter((b) => dist(p, b) < 5)
        .sort((a, b) => dist(p, a) - dist(p, b)),
      hq = near.find((b) => b.kind === -1);
    let ally = s.ps.find(
      (q) => q !== p && q.t === p.t && dist(p, q) < 4 && q.state === "down",
    );
    if(ally&&settings.native&&(p.hand!=="med"||!p.med)){p.hold=0;if(u.e)note(p,"Для реанимации возьми медсумку [5]");return}
    let target = ally || (hq && hq.t !== p.t && hq);
    if (u.e && target) {
      if (p.target !== target.id) {
        p.target = target.id;
        p.hold = 0;
      }
      p.hold += dt;
      p.need = ally ? 4 : 8;
      if (p.hold >= p.need) {
        if (ally) {
          if(settings.native&&!--p.med)p.hand="gun"
          Object.assign(ally, { state: "land", hp: 65 });
          earn(p, 120, 1);
        } else {
          let old = s.bs.find((b) => b.kind === -1 && b.t === p.t);
          if (old) {
            s.bs = s.bs.filter((b) => b !== old);
            s.bs
              .filter((b) => b.parent === old.id)
              .forEach((b) => {
                b.t = -1;
                b.open = b.kind === 2;
              });
          }
          for (let b of s.bs)
            if (b === hq || b.parent === hq.id) {
              b.t = p.t;
              b.open = false;
            }
          earn(p, 250, 2);
        }
        p.hold = 0;
      }
    } else p.hold = 0;
    if (u.action === "use" && !target) {
      let b = near.find(
        (b) => b.t === p.t && b.stage === 3 && [1, 2].includes(b.kind),
      );
      if (b?.kind === 2) b.open = !b.open;
      if (b?.kind === 1) Object.assign(p, { x: b.x, z: b.z, y: 5 });
    }
    if (u.action === "supply" && hq?.t === p.t) {
      if (p.cargo) {
        (hq.stock ??= []).push(...Array(p.cargo).fill(p.id));
        earn(p, p.cargo * 210, 3, 100);
        p.cargo = 0;
      } else if (
        hq.stock?.length &&
        p.cash >= 195 &&
        (settings.native?arms.used(p)+3<=arms.bags[p.pack][0]:weight(p) + 15 <= (p.bag ? 60 : 25))
      ) {
        let seller = s.ps[hq.stock.shift()];
        p.cash -= 195;
        mats.forEach((k) => (p[k] += 5));
        if (!seller.bot && seller !== p) earn(seller, 25, 3);
        note(p, "Получено по 5 единиц материалов");
      } else note(p, "Нужны груз на складе, 195 ₽ и 15 мест");
    }
  }
  function tick(dt) {
    s.clock += dt;
    if (s.win >= 0) {
      if (s.clock > s.reset) {
        preparing=!!settings.waitForLaunch
        s.round++;
        s.win = -1;
        s.score.fill(0);
        s.bs = [];s.loot=[];
        Object.assign(s.zone, { x: 0, z: 0, time: 0, team: -1 });
        for (let p of s.ps)
          spawn(p.id, p.t, p.bot, { cash: p.cash, xp: p.xp, skills: p.skills });
      }
      return;
    }
    s.fx = s.fx.filter((f) => (f.life -= dt) > 0);
    let z = s.zone;
    if(!preparing){
    if ((z.turn -= dt) <= 0) {
      z.turn = 5 + Math.random() * 9;
      z.a += (Math.random() - 0.5) * 3;
    }
    if (rad(z) > radius-44) {
      z.a = Math.atan2(-z.z, -z.x);
      z.turn = 10;
    }
    z.x += Math.cos(z.a) * dt * 2;
    z.z += Math.sin(z.a) * dt * 2;
    }
    let dynamic=s.bs.flatMap(boxes),walls = geometry.concat(dynamic);
    for (let p of s.ps) {
      if(preparing&&p.bot)continue
      let u = inputs[p.id] || {},
        act = u.action;
      u.action = null;
      p.cd -= dt;
      p.lock = Math.max(0, p.lock - dt);
      if (!p.bot && Number.isFinite(u.a)) {
        p.a = u.a;
        p.v = Math.max(-1.54, Math.min(1.54, u.v || 0));
      }
      if (act === "skill" && points(p) > 0 && p.skills[u.i] < 5)
        p.skills[u.i]++;
      if (p.state === "base") {
        if(settings.native){
          hangar(p,act,u,dt,s.clock)
          if(["buy","weapon","mag","ammo","pack","silencer","optic","grip","starter"].includes(act)&&!p.vendor){
            note(p,"Подойди к торговцу и посмотри на него")
            refreshBag(p)
            continue
          }
          if(act==="starter"){
            if(p.owned||p.cash<475||arms.used(p)+2>arms.bags[p.pack][0])note(p,"Нужно 475 ₽, пустой слот оружия и 2 места")
            else {
              arms.trade(p,"weapon",0);arms.trade(p,"mag");arms.trade(p,"ammo",0)
              p.owned=true;p.roundType=0
              note(p,"АК-74, магазин и 30 патронов · −475 ₽")
            }
          }
          if(act==="buy")buy(p,u.i)
          if(["weapon","mag","ammo","pack","silencer","optic","grip"].includes(act)){
            if(act==="weapon"&&p.owned)note(p,"Оружие уже выбрано")
            else if(!p.owned&&!["weapon","pack"].includes(act))note(p,"Сначала выбери оружие")
            else if(arms.trade(p,act,u.i)){
              if(act==="weapon")p.owned=true
              if(act==="ammo")p.roundType=u.i
              note(p,"Куплено")
            }else note(p,"Проверь уровень, слоты и баланс")
          }
          refreshBag(p)
          if(act==="wing"||act==="fly"){
            if(!p.owned||(!p.clip&&!arms.reload(p,p.roundType))) {note(p,"Купи оружие, магазин и патроны");continue}
          }
        }
        if (!settings.native && act === "buy") buy(p, u.i);
        if (act === "wing" || act === "fly") launch(p, act === "fly");
        if (act === "seat") {
          let q = s.ps.find(
            (q) =>
              q !== p &&
              q.t === p.t &&
              q.state === "base" &&
              (q.heli || q.fast),
          );
          p.seat = p.seat != null ? null : q?.id;
          note(
            p,
            p.seat != null ? "Место занято · ждём вылет" : "Нет брони места",
          );
        }
        continue;
      }
      if (p.state === "air") {
        if (p.pilot === p.id && u.r) {
          let x = p.end.x - Math.sign(base(p.t).z) * dt * u.r * 5,
            z = p.end.z + Math.sign(base(p.t).x) * dt * u.r * 5;
          if (
            Math.hypot(x, z) < radius-8 &&
            !walls.some((b) => inside({ x, z }, b, 1))
          )
            Object.assign(p.end, { x, z });
        }
        let k = Math.min(1, dt / p.left);
        p.x += (p.end.x - p.x) * k;
        p.z += (p.end.z - p.z) * k;
        if(settings.native){
          let f=p.left/(quick?(p.air?3:6):p.air?(p.duration||90):180);
          p.y=500*Math.min(1,Math.pow(f,.54));
        }
        p.y *= 1 - k;
        if ((p.left -= dt) <= 0) {
          if(layout){
            let origin={x:p.x,z:p.z}
            for(let i=1;i<600&&nearby(p).some(b=>inside(p,b,.7));i++){
              p.x=origin.x+Math.sin(i*2.4)*i*.25;p.z=origin.z+Math.cos(i*2.4)*i*.25
            }
          }
          p.state = "land";
          p.y = 0;
          if (p.air && p.pilot === p.id) earn(p, 100, 3, 80);
          if (p.pilot !== p.id) p.delivery = p.pilot;
        }
        continue;
      }
      if (p.state === "down") {
        if ((p.wait -= dt) <= 0 || act === "give") resp(p);
        continue;
      }
      if (p.delivery != null && dist(p, z) < 40) {
        let driver = s.ps[p.delivery];
        if (!driver.bot) earn(driver, 200, 3);
        delete p.delivery;
      }
      if (p.bot) {
        if (!p.brain || (p.brain -= dt) <= 0) {
          p.brain = ai.delay * (1+Math.random()*.4);
          let best = ai.sight;
          p.enemy = null;
          for (let q of s.ps)
            if (q.t !== p.t && q.state === "land") {
              let d = dist(q, p);
              if (d < best && (!q.camo || d < 30 || q.noiseTime>s.clock)) {
                best = d;
                p.enemy = q.id;
              }
            }
        }
        let q = s.ps[p.enemy],
          ang =
            Math.atan2(p.x - z.x, p.z - z.z) + Math.sin(s.clock + p.id) * 0.65;
        if (p.avoid > s.clock) ang += 1.38;
        if (q?.state === "land") {
          p.a = Math.atan2(p.x - q.x, p.z - q.z);
          p.v = Math.atan2(q.y - p.y + (q.eye??1.6)*.69-1.6, dist(p, q));
        } else p.a = ang;
        u = {
          f: Math.cos(ang - p.a),
          r: -Math.sin(ang - p.a),
          fire: q?.state === "land" && Math.random() < ai.fire,
        };
        if (dist(p, z) < 22) {
          u.f *= 0.25;
          u.r *= 0.25;
        }
      }
      let pace=p.stance?pose(p,act,u,dt,s.clock):(u.run?9:6)
      let f = facing(p),
        l = Math.max(1, Math.hypot(u.f || 0, u.r || 0)),
        speed =
          (pace * (p.bot?ai.movement:1) *
            (1 + 0.04 * p.skills[0]) *
            (p.armor ? 0.86 : 1) *
            (1 - weight(p) * 0.005) *
            dt) /
          l;
      let dx = (f.x * (u.f || 0) - f.z * (u.r || 0)) * speed,
        dz = (f.z * (u.f || 0) + f.x * (u.r || 0)) * speed;
      if(p.stance==="slide"){
        dx=-Math.sin(p.slideAngle)*speed*l;dz=-Math.cos(p.slideAngle)*speed*l
      }
      let blocked = () =>
        rad(p) > radius-1 ||
        nearby(p).concat(dynamic).some(
          (b) =>
            b.y < p.y + (p.eye??1.6)+.15 && b.y + b.h > p.y + 0.26 && inside(p, b, 0.42),
        );
      let x = p.x,
        zz = p.z;
      p.x += dx;
      if (blocked()) p.x = x;
      p.z += dz;
      if (blocked()) p.z = zz;
      if(p.stance==="slide"&&Math.hypot(p.x-x,p.z-zz)<.02)p.stance="crouch"
      if (p.bot && dist(p, z) > 40 && Math.hypot(p.x - x, p.z - zz) < 0.05) {
        if(!settings.native)p.x += Math.sign(p.z || 1) * 0.01;
        p.avoid = s.clock + 1.1;
      }
      if (
        p.y &&
        !s.bs.some((b) => b.kind === 1 && b.stage === 3 && inside(p, b, 0))
      )
        p.y = 0;
      if (!p.bot) {
        p.walk += Math.hypot(p.x - x, p.z - zz);
        if (p.walk >= 500) {
          p.walk -= 500;
          earn(p, 100, 0, 10);
        }
        if (act === "hq") {
          let a = ahead(p, 2.5);
          if (!p.kit || !p.hammer) note(p, "Нужны ПШК и молоток");
          else if (s.bs.some((b) => b.t === p.t && b.kind === -1))
            note(p, "У команды уже есть ПШК");
          else if (rad(a) > radius-2 || walls.some((b) => inside(a, b, 1.3)))
            note(p, "Найди свободное место");
          else {
            s.bs.push({
              ...a,
              id: serial++,
              t: p.t,
              kind: -1,
              w: 2,
              h: 2,
              d: 2,
              y: 0,
              stock: [],
            });
            p.kit = false;
            earn(p, 100, 2);
          }
        }
        if (act === "plan") p.plan = (p.plan + 1) % plans.length;
        if (act === "build") build(p);
        interact(p, { ...u, action: act }, dt);
        if(settings.native){
          if(act==="gun")p.hand="gun"
          if(act==="medical"){
            if(!p.med&&!p.bandage)note(p,"Купи бинт или медсумку на базе")
            else p.hand=p.bandage&&(p.hand!=="bandage"||!p.med)?"bandage":"med"
          }
          if(act==="drop"||act==="stack"){
            const row=remove(p,u.i,act==="stack")
            if(row){
              let at=ahead(p,1.25)
              if(rad(at)>radius-1||walls.some(b=>inside(at,b,.25)))at={x:p.x,z:p.z}
              s.loot.push({...row,...at,id:serial++,y:p.y})
              note(p,"На земле · "+row.name+" ×"+row.n)
            }
          }
          const reachable=q=>Math.abs(p.y-q.y)<1.9&&dist(p,q)<3.6
          const ground=s.loot.filter(reachable).sort((a,b)=>dist(p,a)-dist(p,b))
          p.nearItem=ground[0]?.name||""
          if(act==="take"){
            const row=ground.find(b=>collect(p,b))
            if(row){s.loot=s.loot.filter(b=>b!==row);note(p,"Подобрано · "+row.name)}
            else note(p,ground.length?"Рюкзак заполнен":"Рядом нет предметов")
          }
          const ally=s.ps.filter(q=>q!==p&&q.t===p.t&&q.state==="land"&&q.hp<100&&reachable(q)&&
            (q.x-p.x)*f.x+(q.z-p.z)*f.z>=.52*dist(p,q)).sort((a,b)=>dist(p,a)-dist(p,b))[0]
          p.allyHP=ally?Math.ceil(ally.hp):-1
          if(act==="heal"||act==="self"){
            const q=act==="self"?p:ally
            if(!["med","bandage"].includes(p.hand)||!p[p.hand])note(p,"Возьми купленный бинт или медсумку [5]")
            else if(!q)note(p,"Подойди к раненому союзнику и посмотри на него")
            else if(q.hp>=100)note(p,"Здоровье полное")
            else{
              let n=Math.min(100-q.hp,(p.hand==="med"?65:25)+p.skills[1]*5)
              q.hp+=n
              if(q!==p)earn(p,85,1)
              note(p,(q===p?"Самолечение":"Союзник")+" +"+Math.ceil(n)+" HP")
              if(!--p[p.hand])p.hand="gun"
            }
          }
          p.items=contents(p)
        }
        if (!settings.native&&act === "heal" && p.med) {
          let q =
            s.ps.find(
              (q) =>
                q !== p &&
                q.state === "land" &&
                q.t === p.t &&
                dist(p, q) < 5 &&
                q.hp < 100,
            ) || p;
          if (q.hp < 100) {
            p.med--;
            q.hp = Math.min(100, q.hp + 55 + 5 * p.skills[1]);
            if (q !== p) earn(p, 85, 1);
          }
        }
        if (act === "grenade" && p.frag) {
          p.frag--;
          blast(p, ahead(p, 18), 7, 60);
        }
        if (act === "bomb" && p.bomb) {
          p.bomb--;
          blast(p, ahead(p, 4), 5, 250);
        }
      }
      const native=settings.native&&!p.bot
      let g=native?arms.models[p.gun]:guns[p.gun];
      if(native){
        p.slots=arms.used(p)
        if(act==="type")p.roundType=(p.roundType+1)%3
        if(act==="reload"&&p.hand==="gun"&&!p.reload)p.reload=1.6
        if(p.reload&&(p.reload-=dt)<=0){
          if(!arms.reload(p,p.roundType))note(p,"Нет подходящего магазина или патронов")
          p.reload=0
        }
      } else {
      if ((act === "reload" || !p.clip) && !p.reload && p.ammo && p.clip < g[3])
        p.reload = 1.6;
      if (p.reload && (p.reload -= dt) <= 0) {
        let n = Math.min(g[3] - p.clip, p.ammo);
        p.clip += n;
        if (!p.bot) p.ammo -= n;
        p.reload = 0;
      }
      }
      if (u.fire && (!native||p.hand==="gun") && p.cd <= 0 && !p.reload && (p.clip||p.hammer)) {
        let b =
          !p.bot &&
          s.bs.find(
            (b) =>
              b.t === p.t &&
              b.kind >= 0 &&
              b.stage < 3 &&
              dist(b, p) < 7 &&
              dist(
                p,
                s.bs.find((a) => a.id === b.parent),
              ) <= 40 &&
              ray(p, {
                ...marks(b)[b.hits],
                y: b.h - 0.32,
                w: 0.85,
                d: 0.85,
                h: 0.85,
              }) < 8,
          );
        let m = b && marks(b)[b.hits];
        if (
          m &&
          p.hammer &&
          ray(p, { ...m, y: m.y - 0.4, w: 0.85, d: 0.85, h: 0.85 }) < 8
        ) {
          p.cd = 0.22;
          if (++b.hits === 2) {
            b.hits = 0;
            b.stage++;
            b.h = b.stage === 3 ? plans[b.kind][2] : 0.25 + b.stage * 0.5;
            if (b.stage === 3) earn(p, plans[b.kind][5], 2);
          }
          continue;
        }
        if(!p.clip)continue
        if(native){
          const recoil=arms.shot(p,false)
          p.shots++;p.kick=recoil.kick;p.drift=recoil.drift
          p.noiseTime=s.clock+recoil.noise
        }else p.clip--;
        p.cd = p.bot ? ai.cooldown : native?g[4]:g[2];
        if (!p.bot) p.xp[0]++;
        let best = 250,
          target;
        for (let q of s.ps)
          if (q.state === "land" && q.t !== p.t) {
            let d = ray(p, {
              x: q.x,
              z: q.z,
              y: q.y,
              w: 0.96,
              h: (q.eye??1.6)+.3,
              d: q.stance==="prone"?1.8:0.96,
              a:q.stance==="prone"?q.a:0,
            });
            if (d < best) {
              best = d;
              target = q;
            }
          }
        if (
          target &&
          !walls.some((b) => Math.abs(b.x-p.x)<best+b.w+b.d && Math.abs(b.z-p.z)<best+b.w+b.d && ray(p, b) < best) &&
          (!p.bot || Math.random() < ai.accuracy)
        ) {
          const modifier=native?(target.armor?[.7,.95,.48][p.load.type]/.7:[1,.9,1.18][p.load.type]):1
          hurt(p, target, p.bot ? 10 : native?g[3]*modifier:g[1]);
          p.hit = s.clock + 0.16;
        }
        if (!p.bot || Math.random() < 0.12)
          s.fx.push({
            x: p.x,
            z: p.z,
            y: p.y + (p.eye??1.6)-.15,
            a: p.a,
            v: p.v,
            life: 0.09,
            len: best,
          });
      }
    }
    if(preparing)return
    let count = [0, 0, 0, 0];
    for (let p of s.ps)
      if (p.state === "land" && dist(p, z) <= 40) count[p.t]++;
    z.count = count;
    let max = Math.max(...count),
      t = count.indexOf(max);
    if (count.lastIndexOf(max) !== t) t = -1;
    if (t !== z.team) {
      z.time = 0;
      z.team = t;
    }
    if (t >= 0 && (z.time += dt) >= 10) {
      s.score[t]++;
      z.time = 0;
      for (let p of s.ps)
        if (p.state === "land" && p.t === t && dist(p, z) <= 40)
          earn(p, 55, 0, 20);
    }
    if (Math.max(...s.score) >= s.goal) {
      s.win = s.score.indexOf(Math.max(...s.score));
      s.reset = s.clock + 12;
    }
  }
  return {
    s,
    tick,
    join,
    spawn,
    input(id, u) {
      inputs[id] = u;
    },
  };
}
