// node --test .tests/halisaha/bots.cjs
const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");

// Paketin yalnız Halı Saha modülünü yükle. Port açma ve gerçek saat kullanma.
const source = readFileSync(join(__dirname, "../../server.js"), "utf8");
const begin = source.indexOf("var require_halisaha =");
const end = source.indexOf("\nvar require_", begin + 1);
assert.ok(begin >= 0 && end > begin);
const isolated = source.slice(begin, end).replace("start() { newGame(); },", `
  inspect() {
    return { E, s, seg, kp, D, loop, ownBy, newSeg, stepWinds, stepBall, aiTouch,
      celebrate, aiPass, aiPlan, aiKeeper, keeperKick, keeperOf, shotWindow, goalFor, kickBall, aiOwner, RUNS };
  },
  start() { newGame(); },`);
const load = Function("require_shared", "__commonJS", "Date", "Math", "setInterval", "clearInterval",
  "console", isolated + "\nreturn require_halisaha()");

function match(size = 3, diff = 1, weather = 1, kickoff = false, setup = {}) {
  let now = 1e6, seed = 1287, ready;
  const math = Object.create(Math);
  math.random = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  const game = load(
    () => ({ Scoreboard: class { add() {} list() { return []; } } }),
    obj => () => { const module = {}; Object.values(obj)[0]({}, module); return module.exports; },
    { now: () => now }, math, () => 1, () => {}, { error: (_, err) => { throw err; } }
  );
  const room = game.create({
    players: () => (setup.ids || []).map(id => ({ id })), nickname: id => id,
    isConnected: id => setup.ids?.includes(id) || false, setTimer: f => { ready = f; },
    clearTimer() {}, update() { setup.onUpdate?.(); }
  });
  room.start();
  for (const [k, v] of Object.entries({ size, diff, wx: weather, dur: 2 })) {
    room.handle("host", "opt", { k, v }, { isHost: true });
  }
  setup.ready?.(room);
  if (setup.training) return { room, tick: () => { now += 33; room.inspect().loop(); } };
  now += 30000;
  ready();
  const tick = () => { now += 33; room.inspect().loop(); };
  for (let i = 0; i < 132; i++) tick();
  const { E, s } = room.inspect();
  assert.equal(s.N, size);
  if (!kickoff) s.sub = "live";
  return { room, read: room.inspect, tick, now, E, s };
}

test("Pasör döndüğünde top belirlenen alıcının koşu yoluna çıkar", () => {
  const { read, E, now } = match();
  const a = E[0], b = E[1];
  Object.assign(a, { x: 0, z: 0, f: Math.PI });
  Object.assign(b, { x: 10, z: 0, vx: 0, vz: 3 });
  read().ownBy(a.i, now);
  read().aiPass(a, b, now);
  a.f = -Math.PI / 2;
  read().stepWinds(now + 180);
  const { seg } = read();
  assert.equal(seg.to, b.i);
  assert.ok(seg.s[3] > 0 && seg.s[5] > 0);
  assert.ok(seg.s[0] > a.x && seg.s[2] > a.z);
});

test("Kaleci ve savunmacı bir köşeyi kapatınca bot açık tarafa yönelir", () => {
  const { read, E } = match();
  const { keeperOf, shotWindow } = read();
  for (const sign of [-1, 1]) {
    Object.assign(keeperOf(1), { x: 19, z: sign * 1.5 });
    Object.assign(E[3], { x: 15, z: 0 });
    const window = shotWindow(E[0], 10, 0);
    assert.ok(window.z * sign < 0);
    assert.ok(window.quality > 0);
  }
});

test("Çok yakın şutta kaleci karşı köşeye anında gidemez", () => {
  const { read, now } = match();
  const k = read().keeperOf(1);
  Object.assign(k, { x: 19, z: -1.8 });
  read().newSeg({ t0: now, by: 0, k: "shot", s: [17.8, 0.17, 1.8, 27, 0, 0, 0] });
  const plan = read().kp[1];
  assert.equal(plan.r, "miss");
  assert.ok(plan.t0 <= plan.t1);
  assert.equal(plan.z, plan.z0);
  assert.equal(read().seg.nx, undefined);
});

