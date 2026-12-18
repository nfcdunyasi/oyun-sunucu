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
      aiPass, aiPlan, aiKeeper, keeperKick, keeperOf, shotWindow };
  },
  start() { newGame(); },`);
const load = Function("require_shared", "__commonJS", "Date", "Math", "setInterval", "clearInterval",
  "console", isolated + "\nreturn require_halisaha()");

function match(size = 3, diff = 1, weather = 1, kickoff = false) {
  let now = 1e6, seed = 1287, ready;
  const math = Object.create(Math);
  math.random = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  const game = load(
    () => ({ Scoreboard: class { add() {} list() { return []; } } }),
    obj => () => { const module = {}; Object.values(obj)[0]({}, module); return module.exports; },
    { now: () => now }, math, () => 1, () => {}, { error: (_, err) => { throw err; } }
  );
  const room = game.create({
    players: () => [], isConnected: () => false, setTimer: f => { ready = f; },
    clearTimer() {}, update() {}
  });
  room.start();
  for (const [k, v] of Object.entries({ size, diff, wx: weather, dur: 2 })) {
    room.handle("host", "opt", { k, v }, { isHost: true });
  }
  now += 30000;
  ready();
  const tick = () => { now += 33; room.inspect().loop(); };
  for (let i = 0; i < 132; i++) tick();
  const { E, s } = room.inspect();
  assert.equal(s.N, size);
  if (!kickoff) s.sub = "live";
  return { read: room.inspect, tick, now, E, s };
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