test("Kalecinin yakaladığı top geciken turda gol olmaz", () => {
  const { read, now, s, E } = match();
  for (const e of E) if (!e.kp) e.z = 9;
  const k = read().keeperOf(1);
  Object.assign(k, { x: 19, z: 0 });
  read().newSeg({ t0: now, by: 0, k: "shot", s: [10, 0.17, 0, 14, 0, 0, 0] });
  const plan = read().kp[1];
  assert.equal(plan.r, "catch");
  read().stepBall(plan.t1 + 250);
  assert.equal(read().seg.own, k.i);
  assert.equal(k.sv, 1);
  assert.deepEqual(s.sc, [0, 0]);
});

test("Yüksek topa yalnız kaleci uzanır, geri pas kurtarış sayılmaz", () => {
  const { read, now } = match();
  const k = read().keeperOf(0);
  const b = [k.x, 2.05, k.z, 10, 0, 0, 0];
  read().newSeg({ t0: now, by: 0, k: "pass", s: b });
  assert.equal(read().aiTouch(b, now), k.i);
  assert.equal(read().aiTouch([k.x, 2.5, k.z], now), -1);
  read().stepBall(now + 33);
  assert.equal(read().seg.own, k.i);
  assert.equal(k.sv, 0);
});

test("Kaleci riskli kısa pası bırakır ve boş kanada oynar", () => {
  const { read, E, now } = match();
  const k = read().keeperOf(0);
  read().ownBy(k.i, now);
  for (let i = 0; i < 3; i++) Object.assign(E[i + 3], { x: E[i].x, z: E[i].z });
  read().keeperKick(k, now);
  assert.equal(k.wind.kind, "lob");
  assert.ok(k.wind.S[3] > 0 && k.wind.S[4] > 0);
});

test("İkili mücadelede önceki topun kapanma süresi taşınmaz", () => {
  const { read, now, E } = match();
  const k = read().keeperOf(1);
  Object.assign(E[0], { x: k.x - 1.1, z: k.z, f: 0 });
  read().ownBy(0, now);
  k.smother = 1;
  read().aiKeeper(k, now + 501, 0.033, read().D());
  assert.equal(read().seg.own, 0);
  assert.ok(k.smother < 0.04);
});

test("Kanat oyuncusu çizgiye inince arkadaşı ters direğe koşar", () => {
  for (const side of [-1, 1]) {
    const { read, now, E } = match();
    Object.assign(E[0], { x: 15, z: 6 * side, f: 0 });
    read().ownBy(0, now);
    read().aiPlan(E[2], now, read().D());
    assert.ok(E[2].ai.tx > 13);
    assert.ok(E[2].ai.tz * side < 0);
  }
});

test("Sert şutu boştaki forvetten uzağa çeler ve toparlanma süresini bekler", () => {
  const { read, now, E } = match();
  for (const e of E) if (!e.kp) e.z = 10;
  Object.assign(E[1], { x: 16, z: 2 });
  const k = read().keeperOf(1);
  Object.assign(k, { x: 19, z: 0 });
  read().newSeg({ t0: now, by: 0, k: "shot", s: [9, 0.17, 0, 29, 0, 0, 0] });
  const plan = read().kp[1];
  assert.equal(plan.r, "parry");
  read().stepBall(plan.t1);
  assert.equal(read().seg.k, "parry");
  assert.ok(read().seg.s[5] < 0);
  assert.equal(k.noTouch, plan.t1 + plan.recovery);
  assert.equal(k.sv, 1);
});

test("Kaleci açık arkadaşına elle dağıtır ve pas hedefini korur", () => {
  const { read, now, E } = match();
  const k = read().keeperOf(0);
  Object.assign(E[0], { x: -12, z: 6 });
  for (const o of [E[1], E[2]]) Object.assign(o, { x: -19, z: -5 });
  read().ownBy(k.i, now);
  read().keeperKick(k, now);
  assert.equal(k.wind.kind, "throw");
  read().stepWinds(now + 320);
  assert.equal(read().seg.to, 0);
  assert.ok(read().seg.s[3] > 0 && read().seg.s[5] > 0);
});

test("Üç zorluk ve kadroda maç biter, kalecilerin tepki ve konumları geçerlidir", () => {
  for (const diff of [0, 1, 2]) {
    const { read, tick, E } = match(3 + diff, diff, 1 + diff, true);
    for (let i = 0; i < 15000 && read().s.phase === "play"; i++) {
      tick();
      for (const e of E) assert.ok(Number.isFinite(e.x + e.z + e.vx + e.vz + e.f));
      for (const p of read().kp) {
        if (!p) continue;
        assert.ok(p.t1 >= p.t0);
        assert.ok(Math.abs(p.z - p.z0) <= (p.t1 - p.t0) * 0.009 + 0.002);
      }
    }
    const { s } = read();
    assert.equal(s.phase, "final");
    assert.ok(s.stats.pa.every((n, t) => n > 0 && n >= s.stats.pc[t]));
  }
});

const target = (room, v, isHost = true) => room.handle("host", "opt", { k: "target", v }, { isHost });
const look = (room, code) => room.handle("host", "look", { code }, { isHost: true });

test("Yalnızca oda sahibi maç öncesinde geçerli bir gol hedefi seçebilir", () => {
  const { room } = match(3, 1, 1, false, { ready(r) {
    target(r, 1, false);
    assert.equal(r.view("host").opt.target, 0);
    target(r, 3);
    for (const invalid of [2, -1, 5, null, "1", 0.1]) target(r, invalid);
    assert.equal(r.view("host").opt.target, 3);
  } });
  target(room, 0);
  assert.equal(room.view("host").opt.target, 3);
});

test("İlk gol ve 3 gol maçları galibiyet tekrarından sonra biter, klasik maç sürer", () => {
  for (const [limit, goals] of [[0, [0, 0, 0]], [1, [1]], [3, [0, 1, 0, 1, 1]]]) {
    const { room, s, read, tick } = match(3, 1, 1, false, { ready: r => target(r, limit) });
    for (const team of goals) {
      read().goalFor(team, s.ct);
      tick();
      assert.equal(s.sub, "goal");
      s.goalAt -= 10000;
      tick();
      assert.equal(s.sub, s.sc[team] === limit ? "end" : "ko");
    }
    if (!limit) continue;
    s.endAt -= 3000;
    tick();
    const v = room.view("host");
    assert.equal(v.phase, "final");
    assert.equal(v.win, 1);
    assert.equal(v.goals.length, goals.length);
    room.handle("host", "restart", {}, { isHost: true });
    assert.equal(room.view("host").phase, "ready");
    assert.equal(room.view("host").opt.target, limit);
  }
});

test("Hedefe ulaşılamazsa süre işler, eşitlikte altın gol uygulanır", () => {
  for (const lead of [0, 1]) {
    const { s, tick, read } = match(3, 1, 1, false, { ready: r => target(r, 3) });
    s.cl = 1;
    s.sc[0] = lead;
    tick();
    assert.equal(s.gg, !lead);
    if (!lead) {
      read().goalFor(0, s.ct);
      s.goalAt -= 10000;
      tick();
    }
    assert.equal(s.sub, "end");
  }
});

test("Forma ve krampon oyuncuya bağlıdır ve santradan sonra kilitlenir", () => {
  const { room } = match(3, 1, 1, false, { ids: ["host", "other"], ready(r) {
    look(r, 31);
    for (const code of [32, "2", -1, null, 0.3]) look(r, code);
    r.handle("host", "team", {}, { isHost: true });
  } });
  look(room, 0);
  const v = room.view("other");
  assert.equal(v.T.find(row => row[0] === "host")[7], 31);
  assert.equal(v.T[v.me].length, 7);
});

test("Kadro onayı kişiye özeldir, sürüm değişiminde ve bağlantı kesilince sıfırlanır", () => {
  const ids = ["host", "other"];
  const { room, tick, E } = match(3, 1, 1, false, { ids });
  const full = room.view("host");
  const e = E[full.me];
  const move = rv => room.handle("host", "p", { d: [e.x, e.z, e.f, 0, 0, 0], rv }, { isHost: true });
  move(full.rv);
  assert.equal(room.view("host").T, undefined);
  assert.deepEqual(room.view("other").T, full.T);
  move(undefined);
  assert.deepEqual(room.view("host").T, full.T);
  move(full.rv);
  for (let i = 0; i < 32; i++) tick();
  assert.deepEqual(room.view("host").T, full.T);
  move(full.rv);
  assert.equal(room.view("host").T, undefined);
  ids.push("late");
  room.playerJoined("late");
  const joined = room.view("host");
  assert.notEqual(joined.rv, full.rv);
  assert.ok(joined.T.some(row => row[0] === "late"));
  move(full.rv);
  assert.ok(room.view("host").T);
  move(joined.rv);
  assert.equal(room.view("host").T, undefined);
  room.playerLeft("other");
  assert.ok(room.view("host").T);
});

test("Maçın yıldızı tek insan yerine en yüksek notu alan futbolcudur", () => {
  const { E, room } = match(3, 1, 1, false, { ids: ["host"] });
  const striker = E.find(e => e.bot && !e.kp);
  striker.g = 3;
  room.handle("host", "end", {}, { isHost: true });
  const v = room.view("host");
  assert.equal(v.mvp.id, striker.id);
  assert.equal(v.mvp.rt, Math.max(...v.results.map(r => r.rt)));
});

test("Savunmadan seken golde yön, asist ve isabetli şut ilk vuruşa göre hesaplanır", () => {
  for (const team of [0, 1]) for (const onTarget of [true, false]) {
    const { read, E, now, s, tick } = match();
    const [a, b] = E.filter(o => !o.kp && o.team === team);
    const d = E.find(o => !o.kp && o.team !== team);
    const sign = team ? -1 : 1;
    const { ownBy, kickBall, newSeg, goalFor } = read();
    ownBy(a.i, now);
    ownBy(b.i, now);
    kickBall(b.i, [sign * 14, 0.17, onTarget ? 0 : 6, sign * 20, 1, 0, 0], "shot", now);
    newSeg({ by: d.i, s: [sign * 18, 0.17, 0, sign * 8, 0, 0, 0], k: "defl" });
    s.cl = 0;
    goalFor(team, now);
    s.goalAt -= 10000;
    tick();
    s.endAt -= 3000;
    tick();
    const v = read().s;
    assert.equal(v.sc[team], 1);
    assert.equal(v.goals[0].i, onTarget ? b.i : d.i);
    assert.equal(v.goals[0].a, onTarget ? a.i : -1);
    assert.equal(v.goals[0].own, +!onTarget);
    assert.equal(v.stats.ot[team], +onTarget);
  }
});

test("Sekmeden sonra top kontrol edilirse önceki şutun gol hakkı sona erer", () => {
  const { read, E, now } = match();
  const a = E[0], d = E.find(o => o.team !== a.team && !o.kp);
  read().kickBall(a.i, [14, 0.17, 0, 20, 1, 0, 0], "shot", now);
  read().ownBy(d.i, now);
  read().newSeg({ by: d.i, s: [18, 0.17, 0, 8, 0, 0, 0], k: "defl" });
  read().goalFor(a.team, now);
  assert.equal(a.g, 0);
});

test("Yalnız tek oyuncu güncel golü geçerek santraya veya bitişe gider", () => {
  for (const ids of [["host"], ["host", "guest"]]) for (const limit of [0, 1]) {
    const { s, read, room, tick, now } = match(3, 1, 1, false, { ids, ready: r => target(r, limit) });
    read().goalFor(0, now);
    tick();
    const solo = ids.length === 1;
    assert.equal(room.view("host").skipGoal, solo ? now : undefined);
    const skip = (id, at) => room.handle(id, "skipGoal", { at }, { isHost: id === "host" });
    skip("spectator", now);
    skip("host", now - 1);
    tick();
    assert.equal(s.sub, "goal");
    skip("host", now);
    tick();
    assert.equal(s.sub, solo ? (limit ? "end" : "ko") : "goal");
    assert.deepEqual(s.sc, [1, 0]);
  }
});

test("Kalecinin elinden kaçıp giren isabetli şut ikinci isabet veya kurtarış sayılmaz", () => {
  const { read, now, E, s, tick } = match();
  for (const e of E) if (!e.kp) e.z = 9;
  const k = read().keeperOf(1);
  Object.assign(k, { x: 19, z: 0 });
  read().ownBy(1, now);
  read().ownBy(0, now);
  read().kickBall(0, [14, 0.17, 0, 25, 1, 0, 0], "shot", now);
  const plan = read().kp[1];
  assert.equal(plan.r, "parry");
  // Seken topun kalecinin arkasına düştüğü durumu tekrarla.
  read().seg.nx.s = [19, 0.45, 0, 6, 0.8, 0, 0];
  read().stepBall(plan.t1 + 1);
  assert.equal(k.sv, 1);
  assert.equal(read().seg.k, "parry");
  s.cl = 0;
  read().stepBall(plan.t1 + 300);
  assert.equal(s.sub, "goal");
  s.goalAt = now - 10000;
  tick();
  s.endAt -= 3000;
  tick();
  const v = read().s;
  assert.equal(v.goals[0].i, 0);
  assert.equal(v.goals[0].a, 1);
  assert.equal(v.stats.ot[0], 1);
  assert.equal(k.sv, 0);
});

test("Açık alanda ilk kontrolden sonra sürer, rakip yaklaştığında boş arkadaşına verir", () => {
  for (const pressure of [false, true]) {
    const { read, E, now } = match();
    Object.assign(E[0], { x: -9, z: 0, f: 0 });
    Object.assign(E[1], { x: -5, z: -5 });
    Object.assign(E[2], { x: -6, z: 6 });
    for (const e of E.filter(o => o.team === 1 && !o.kp)) Object.assign(e, { x: 6, z: 0 });
    const { aiOwner, ownBy, D } = read();
    ownBy(0, now);
    const a = E[0];
    assert.ok(a.ai.carry.x > a.x);
    if (pressure) Object.assign(E[3], { x: -9.8, z: 0 });
    a.ai.decide = 0;
    aiOwner(a, now + 400, 0.033, D());
    if (pressure) assert.equal(a.wind.kind, "pass");
    else {
      assert.equal(a.wind, null);
      assert.ok(a.vx > 0);
    }
  }
});

test("İki kanatta bindirme yapılır, geride bir pas seçeneği kalır, kayıpta koşu iptal edilir", () => {
  for (const flank of [-1, 1]) {
    const { read, E, now } = match();
    for (const e of E.filter(o => o.team === 1 && !o.kp)) Object.assign(e, { x: 14, z: 0 });
    Object.assign(E[0], { x: 0, z: flank * 4, f: 0 });
    Object.assign(E[1], { x: -5, z: 0 });
    Object.assign(E[2], { x: -2, z: flank * 5 });
    const { aiPlan, ownBy, RUNS, D } = read();
    ownBy(0, now);
    for (const i of [1, 2]) aiPlan(E[i], now + 4000, D());
    assert.equal(RUNS[0].i, 2);
    assert.ok(E[2].ai.tx > 6 && flank * E[2].ai.tz > 7);
    assert.ok(E[1].ai.tx < 0);
    ownBy(3, now + 4100);
    assert.equal(RUNS[0].i, -1);
  }
});

test("Bire birde açıyı daraltır, savunmacı varsa çizgiye yakın durur, kanatta yakın direği korur", () => {
  for (const team of [0, 1]) {
    const dir = team ? -1 : 1;
    function approach(z, covered, running) {
      const { read, E, now } = match();
      const { aiKeeper, ownBy, keeperOf, D } = read();
      const k = keeperOf(team);
      const a = E.find(o => o.team !== team && !o.kp);
      const defender = E.find(o => o.team === team && !o.kp);
      for (const e of E) if (!e.kp) Object.assign(e, { x: 0, z: 10 });
      Object.assign(a, { x: -dir * 14.5, z, f: dir > 0 ? Math.PI : 0, vx: running ? -dir * 5 : 0 });
      if (covered) Object.assign(defender, { x: -dir * 16, z });
      Object.assign(k, { x: -dir * 19.15, z: 0 });
      ownBy(a.i, now);
      for (let n = 0; n < 32; n++) aiKeeper(k, now + n * 33, 0.033, D());
      return [20 + k.x * dir, k.z];
    }
    const run = approach(0, false, true)[0];
    assert.ok(run > approach(0, true, true)[0] + 1);
    assert.ok(run > approach(0, false, false)[0] + 0.4);
    for (const z of [-6, 6]) {
      const [depth, side] = approach(z, false, true);
      assert.ok(depth < 1 && Math.sign(side) === Math.sign(z));
      assert.ok(Math.abs(side) < 2.5);
    }
  }
});

test("30 farklı şutta kaleci tepki zamanına kadar bekler ve fiziksel erişim sınırında kalır", () => {
  let count = 0;
  for (const diff of [0, 1, 2]) for (const team of [0, 1]) {
    for (const [range, z, speed, vy] of [[1.8,1.8,27,0], [5,0,25,0], [8,-1.4,15,2], [10,0.6,22,4], [14,-1.9,24,4]]) {
      const { read, E, now } = match(3, diff);
      const dir = team ? -1 : 1;
      const { keeperOf, aiKeeper, newSeg, D } = read();
      const k = keeperOf(team), by = E.find(o => o.team !== team && !o.kp).i;
      Object.assign(k, { x: -dir * 19, z: 0 });
      newSeg({ t0: now, by, k: "shot", s: [-dir * (20 - range), 0.17, z, -dir * speed, vy, 0, 0] });
      const plan = read().kp[team];
      assert.ok(plan && plan.t0 >= now && plan.t1 >= plan.t0);
      assert.ok(plan.t0 >= Math.min(plan.t1, now + D().react[0]));
      aiKeeper(k, plan.t0 - 1, 0.033, D());
      assert.equal(k.z, 0);
      aiKeeper(k, plan.t1, 0.033, D());
      assert.ok(Math.abs(k.z) <= (plan.t1 - plan.t0) * 0.0056 * D().keep + 0.002);
      if (range < 2) assert.equal(plan.r, "miss");
      count++;
    }
  }
  assert.equal(count, 30);
});

test("Kaleci koşu yönü değişen forvetin gideceği tarafa topu çelmez", () => {
  for (const sign of [-1, 1]) {
    const { read, E, now } = match();
    for (const e of E) if (!e.kp) Object.assign(e, { z: 10, vx: 0, vz: 0 });
    // Forvet topa vurulduğunda bir yanda, seken topa yetiştiğinde diğer yanda.
    Object.assign(E[1], { x: 16, z: -sign, vz: sign * 5 });
    Object.assign(read().keeperOf(1), { x: 19, z: 0 });
    read().newSeg({ t0: now, by: 0, k: "shot", s: [9, 0.17, 0, 29, 0, 0, 0] });
    const plan = read().kp[1];
    assert.equal(plan.r, "parry");
    read().stepBall(plan.t1);
    assert.equal(read().seg.k, "parry");
    assert.ok(read().seg.s[5] * sign < 0);
  }
});

test("İkinci insan varken, misafirken veya maç başladıktan sonra antrenman açılmaz", () => {
  for (const ids of [["host"], ["host","guest"]]) {
    const {room} = match(3,1,1,true,{ids, ready(room) {
      assert.equal(room.view("host").canTrain, ids.length===1);
      room.handle("host","train",{kind:"pass"},{isHost:ids.length>1});
      assert.equal(room.view("host").phase,"ready");
    }});
    room.handle("host","train",{kind:"curl"},{isHost:true});
    assert.equal(room.view("host").drill,undefined);
  }
});

test("Pas tekrarı eski vuruşu yoksayar, lobiye dönüş ayarları ve kadroyu korur", () => {
  const {room,tick} = match(4,2,2,true,{ids:["host"], training:true});
  const send = (a,p) => room.handle("host",a,p,{isHost:true});
  const view = () => room.view("host");
  const lobby = view();
  send("train",{kind:"pass"});
  const first = view();
  send("train",{kind:"pass"});
  const second = view();
  assert.deepEqual(first.P,second.P);
  assert.notEqual(first.rs,second.rs);
  const kick = v => send("k",{drill:v.rs, g:v.B.id, kd:"pass", s:[-3.5,0.17,-0.125,12,0,-3,0]});
  kick(first);
  assert.equal(view().B.own,0);
  kick(second);
  for(let i=0;i<40;i++) tick();
  assert.equal(view().drill.result,"received");
  assert.equal(view().B.own,1);
  send("train",{kind:"exit"});
  assert.deepEqual(view().T,lobby.T);
  assert.deepEqual(view().opt,lobby.opt);
  assert.equal(view().phase,"ready");
});

test("Düz şut falsolu gol sayılmaz, savunma çalışması yeniden başlar", () => {
  const {room,tick} = match(3,1,1,true,{ids:["host"], training:true});
  const send = (a,p) => room.handle("host",a,p,{isHost:true});
  const view = () => room.view("host");
  for (const spin of [0,0.32]) {
    send("train",{kind:"curl"});
    const v=view();
    send("k",{drill:v.rs,g:v.B.id,kd:"shot",s:[10.5,0.17,0,21,3,0,spin]});
    for(let i=0;i<45;i++)tick();
    assert.equal(view().drill.result,spin?"goal":"straight");
    assert.equal(view().drill.ok,!!spin);
  }
  send("train",{kind:"defend"});
  for(let i=0;i<240;i++)tick();
  assert.equal(view().drill.result,"past");
  send("train",{kind:"defend"});
  for(let i=0;i<150;i++)tick();
  send("tk",{drill:view().rs,x:-4,z:0});
  assert.equal(view().drill.result,"won");
  assert.equal(view().B.own,0);
});

test("Antrenman sırasında katılan oyuncu normal lobiye döner", () => {
  const ids=["host"];
  const {room} = match(3,1,1,true,{ids, training:true});
  room.handle("host","train",{kind:"defend"},{isHost:true});
  ids.push("guest");
  room.playerJoined("guest");
  assert.equal(room.view("guest").phase,"ready");
  assert.equal(room.view("guest").canTrain,false);
  assert.ok(room.view("guest").me>=0);
});

test("Yeniden bağlanınca eski hareket ve eski vuruş botun aldığı konumu değiştirmez", () => {
  const {room, E, read, tick} = match(3,1,1,false,{ids:["host","guest"]});
  const view = () => room.view("guest");
  const send = (action,payload) => room.handle("guest",action,payload,{isHost:false});
  const e = E[view().me];
  const move = (v,x) => send("p",{rv:v.rv,rs:v.rs,seen:v.srv,d:[x,e.z,0,0,0,0]});
  e.lock = 0;
  move(view(),-3);
  const old = view();
  room.playerLeft("guest");
  tick();
  room.playerJoined("guest");
  tick();
  const live = view(), x = e.x;
  assert.ok(live.T);
  assert.equal(live.ctl,0);
  assert.notEqual(live.rv,old.rv);
  move(old,12);
  assert.equal(e.x,x);
  read().ownBy(e.i,live.srv);
  send("k",{rv:old.rv,rs:old.rs,seen:old.srv,kd:"shot",g:old.B.id,s:[x,0.17,e.z,17,0,0,0]});
  assert.equal(read().seg.own,e.i);
  move(live,x+0.1);
  assert.equal(view().ctl,1);
  assert.equal(e.x,x+0.1);
});

test("Gecikmiş hareket yeni santrayı veya daha yeni bir konumu geri alamaz", () => {
  const {room,E,tick} = match(3,1,1,false,{ids:["host"]});
  const view = () => room.view("host");
  const e = E[view().me];
  const move = (v,x) => room.handle("host","p",{d:[x,0,0,0,0,0],rv:v.rv,rs:v.rs,seen:v.srv},{isHost:true});
  e.lock = 0;
  const first = view();
  tick();
  move(view(),3);
  move(first,2);
  move({...view(),rs:first.rs-1},8);
  assert.equal(e.x,3);
  const delayed = view();
  for(let i=0;i<50;i++)tick();
  move(delayed,6);
  assert.equal(e.x,3);
});

test("Kaybolan maç sonucu tekrar istenince skor sabit kalır ve istekler sınırlanır", () => {
  let updates = 0;
  const {room,s,tick} = match(3,1,1,false,{ids:["host"],onUpdate(){ updates++; }});
  s.sc = [3,1];
  room.handle("host","end",{},{isHost:true});
  const first = room.view("host");
  assert.equal(first.phase,"final");
  const count = updates;
  for (let i=0;i<20;i++)room.handle("host","sync",{},{isHost:true});
  assert.equal(updates,count+1);
  assert.deepEqual(room.view("host").scoreboard,first.scoreboard);
  assert.deepEqual(room.view("host").sc,[3,1]);
});

test("Gol sevincinde yavaşlayan bot dört köşede de panonun içinde kalır", () => {
  const { read, E, s, now } = match(5);
  const bot = E[7];
  s.sub = "goal";
  s.cel = { i: 9, t: bot.team, at: now - 5800 };
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    Object.assign(bot, { x: 17.9 * x, z: 12.1 * z, vx: x, vz: 5 * z });
    for (let i = 0; i < 5; i++) {
      read().celebrate(bot, now + i * 100, 0.1);
      assert.ok(Math.abs(bot.z) <= 12.15 && Math.abs(bot.x) <= 19.65);
    }
  }
  Object.assign(bot, { x: 0, z: 0, vx: 1, vz: 2 });
  read().celebrate(bot, now, 0.1);
  assert.equal(bot.z, bot.vz * 0.1);
  assert.ok(bot.vz > 0 && bot.vz < 2);
});
