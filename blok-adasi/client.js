(() => {
// Sunucu ve tarayıcı aynı araziyi ve ekipman değerlerini kullanır.
if (typeof window === 'undefined') {
  module.exports={...frontierField(),...frontierGear(),businesses:frontierBusinesses()};
  return;
}
// Blok Adası — bloklardan bir ada: kaz, topla, inşa et (NFC Dünyası Oyun)
// Herkes aynı dünyada. Dünya tohumdan üretilir (sunucuyla birebir aynı üretici), değişiklikler sunucudan akar.
// Kendi küçük blok çizicisi (doku atlası, köşe gölgesi, su, bitkiler) + Kurye Yarışı motorunun karakter/gökyüzü araçları.
const _eng = () => window.__KURYE._eng();
const _masa = () => window.__MASA._masa();
const sfx = new Proxy({}, { get: (_, k) => (window.__SFX ? window.__SFX[k] : undefined) });
const { EmoteUI, Snd, esc, pcol, vibrate, medal, injectStyle, clamp, lerp, damp, hexRGB, C, shade, M, makeGL, MB, freeMesh, drawMesh, drawSky, useProg, norm3, brandInfo, ONE3, postFX, shadowBegin, shadowCast, shadowEnd, shadowSet, podiumHTML } = _eng();
const { styleOf } = _masa();

// ==GEN== (w/blok_gen.js'ten kopyalanır: sunucu ve istemcide birebir aynı olmalı; yalnızca + - * / floor kullanılır)
const BA_W = 64, BA_D = 64, BA_H = 40, BA_SEA = 12;
// bloklar: 0 hava, 1 çimen, 2 toprak, 3 taş, 4 kum, 5 kütük, 6 yaprak, 7 altın, 8 elmas, 9 ana kaya, 10 su,
// 11 kırmızı çiçek, 12 sarı çiçek, 13 uzun ot, 14 sandık, 15 tuğla, 16 tahta, 17 kömür, 18 demir, 19 zümrüt,
// 20..31 renkli blok (oyuncu rengi), 33 dinamit, 34 kar, 35 buz, 36 kumtaşı, 37 kaktüs, 38 magma, 39 obsidyen, 40 bazalt
// haritalar: [simge, ad, kısa tanım]
const BA_MAPS = [
  ['🌳', 'Yeşil Ada', 'Ormanlı tepeler, mağaralar ve kıyıda kumsal'],
  ['🏜️', 'Çöl Vahası', 'Kum tepeleri, vaha ve içi hazine dolu bir piramit'],
  ['🏔️', 'Karlı Dağ', 'Dev bir dağ, donmuş göl ve dağın içinde zümrütler'],
  ['🌋', 'Volkan Adası', 'Lav nehirleri, magma gölleri ve bol elmas'],
  ['🏝️', 'Takımadalar', 'Küçük adalar, aralarında batık bir gemi']
];
function baGen(seed, map) {
  map = map | 0;
  if (map < 0 || map >= BA_MAPS.length) map = 0;
  const W = BA_W, D = BA_D, H = BA_H, SEA = BA_SEA;
  const b = new Uint8Array(W * D * H);
  const hs = (x, y, z) => {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1274126177) ^ Math.imul(seed | 0, 362437);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
  const vn = (x, z, k) => {
    const xi = Math.floor(x), zi = Math.floor(z), fx = x - xi, fz = z - zi;
    const sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz);
    const a = hs(xi, k, zi), b1 = hs(xi + 1, k, zi), c = hs(xi, k, zi + 1), d = hs(xi + 1, k, zi + 1);
    return a + (b1 - a) * sx + (c - a) * sz + (a - b1 - c + d) * sx * sz;
  };
  // üç boyutlu gürültü (mağaralar)
  const vn3 = (x, y, z, k) => {
    const yi = Math.floor(y), fy = y - yi, sy = fy * fy * (3 - 2 * fy);
    const a = vn(x, z, k * 131 + yi), c = vn(x, z, k * 131 + yi + 1);
    return a + (c - a) * sy;
  };
  const I = (x, y, z) => (y * D + z) * W + x;
  const hgt = new Int16Array(W * D);
  const CX = W / 2 - 0.5, CZ = D / 2 - 0.5;
  const ox = (vn(seed * 0.001, 3.3, 7) - 0.5) * 4, oz = (vn(5.1, seed * 0.001, 8) - 0.5) * 4;
  // harita öğelerinin yerleri (tohuma göre): A merkeze yakın (vaha, dağ, volkan), B karşı köşe (piramit, göl), C yan köşe (kaya kulesi)
  const d2 = (x, z, c) => (x - c[0]) * (x - c[0]) + (z - c[1]) * (z - c[1]);
  const A = [CX + (hs(1, 601, 3) - 0.5) * 14, CZ + (hs(1, 602, 3) - 0.5) * 14];
  const B = [A[0] < CX ? CX + 12.5 : CX - 12.5, A[1] < CZ ? CZ + 11.5 : CZ - 11.5];
  const Cq = [A[0] < CX ? CX - 14 : CX + 14, A[1] < CZ ? CZ + 13 : CZ - 13];
  const ISL = [];
  if (map === 4) {
    ISL.push([CX + (hs(9, 610, 1) - 0.5) * 6, CZ + (hs(9, 611, 1) - 0.5) * 6, 11]);
    for (let k = 0; k < 80 && ISL.length < 6; k++) {
      const c = [7 + hs(k, 612, 1) * (W - 14), 7 + hs(k, 613, 1) * (D - 14), 6 + hs(k, 614, 1) * 3.5];
      let ok = true;
      for (const q of ISL) if (d2(c[0], c[1], q) < (c[2] + q[2] + 4) * (c[2] + q[2] + 4)) { ok = false; break; }
      if (ok) ISL.push(c);
    }
  }
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
    const dx = (x - CX - ox) / 27.5, dz = (z - CZ - oz) / 27.5;
    const r2 = dx * dx + dz * dz;
    const n = vn(x * 0.085, z * 0.085, 1) * 2 - 1, n2 = vn(x * 0.24, z * 0.24, 2) * 2 - 1, hill = vn(x * 0.055 + 2, z * 0.055 + 2, 3);
    const edge = 1 - r2 * (1 + 0.38 * n);
    let h;
    if (map === 1) {
      // çöl: sırtlı kum tepeleri, ortada vaha çukuru, köşede kaya kulesi, piramidin tabanı düz
      const rd = vn((x + z * 0.4) * 0.12, (z - x * 0.25) * 0.05, 4) * 2 - 1, ridge = 1 - (rd < 0 ? -rd : rd);
      const e1 = edge > 0 ? (edge < 0.5 ? edge * 2 : 1) : 0;
      h = SEA - 1 + edge * 6.5 + n * 1.2 + n2 * 0.5 + ridge * ridge * 5 * e1;
      const od = d2(x, z, A);
      if (od < 26) h = SEA - 2 - (od < 9 ? 1 : 0);
      else if (od < 90) { const t = SEA + 1 + (od - 26) * 0.06; if (h > t) h = t; }
      const md = d2(x, z, Cq);
      if (md < 22) h = SEA + 14 + n2 * 0.6;
      else if (md < 34 && h < SEA + 9) h = SEA + 9;
      if ((x - B[0] < 0 ? B[0] - x : x - B[0]) <= 9 && (z - B[1] < 0 ? B[1] - z : z - B[1]) <= 9) h = SEA + 3;
    } else if (map === 2) {
      // karlı dağ: ortada sivri dağ, karşı köşede donmuş göl
      const md = d2(x, z, A), mt = md < 400 ? 1 - md / 400 : 0;
      const rg = vn(x * 0.16, z * 0.16, 5) - 0.5;
      h = SEA - 1 + edge * 6 + n * 1.8 + n2 * 0.6 + mt * mt * 15 + mt * rg * 7 + (mt > 0.62 ? (mt - 0.62) * 10 : 0);
      const ld = d2(x, z, B);
      if (ld < 28) h = SEA - 2 - (ld < 10 ? 1 : 0);
      else if (ld < 70) { const t = SEA + 1 + (ld - 28) * 0.05; if (h > t) h = t; }
    } else if (map === 3) {
      // volkan: koni ve tepesinde krater
      const vd = d2(x, z, A), cone = vd < 330 ? 1 - vd / 330 : 0;
      h = SEA - 1 + edge * 6 + n * 1.6 + n2 * 0.6 + cone * 16.5 + cone * (vn(x * 0.21, z * 0.21, 6) - 0.5) * 3;
      if (vd < 21) h = SEA + 14 - (vd < 8 ? 1 : 0);
    } else if (map === 4) {
      // takımadalar: aralarında derin su olan küçük adalar
      let best = -9;
      for (const c of ISL) { const e = 1 - d2(x, z, c) / (c[2] * c[2]); if (e > best) best = e; }
      if (best > 0) h = SEA - 3 + best * (7 + hill * 7) + n * 1.4 + n2 * 0.7;
      else h = SEA - 5 + (best < -1.5 ? -1.5 : best) * 2 + n * 1.2;
    } else h = SEA - 1 + edge * 7.5 + n * 2.4 + n2 * 0.9 + (hill > 0.5 ? (hill - 0.5) * 30 * (edge > 0 ? edge : 0) : 0);
    h = Math.floor(h);
    if (h < 2) h = 2;
    const top = map === 2 || map === 3 ? H - 5 : H - 10;
    if (h > top) h = top;
    hgt[z * W + x] = h;
  }
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
    const h = hgt[z * W + x];
    const beach = h <= SEA + 1;
    if (map === 1) {
      const green = d2(x, z, A) < 110 && h > SEA && h <= SEA + 3, mesa = d2(x, z, Cq) < 34;
      for (let y = 0; y <= h; y++) {
        let t = 3;
        if (y === 0) t = 9;
        else if (green && y === h) t = 1;
        else if (green && y > h - 3) t = 2;
        else if (mesa && y > SEA) t = y % 4 === 0 ? 4 : 36;
        else if (y > h - 3) t = 4;
        else if (y > h - 8 && y >= SEA - 2) t = 36;
        b[I(x, y, z)] = t;
      }
    } else if (map === 2) {
      let lo = h;
      if (x > 0 && hgt[z * W + x - 1] < lo) lo = hgt[z * W + x - 1];
      if (x < W - 1 && hgt[z * W + x + 1] < lo) lo = hgt[z * W + x + 1];
      if (z > 0 && hgt[(z - 1) * W + x] < lo) lo = hgt[(z - 1) * W + x];
      if (z < D - 1 && hgt[(z + 1) * W + x] < lo) lo = hgt[(z + 1) * W + x];
      const steep = h > SEA + 6 && h - lo >= 3;
      for (let y = 0; y <= h; y++) {
        let t = 3;
        if (y === 0) t = 9;
        else if (y === h) t = beach ? 4 : steep ? 3 : 34;
        else if (h < SEA + 12 && y > h - 4) t = beach && y > h - 3 ? 4 : 2;
        b[I(x, y, z)] = t;
      }
    } else if (map === 3) {
      const vd = d2(x, z, A), rock = vd < 330 && 1 - vd / 330 > 0.32;
      for (let y = 0; y <= h; y++) {
        let t = 3;
        if (y === 0) t = 9;
        else if (rock) { if (y > h - 5) t = y === h && vd < 64 && hs(x, 91, z) < 0.3 ? 39 : 40; }
        else if (y === h) t = beach ? 4 : 1;
        else if (y > h - 4) t = beach && y > h - 3 ? 4 : 2;
        b[I(x, y, z)] = t;
      }
      if (vd < 21) { b[I(x, h, z)] = 38; b[I(x, h - 1, z)] = 38; }
    } else {
      for (let y = 0; y <= h; y++) {
        let t = 3;
        if (y === 0) t = 9;
        else if (y === h) t = beach ? 4 : 1;
        else if (y > h - 4) t = beach && y > h - 3 ? 4 : 2;
        b[I(x, y, z)] = t;
      }
    }
    for (let y = h + 1; y <= SEA; y++) b[I(x, y, z)] = 10;
    if (map === 2 && h < SEA && d2(x, z, B) < 70) b[I(x, SEA, z)] = 35;   // donmuş göl
  }
  // çöl: kumtaşından piramit; içinde hazine odası, tepesinde altın
  if (map === 1) {
    const px = Math.floor(B[0]), pz = Math.floor(B[1]), y0 = SEA + 4;
    for (let k = 0; k <= 7; k++) for (let dz = k - 7; dz <= 7 - k; dz++) for (let dx = k - 7; dx <= 7 - k; dx++) b[I(px + dx, y0 + k, pz + dz)] = 36;
    for (let y = y0 + 1; y <= y0 + 3; y++) for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) b[I(px + dx, y, pz + dz)] = 0;
    for (let dz = -7; dz < -2; dz++) { b[I(px, y0 + 1, pz + dz)] = 0; b[I(px, y0 + 2, pz + dz)] = 0; }
    b[I(px, y0 + 1, pz + 1)] = 14;
    b[I(px - 2, y0 + 1, pz + 2)] = 7; b[I(px + 2, y0 + 1, pz + 2)] = 7; b[I(px - 2, y0 + 1, pz - 1)] = 7; b[I(px + 2, y0 + 1, pz - 1)] = 7;
    b[I(px, y0 + 7, pz)] = 7;
  }
  // maden damarları: derine indikçe değerlisi çıkar (haritaya göre bolluk değişir)
  const vein = (t, count, y0, y1, len) => {
    for (let k = 0; k < count; k++) {
      let x = Math.floor(hs(k, t, 101) * W), z = Math.floor(hs(k, t, 102) * D), y = y0 + Math.floor(hs(k, t, 103) * (y1 - y0 + 1));
      for (let s = 0; s < len; s++) {
        if (x >= 0 && z >= 0 && x < W && z < D && y >= 1 && y < H && b[I(x, y, z)] === 3) b[I(x, y, z)] = t;
        const dir = Math.floor(hs(k * 31 + s, t, 104) * 6);
        if (dir === 0) x += 1; else if (dir === 1) x -= 1; else if (dir === 2) z += 1; else if (dir === 3) z -= 1; else if (dir === 4) y += 1; else y -= 1;
        if (y < y0) y = y0;
        if (y > y1) y = y1;
      }
    }
  };
  const OR = map === 1 ? [200, 140, 140, 54, 40] : map === 2 ? [220, 200, 90, 70, 44] : map === 3 ? [170, 140, 130, 54, 70] : [230, 150, 95, 54, 44];
  vein(17, OR[0], 4, SEA + 12, 6);
  vein(18, OR[1], 2, SEA + 4, 5);
  vein(7, OR[2], 1, SEA - 2, 4);
  vein(19, OR[3], 1, SEA - 5, 3);
  vein(8, OR[4], 1, 4, 3);
  if (map === 2) vein(19, 34, SEA + 6, SEA + 18, 3);   // dağın içinde zümrüt
  if (map === 3) vein(7, 36, SEA, SEA + 9, 4);          // volkanın içinde altın
  // mağaralar: yalnızca karanın altında (denize komşu sütunlara dokunmaz)
  const land = (x, z) => x >= 1 && z >= 1 && x < W - 1 && z < D - 1 && hgt[z * W + x] > SEA + 1 && hgt[z * W + x - 1] > SEA && hgt[z * W + x + 1] > SEA && hgt[(z - 1) * W + x] > SEA && hgt[(z + 1) * W + x] > SEA;
  for (let z = 1; z < D - 1; z++) for (let x = 1; x < W - 1; x++) {
    if (!land(x, z)) continue;
    const h = hgt[z * W + x];
    for (let y = 2; y < h - 4; y++) {
      const c = vn3(x * 0.115, y * 0.19, z * 0.115, 21), c2 = vn3(x * 0.085 + 5, y * 0.13, z * 0.085 + 5, 22), c3 = vn3(x * 0.06, y * 0.1 + 3, z * 0.06, 23);
      const tun = c - 0.5, tunA = tun < 0 ? -tun : tun;
      if ((tunA < 0.05 && c2 > 0.42) || c3 > 0.73) b[I(x, y, z)] = 0;
    }
  }
  const near = (got, x, z, gap) => { for (const t of got) if ((t[0] - x) * (t[0] - x) + (t[1] - z) * (t[1] - z) < gap) return true; return false; };
  if (map === 3) {
    // lav nehirleri: kraterden üç yöne, yamaç boyunca kıvrılarak; kenarları soğuyup obsidyen olmuş
    const DIRS = [[1, 0], [0.7071, 0.7071], [0, 1], [-0.7071, 0.7071], [-1, 0], [-0.7071, -0.7071], [0, -1], [0.7071, -0.7071]];
    const used = [];
    for (let r = 0; r < 3; r++) {
      let k = Math.floor(hs(r, 620, 5) * 8);
      while (used.includes(k)) k = (k + 3) % 8;
      used.push(k);
      const d = DIRS[k];
      for (let s = 5; s < 25; s++) {
        const w = (vn(s * 0.3, r * 7.1, 9) - 0.5) * 4;
        const x = Math.floor(A[0] + d[0] * s - d[1] * w), z = Math.floor(A[1] + d[1] * s + d[0] * w);
        if (x < 2 || z < 2 || x >= W - 2 || z >= D - 2) break;
        const h = hgt[z * W + x];
        if (h <= SEA + 1) break;
        b[I(x, h, z)] = 38;
        b[I(x, h - 1, z)] = 38;
        const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        for (let q = 0; q < 4; q++) {
          const xx = x + sides[q][0], zz = z + sides[q][1], hh = hgt[zz * W + xx];
          if (b[I(xx, hh, zz)] !== 38) b[I(xx, hh, zz)] = 39;
        }
      }
    }
    // en derindeki mağaraların tabanında magma gölleri
    for (let z = 1; z < D - 1; z++) for (let x = 1; x < W - 1; x++) for (let y = 2; y <= 3; y++) if (b[I(x, y, z)] === 0 && b[I(x, y - 1, z)] !== 0) b[I(x, y, z)] = 38;
  }
  if (map === 1) {
    // vahanın çevresinde palmiyeler, kumda kaktüsler
    const got = [];
    for (let z = 5; z < D - 5; z++) for (let x = 5; x < W - 5; x++) {
      const h = hgt[z * W + x], t0 = b[I(x, h, z)];
      if (h > H - 12 || b[I(x, h + 1, z)] !== 0) continue;
      const od = d2(x, z, A);
      if (t0 === 1 && od > 26 && hs(x, 77, z) < 0.1) {
        if (near(got, x, z, 13)) continue;
        got.push([x, z]);
        const th = 5 + (hs(x, 78, z) < 0.5 ? 1 : 0), lx = hs(x, 79, z) < 0.5 ? 1 : -1;
        let cx = x;
        for (let k = 1; k <= th; k++) { if (k === th - 1) cx += lx; b[I(cx, h + k, z)] = 5; }
        const ty = h + th;
        const leaf = (xx, yy, zz) => { if (b[I(xx, yy, zz)] === 0) b[I(xx, yy, zz)] = 6; };
        leaf(cx, ty + 1, z);
        const arms = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        for (let q = 0; q < 4; q++) {
          const ax = arms[q][0], az = arms[q][1];
          leaf(cx + ax, ty + 1, z + az); leaf(cx + ax * 2, ty + 1, z + az * 2); leaf(cx + ax * 3, ty, z + az * 3);
          leaf(cx + ax + az, ty, z + az - ax);
        }
      } else if (t0 === 4 && h > SEA + 1 && hs(x, 76, z) < 0.016) {
        if (near(got, x, z, 9)) continue;
        got.push([x, z]);
        const ch = 2 + (hs(x, 75, z) < 0.4 ? 1 : 0);
        for (let k = 1; k <= ch; k++) b[I(x, h + k, z)] = 37;
      }
    }
  } else if (map === 2) {
    // karlı çam ağaçları (konik), tepelerinde kar
    const got = [];
    for (let z = 3; z < D - 3; z++) for (let x = 3; x < W - 3; x++) {
      const h = hgt[z * W + x];
      if (b[I(x, h, z)] !== 34 || h > SEA + 11 || b[I(x, h + 1, z)] !== 0) continue;
      if (hs(x, 77, z) > 0.05 || near(got, x, z, 12)) continue;
      got.push([x, z]);
      const th = 5 + (hs(x, 78, z) > 0.5 ? 1 : 0), top = h + th;
      for (let k = 1; k <= th; k++) b[I(x, h + k, z)] = 5;
      const lay = [[top + 1, 0], [top, 1], [top - 1, 2], [top - 2, 1], [top - 3, 2], [top - 4, 1]];
      for (let q = 0; q < lay.length; q++) {
        const yy = lay[q][0], R = lay[q][1];
        if (yy <= h + 1) continue;
        for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) {
          if (R === 2 && (dx < 0 ? -dx : dx) + (dz < 0 ? -dz : dz) > 2) continue;
          if (R === 1 && yy === top && dx !== 0 && dz !== 0) continue;
          if (b[I(x + dx, yy, z + dz)] === 0) b[I(x + dx, yy, z + dz)] = 6;
        }
      }
      if (b[I(x, top + 2, z)] === 0) b[I(x, top + 2, z)] = 34;
    }
  } else {
    // ağaçlar (aralarında en az 4 blok)
    const trees = [];
    const dens = map === 3 ? 0.06 : map === 4 ? 0.07 : 0.045;
    for (let z = 3; z < D - 3; z++) for (let x = 3; x < W - 3; x++) {
      const h = hgt[z * W + x];
      if (b[I(x, h, z)] !== 1 || h > H - 11) continue;
      if (hs(x, 77, z) > dens) continue;
      let nearT = false;
      for (const t of trees) if ((t[0] - x) * (t[0] - x) + (t[1] - z) * (t[1] - z) < 17) { nearT = true; break; }
      if (nearT) continue;
      trees.push([x, z]);
      const th = 4 + (hs(x, 78, z) > 0.5 ? 1 : 0);
      for (let k = 1; k <= th; k++) b[I(x, h + k, z)] = 5;
      const top = h + th;
      for (let dy = -2; dy <= 1; dy++) {
        const R = dy >= 0 ? 1 : 2;
        for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) {
          if (R === 2 && (dx === -2 || dx === 2) && (dz === -2 || dz === 2) && hs(x + dx, top + dy, z + dz) < 0.6) continue;
          if (dy === 1 && dx !== 0 && dz !== 0) continue;
          const xx = x + dx, yy = top + dy, zz = z + dz;
          if (xx < 0 || zz < 0 || xx >= W || zz >= D || yy >= H) continue;
          if (b[I(xx, yy, zz)] === 0) b[I(xx, yy, zz)] = 6;
        }
      }
    }
  }
  // takımadalar: adaların arasındaki derin suda batık gemi (iki sandık, altın)
  if (map === 4) {
    let wr = null;
    for (let k = 0; k < 500 && !wr; k++) {
      const x = 8 + Math.floor(hs(k, 630, 2) * (W - 16)), z = 8 + Math.floor(hs(k, 631, 2) * (D - 16));
      let ok = true;
      for (let dz = -3; dz <= 3 && ok; dz++) for (let dx = -6; dx <= 6 && ok; dx++) if (hgt[(z + dz) * W + x + dx] > SEA - 4) ok = false;
      if (ok) wr = [x, z];
    }
    if (wr) {
      const sx = wr[0], sz = wr[1];
      let y0 = 0;
      for (let dz = -2; dz <= 2; dz++) for (let dx = -5; dx <= 5; dx++) { const hh = hgt[(sz + dz) * W + sx + dx]; if (hh > y0) y0 = hh; }
      y0 += 1;
      for (let dx = -5; dx <= 5; dx++) {
        const w = dx < -3 || dx > 3 ? 1 : 2;
        for (let dz = -w; dz <= w; dz++) {
          b[I(sx + dx, y0, sz + dz)] = 16;
          if (dz === -w || dz === w || dx === -5 || dx === 5) {
            b[I(sx + dx, y0 + 1, sz + dz)] = 16;
            if ((dx + dz + 9) % 3 !== 0) b[I(sx + dx, y0 + 2, sz + dz)] = 16;
          }
        }
      }
      for (let k = 1; k <= 6; k++) b[I(sx - 1, y0 + k, sz)] = 5;
      b[I(sx + 2, y0 + 1, sz)] = 14; b[I(sx - 3, y0 + 1, sz)] = 14;
      b[I(sx + 3, y0 + 1, sz + 1)] = 7; b[I(sx + 1, y0 + 1, sz - 1)] = 7;
    }
  }
  // sandıklar: yüzeyde 6, mağaralarda 10 (birbirinden uzak)
  const place = (cand, n, gap) => {
    cand.sort((p, q) => q[0] - p[0]);
    const got = [];
    for (const c of cand) {
      if (got.length >= n) break;
      let nr = false;
      for (const k of got) if ((k[0] - c[1]) * (k[0] - c[1]) + (k[1] - c[2]) * (k[1] - c[2]) < gap) { nr = true; break; }
      if (nr) continue;
      got.push([c[1], c[2]]);
      b[I(c[1], c[3], c[2])] = 14;
    }
  };
  const surf = (t) => (map === 0 ? t === 1 : map === 2 ? t === 34 : map === 3 ? t === 1 || t === 40 : t === 1 || t === 4);
  const c1 = [], c2 = [];
  for (let z = 4; z < D - 4; z++) for (let x = 4; x < W - 4; x++) {
    const h = hgt[z * W + x];
    if (surf(b[I(x, h, z)]) && b[I(x, h + 1, z)] === 0) c1.push([hs(x, 99, z), x, z, h + 1]);
    for (let y = 2; y < h - 6; y++) if (b[I(x, y, z)] === 0 && b[I(x, y - 1, z)] === 3 && b[I(x, y + 1, z)] === 0) { c2.push([hs(x, 98 + y, z), x, z, y]); break; }
  }
  place(c1, 6, 100);
  place(c2, 10, 64);
  // çiçekler ve otlar
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
    const h = hgt[z * W + x];
    if (b[I(x, h, z)] !== 1 || b[I(x, h + 1, z)] !== 0) continue;
    const r = hs(x, 88, z);
    if (r < 0.04) b[I(x, h + 1, z)] = 11;
    else if (r < 0.075) b[I(x, h + 1, z)] = 12;
    else if (r < 0.2) b[I(x, h + 1, z)] = 13;
  }
  return { W, D, H, SEA, b, hgt, map };
}
// ==/GEN==

const W = BA_W, D = BA_D, H = BA_H, SEA = BA_SEA, TAU = Math.PI * 2;
const CH = 8, NCX = W / CH, NCZ = D / CH;
const hitChunk = h => h ? Math.floor(h.z / CH) * NCX + Math.floor(h.x / CH) : -1;
const REACH = 6.3;
const AIM_TRANSMISSION = .53; // Nişandaki bloktan suyun arkasında kalacak en az renk payı.
const fuseBright = progress => Math.sin(progress * progress * 60) > 0;
const HARD = { 1: 0.5, 2: 0.45, 3: 0.9, 4: 0.4, 5: 0.75, 6: 0.15, 7: 1.15, 8: 1.5, 11: 0.05, 12: 0.05, 13: 0.05, 14: 0.6, 15: 1.0, 16: 0.7, 17: 0.9, 18: 1.05, 19: 1.3, 34: 0.3, 35: 0.5, 36: 0.75, 37: 0.35, 39: 2.4, 40: 1.05 };
const NAME = { 1: 'Çimen', 2: 'Toprak', 3: 'Taş', 4: 'Kum', 5: 'Kütük', 6: 'Yaprak', 7: 'Altın', 8: 'Elmas', 17: 'Kömür', 18: 'Demir', 19: 'Zümrüt', 33: 'Dinamit', 14: 'Sandık', 15: 'Tuğla', 16: 'Tahta', 34: 'Kar', 35: 'Buz', 36: 'Kumtaşı', 37: 'Kaktüs', 38: 'Magma 🔥', 39: 'Obsidyen', 40: 'Bazalt' };
const PTS = { 17: 1, 18: 2, 7: 4, 19: 7, 8: 12, 14: 5 };
const GOT_TYPES = [8, 19, 7, 18, 17, 14]; // Sunucudaki kişisel maden sayaçlarının sırası.
const BLAST_WINDOW_MS = 450;
const ORE_LBL = { 17: ['⚫', 'Kömür'], 18: ['🟠', 'Demir'], 7: ['🪙', 'Altın'], 19: ['🟢', 'Zümrüt'], 8: ['💎', 'Elmas'], 14: ['🎁', 'Sandık'] };
const ORE_RGB = { 17: '#d3dbe4', 18: '#e2a074', 7: '#ffd23f', 19: '#3fe07a', 8: '#7df9ff', 14: '#ffb347' };
const isSolid = (t) => (t >= 1 && t <= 9) || (t >= 14 && t <= 19) || t >= 20;
const isPlant = (t) => t >= 11 && t <= 13;
const isCube = (t) => isSolid(t);                       // tam küp (yaprak dahil)
const hides = (t) => isSolid(t) && t !== 6;             // arkasındaki yüzü tamamen kapatır
const mat = (t) => (t === 3 || t === 7 || t === 8 || t === 9 || t === 15 || t === 17 || t === 18 || t === 19 || t === 35 || t === 36 || t === 38 || t === 39 || t === 40 ? 'stone' : t === 5 || t === 14 || t === 16 ? 'wood' : t === 6 || t === 37 || isPlant(t) ? 'leaf' : t === 34 ? 'snow' : t===4 ? 'sand' : t >= 20 ? 'block' : 'dirt');
// Yumuşak yüzey erken dağılır, ahşap kırılmaya yakın yarılır.
function crackStage(t,progress) {
  const m=mat(t);
  const bend=progress*(1-progress);
  const wear=m==='wood' ? progress-.6*bend : m==='stone' ? progress : progress+.6*bend;
  return Math.min(9,Math.floor(wear*10));
}
const digMaterial = t => PTS[t] && t!==14 ? 'ore' : mat(t);
const I = (x, y, z) => (y * D + z) * W + x;

// Yalnız puan veren blokları bir kez dizine al. Kazılınca veya dinamit
// patlayınca bu dizin de aynı düzenleme akışı üzerinden güncellenir.
function oreIndex(blocks) {
  const sites=new Set();
  for (let i=0;i<blocks.length;i++) if (PTS[blocks[i]]) sites.add(i);
  return sites;
}

const SIGNAL_RADIUS=15;
// Aynı hücre içinde gözün yer değiştirmesi iki bloktan azdır.
const CELL_MARGIN=2, SIGNAL_WATCH=SIGNAL_RADIUS+CELL_MARGIN;
function inSignalRange(i,p) {
  const dx=i%W+.5-p.x, dz=Math.floor(i/W)%D+.5-p.z;
  const dy=Math.floor(i/(W*D))+.5-(p.y+1.5);
  return dx*dx+dy*dy+dz*dz<=SIGNAL_RADIUS*SIGNAL_RADIUS;
}

function findSignal(blocks,sites,p,previous,surface=true,edge) {
  // Benzer uzaklıkta daha değerli madeni yeğle. Hedefin titrememesi
  // için önceki bloğa küçük bir avantaj ver.
  const eye=p.y+1.5;
  let best=null, cost=Infinity;
  for (const i of sites) {
    const type=blocks[i];
    if (!PTS[type]) continue;
    const dx=i%W+.5-p.x, dz=Math.floor(i/W)%D+.5-p.z;
    if (Math.abs(dx)>SIGNAL_WATCH || Math.abs(dz)>SIGNAL_WATCH) continue;
    const dy=Math.floor(i/(W*D))+.5-eye;
    const d2=dx*dx+dy*dy+dz*dz;
    if (d2>SIGNAL_RADIUS*SIGNAL_RADIUS) {
      // Maden yoksa yalnızca bu hücreden menzile girebilecek adayları izle.
      if (edge && (!best || best.type===14) && d2<=SIGNAL_WATCH*SIGNAL_WATCH) edge.push(i);
      continue;
    }
    const distance=Math.sqrt(d2);
    // Sandık ancak 15 blok içinde hiç maden kalmadığında gösterilir.
    let score=distance + (type===14 ? 40 : -Math.log2(PTS[type])*.56) - (previous===i ? .8 : 0);
    // Yüzeyden dikey kazıda magma geçilmez. Alternatif yoksa sinyali koru.
    if (score<cost && surface && type!==14) {
      for (let j=i+W*D;j<blocks.length;j+=W*D) {
        if (blocks[j]===38) { score+=20; break; }
      }
    }
    if (score<cost) {
      best={i,type,dx,dy,dz,distance,aligned:Math.floor(p.x)===i%W && Math.floor(p.z)===Math.floor(i/W)%D};
      cost=score;
    }
  }
  return best;
}

function compassTarget(game,previous,edge) {
  const {me,map,hgt,wb,sites}=game;
  const column=Math.floor(me.z)*W+Math.floor(me.x);
  return findSignal(wb,sites,me,previous,map===3 && me.y>=hgt[column]+1,edge);
}

function bearing(dx,dz,yaw) {
  // Sağ vektörü (-cos(yaw), sin(yaw)). Ok yukarı baktığında ileri yürü.
  return Math.atan2(-dx*Math.cos(yaw)+dz*Math.sin(yaw),
                    dx*Math.sin(yaw)+dz*Math.cos(yaw));
}

/* ============================ stil ============================ */
const STYLE = `
#ky.ba{background:#8fd0ff;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none}
#ky.ba canvas.ba-cv{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
#ky.ba .hud{z-index:6;pointer-events:none}
#ky.ba .hud .ib,#ky.ba .hud .ex{pointer-events:auto}
#ky.ba .hud .tm.ba-last30{background:#ffd23f;color:#201830;text-shadow:none;box-shadow:0 0 0 2px #201830}
#ky.ba .panel{z-index:9}
#ky.ba .ba-x{position:absolute;left:50%;top:50%;width:22px;height:22px;margin:-11px 0 0 -11px;pointer-events:none;z-index:3;opacity:.9}
#ky.ba .ba-x:before,#ky.ba .ba-x:after{content:"";position:absolute;background:#fff;box-shadow:0 0 0 1.5px #061528d9;border-radius:2px}
#ky.ba .ba-x:before{left:10px;top:2px;width:2px;height:18px}
#ky.ba .ba-x:after{top:10px;left:2px;height:2px;width:18px}
#ky.ba .ba-x.on:before,#ky.ba .ba-x.on:after{background:#ffd23f}
#ky.ba .ba-tgt{position:absolute;left:50%;top:calc(50% + 18px);transform:translateX(-50%);font-weight:800;font-size:12px;color:#fff;background:rgba(12,10,26,.5);border-radius:99px;padding:2px 9px;pointer-events:none;z-index:3;white-space:nowrap}
#ky.ba .ba-tgt:empty{display:none}
#ky.ba .ba-bar{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 10px);display:flex;gap:5px;z-index:5;padding:5px;border-radius:16px;background:rgba(12,10,26,.45)}
#ky.ba .ba-slot{position:relative;color:white;font:inherit;width:46px;height:46px;border-radius:11px;border:3px solid rgba(255,255,255,.35);background:rgba(255,255,255,.12);padding:5px;cursor:pointer;-webkit-tap-highlight-color:transparent}
#ky.ba .ba-slot .ic{display:block;width:100%;height:100%;border-radius:4px;image-rendering:pixelated;background-size:800% 800%;box-shadow:inset 0 -3px 0 rgba(0,0,0,.25)}
#ky.ba .ba-slot b{position:absolute;right:2px;bottom:0;font-size:12px;font-weight:900;color:#fff;text-shadow:0 1px 0 #000,0 0 3px #000}
#ky.ba .ba-slot.on{border-color:#ffd23f;background:rgba(255,210,63,.3);transform:translateY(-3px)}
#ky.ba .ba-slot.no{opacity:.38}
#ky.ba .ba-btns{position:absolute;right:calc(env(safe-area-inset-right,0px) + 14px);bottom:calc(env(safe-area-inset-bottom,0px) + 78px);display:grid;grid-template-columns:auto auto;gap:10px;z-index:5;align-items:end}
#ky.ba .ba-b{width:64px;height:64px;border-radius:99px;border:4px solid rgba(255,255,255,.75);background:rgba(12,10,26,.42);color:#fff;font-size:28px;line-height:1;display:grid;place-items:center;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:none;box-shadow:0 4px 0 rgba(0,0,0,.25)}
#ky.ba .ba-b.big{width:78px;height:78px;font-size:34px}
#ky.ba .ba-b.on{background:rgba(255,210,63,.75);border-color:#fff;transform:scale(.94)}
#ky.ba .ba-b small{display:block;font-size:10px;font-weight:800;margin-top:-6px}
#ky.ba .ba-view{position:absolute;right:calc(env(safe-area-inset-right,0px) + 12px);top:calc(env(safe-area-inset-top,0px) + 62px);z-index:5;width:44px;height:44px;border-radius:99px;border:3px solid rgba(255,255,255,.7);background:rgba(12,10,26,.42);color:#fff;font-size:20px;cursor:pointer}
#ky.ba .ba-joy{position:absolute;left:0;top:0;width:124px;height:124px;margin:-62px 0 0 -62px;border-radius:99px;background:rgba(255,255,255,.14);border:3px solid rgba(255,255,255,.55);pointer-events:none;display:none;z-index:4}
#ky.ba .ba-joy i{position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:99px;background:rgba(255,255,255,.72);border:3px solid rgba(12,10,26,.55)}
#ky.ba .ba-joyhint{position:absolute;left:calc(env(safe-area-inset-left,0px) + 26px);bottom:calc(env(safe-area-inset-bottom,0px) + 90px);width:96px;height:96px;border-radius:99px;border:3px dashed rgba(255,255,255,.5);display:grid;place-items:center;color:#fff;font-size:12px;font-weight:800;text-align:center;pointer-events:none;z-index:3;text-shadow:0 1px 2px #000}
#ky.ba .ba-lb{position:absolute;left:calc(env(safe-area-inset-left,0px) + 10px);top:calc(env(safe-area-inset-top,0px) + 62px);display:grid;gap:3px;z-index:4;pointer-events:none}
#ky.ba .ba-lb div{display:flex;align-items:center;gap:6px;font-weight:800;font-size:12px;color:#fff;background:rgba(12,10,26,.5);border-radius:99px;padding:2px 9px 2px 4px;width:max-content}
#ky.ba .ba-lb div i{width:12px;height:12px;border-radius:99px;border:2px solid #fff}
#ky.ba .ba-lb div.me{background:rgba(255,210,63,.88);color:#1c1633}
#ky.ba .ba-tags{position:absolute;inset:0;pointer-events:none;z-index:2}
#ky.ba .ba-tag{position:absolute;left:0;top:0;font-weight:800;font-size:12px;color:#fff;background:rgba(12,10,26,.55);border-radius:99px;padding:2px 8px;white-space:nowrap;will-change:transform;display:flex;gap:5px;align-items:center}
#ky.ba .ba-tag i{width:9px;height:9px;border-radius:99px}
#ky.ba .ba-feed{position:absolute;left:calc(env(safe-area-inset-left,0px) + 10px);bottom:calc(env(safe-area-inset-bottom,0px) + 190px);display:grid;grid-template-columns:minmax(0,1fr);gap:4px;pointer-events:none;z-index:3;max-width:62%}
#ky.ba .ba-feed div{display:flex;gap:4px;min-width:0;white-space:nowrap;font-weight:700;font-size:12.5px;background:rgba(12,10,26,.6);color:#fff;border-radius:10px;padding:3px 9px;width:max-content;max-width:100%;animation:baf 4.5s ease-out forwards}
#ky.ba .ba-feed div b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@keyframes baf{0%{opacity:0;transform:translateX(-12px)}6%{opacity:1;transform:none}80%{opacity:1}100%{opacity:0}}
#ky.ba .ba-pop{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);font-weight:900;font-size:34px;color:#ffd23f;text-shadow:0 3px 0 #1c1633,0 0 18px rgba(255,210,63,.7);pointer-events:none;z-index:6;animation:bap 1.4s ease-out forwards;white-space:nowrap}
#ky.ba .ba-got{position:absolute;left:calc(env(safe-area-inset-left,0px) + 10px);bottom:calc(env(safe-area-inset-bottom,0px) + 180px);font:900 12.5px system-ui,sans-serif;color:#fff;background:rgba(12,10,26,.55);border-radius:10px;padding:4px 8px;pointer-events:none;z-index:4;white-space:nowrap}
#ky.ba .ba-got:empty{display:none}
#ky.ba .ba-pop.emer{color:#5dffa0;text-shadow:0 3px 0 #0e3320,0 0 18px rgba(93,255,160,.8)}
#ky.ba .ba-pop.sm{font-size:22px;top:44%}
#ky.ba .ba-flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:3}
#ky.ba .ba-b[data-b="tnt"]{position:relative}
#ky.ba .ba-b[data-b="tnt"] u{position:absolute;right:-4px;top:-6px;min-width:20px;height:20px;border-radius:99px;background:#ffd23f;color:#1c1633;font:900 12px system-ui,sans-serif;display:grid;place-items:center;text-decoration:none;border:2px solid #1c1633}
#ky.ba .ba-b[data-b="tnt"].no{opacity:.45}
#ky.ba .ba-tool{position:absolute;left:calc(env(safe-area-inset-left,0px) + 10px);bottom:calc(env(safe-area-inset-bottom,0px) + 150px);font:900 12px system-ui,sans-serif;color:#fff;background:rgba(12,10,26,.55);border-radius:10px;padding:4px 8px;pointer-events:none;z-index:4}
#ky.ba .ba-pop.gem{color:#7df9ff;text-shadow:0 3px 0 #10224a,0 0 18px rgba(125,249,255,.8)}
#ky.ba .ba-pop.batch{font-size:clamp(13px,4.1vw,19px);line-height:1.25;font-variant-numeric:tabular-nums;background:#071d31ed;border:1px solid #ffffff55;border-radius:12px;padding:4px 9px;text-shadow:0 1px 2px #061629;animation-name:baScore}
@keyframes baScore{0%{opacity:0;transform:translate(-50%,-50%) scale(.85)}15%,75%{opacity:1;transform:translate(-50%,-50%)}100%{opacity:0}}
@media(orientation:portrait) and (max-height:700px){
 #ky.ba .ba-pop,#ky.ba .ba-pop.sm{top:calc(50% - 33px);font-size:18px;animation-name:baScore}
 #ky.ba .ba-pop.batch{font-size:13px;padding:2px 6px}
}
@media(orientation:landscape) and (max-height:400px){
 #ky.ba .ba-pop,#ky.ba .ba-pop.sm{top:max(124px,50% - 35px);font-size:18px;animation-name:baScore}
 #ky.ba .ba-pop.batch{font-size:14px;padding:2px 6px}
}
@media(orientation:portrait) and (max-height:540px),(orientation:landscape) and (max-height:300px){
 #ky.ba .ba-pop,#ky.ba .ba-pop.sm{top:calc(50% - 21px);font-size:15px;line-height:1.1}
 #ky.ba .ba-pop.batch{font-size:13px;padding:0 6px}
}
@keyframes bap{0%{opacity:0;transform:translate(-50%,-30%) scale(.5)}15%{opacity:1;transform:translate(-50%,-50%) scale(1.15)}70%{opacity:1;transform:translate(-50%,-70%) scale(1)}100%{opacity:0;transform:translate(-50%,-95%) scale(.95)}}
#ky.ba .ba-hint{position:absolute;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 112px);font-weight:800;font-size:13px;color:#fff;background:rgba(12,10,26,.6);border-radius:99px;padding:5px 14px;pointer-events:none;z-index:4;text-align:center;max-width:90%;transition:opacity .6s}
#ky.ba .ba-hint:empty{display:none}
#ky.ba{--ink:#0b2033;--mint:#8afad3;--glass:rgba(8,28,46,.91);--pad:clamp(14px,3vw,36px);--t:calc(env(safe-area-inset-top,0px) + 13px);--l:calc(env(safe-area-inset-left,0px) + var(--pad));--r:calc(env(safe-area-inset-right,0px) + var(--pad));--bt:calc(env(safe-area-inset-bottom,0px) + 16px)}
#ky.ba:not(.play)>:not(canvas,.panel,.ba-fail),#ky.ba.menu>.ba-tags{visibility:hidden}
#ky.ba .panel.on{pointer-events:auto}
#ky.ba .panel.on.island{display:flex;align-items:stretch;justify-content:stretch;background:none;padding:0;color:#fff;text-align:left}
#ky.ba .landing{position:absolute;inset:0;display:flex;flex-direction:column;align-items:flex-start;padding:var(--t) var(--r) var(--bt) var(--l);isolation:isolate;overflow:hidden;background:radial-gradient(ellipse at 70% 42%,#fffece 0%,transparent 33%),linear-gradient(#08509c,#33befb 38%,#c2feee 70%,#106cb1)}
#ky.ba .dock,#ky.ba .nav,#ky.ba .sheet-head,#ky.ba .chooser,#ky.ba .setting,#ky.ba .mode{display:flex;align-items:center;gap:10px}
#ky.ba .nav{width:100%;gap:8px;z-index:1}
#ky.ba .nav .count{margin-right:auto;display:flex;align-items:center;gap:7px;font-size:14px;font-weight:800;text-shadow:0 2px 5px #143455;background:#081e38a8;padding:9px 13px;border-radius:22px}
#ky.ba .island button,#ky.ba .ba-gear{font-family:inherit;font-weight:800;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;color:white;border-radius:14px;border:1.5px solid #ffffff52;background:var(--glass);box-shadow:0 3px 0 #04192abb;min-height:44px;padding:0 14px;font-size:15px;line-height:1.12}
#ky.ba .island button:active{transform:translateY(2px);box-shadow:none}
#ky.ba .island button:focus-visible{outline:3px solid #ffda74;outline-offset:3px}
#ky.ba .island button:disabled{cursor:default}
#ky.ba .island .icon,#ky.ba .ba-gear{width:44px;padding:0;flex-shrink:0}
#ky.ba svg.ba-icon{display:block;width:21px;height:21px;flex-shrink:0}
#ky.ba .dock{width:100%;max-width:850px;align-self:center;gap:12px}
#ky.ba .dock button{height:68px}
#ky.ba .dock .chooser{justify-content:flex-start;flex:1.65;padding:6px 12px 6px 6px;min-width:0}
#ky.ba .chooser img{height:100%;width:32%;object-fit:cover;border-radius:9px}
#ky.ba .dock span{text-align:left;white-space:nowrap;font-size:clamp(15px,2.2vw,20px);letter-spacing:-.03em;line-height:1.2}
#ky.ba .dock small{display:block;font-size:10px;color:var(--mint);letter-spacing:.13em;margin-bottom:3px}
#ky.ba .dock .duration{flex:1;justify-content:flex-start}
#ky.ba .dock .arrow{margin-left:auto}
#ky.ba .island .gold{background:linear-gradient(#ffdf71,#ffb431);border:2px solid #fff0af;box-shadow:0 4px #b05b14,0 7px 0 #241c2180,inset 0 2px #ffe891;color:#102337;letter-spacing:-.02em;font-size:clamp(18px,3vw,26px);font-weight:1000;flex:1.45;justify-content:center;text-transform:uppercase}
#ky.ba .dock progress{width:min(26vw,150px)}
#ky.ba .island .gold svg{width:1.1em;height:1.1em}
#ky.ba .ba-status{z-index:1;font-size:13px;font-weight:750;align-self:center;padding:5px 12px;background:#0b2239cd;border-radius:10px;margin:0 0 10px;max-width:96%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
#ky.ba .ba-status:empty{display:none}
#ky.ba .veil{position:absolute;inset:0;display:grid;place-items:center;background:#031526a6;padding:var(--t) var(--r) var(--bt) var(--l);grid-template-rows:minmax(0,1fr);grid-template-columns:minmax(0,1fr)}
#ky.ba .sheet{width:min(620px,100%);max-height:100%;display:flex;flex-direction:column;background:#102b40;border-radius:22px;box-shadow:0 6px 0 #061421,0 20px 60px #00111d66;border:1.5px solid #ffffff45;overflow:hidden}
#ky.ba .sheet-head{justify-content:space-between;padding:12px 18px;background:#183b52;font-size:21px;font-weight:900}
#ky.ba .ba-round-status{color:var(--mint);font-size:13px;font-weight:700;line-height:1.2;text-align:center;overflow-wrap:anywhere}
#ky.ba .ba-scroll{min-height:0;overflow:auto;touch-action:pan-y;overscroll-behavior:contain;padding:16px 18px 22px;scrollbar-width:thin}
#ky.ba .maps{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
#ky.ba .maps button{flex-direction:column;justify-content:flex-start;padding:5px 5px 10px;font-size:15px}
#ky.ba .maps button>img,#ky.ba .ba-cycle{width:100%;aspect-ratio:1.8;object-fit:cover;border-radius:10px}
#ky.ba .ba-cycle{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));grid-template-rows:100%;gap:2px;position:relative;overflow:hidden;background:#ffffff99}
#ky.ba .ba-cycle img{width:100%;height:100%;object-fit:cover}
#ky.ba .ba-cycle .ba-icon{position:absolute;inset:0;margin:auto;width:36px;height:36px;padding:6px;background:#072239eb;color:#fff;border:1px solid #ffffffbd;border-radius:50%}
#ky.ba .island button[aria-pressed=true]{background:#145858;border-color:var(--mint);color:var(--mint);box-shadow:0 0 0 1.5px var(--mint)}
#ky.ba .mode{flex-wrap:wrap}
#ky.ba .mode button{flex:auto;padding:0 11px;font-size:14px}
#ky.ba .setting{justify-content:space-between;flex-wrap:wrap;font-weight:700;font-size:15px;padding:7px 0;border-bottom:1px solid #ffffff1f}
#ky.ba .setting input{accent-color:var(--mint);height:40px;width:46%;touch-action:pan-y}
#ky.ba .setting output{color:var(--mint);margin-left:6px}
#ky.ba .sheet p{font-size:15px;font-weight:550;line-height:1.5;margin:10px 0;color:#dae8f0}
#ky.ba .sheet strong{color:var(--mint)}
#ky.ba .ba-loading{align-self:center;text-align:center;margin:auto;font-weight:900;padding:22px;background:var(--glass);border-radius:16px}
#ky.ba progress{display:block;width:180px;accent-color:var(--mint);height:12px;margin-top:8px}
#ky.ba .ba-gear{pointer-events:auto;width:39px;min-height:39px;border-radius:50%}
@media(max-width:650px){
 #ky.ba .dock{gap:8px}
 #ky.ba .dock .duration{padding:0 8px}
 #ky.ba .duration>svg:first-child{display:none}
 #ky.ba .maps{grid-template-columns:repeat(2,minmax(0,1fr))}
 #ky.ba .dock .chooser{padding-right:7px;gap:5px}
}
@media(max-width:549px) and (orientation:portrait){
 #ky.ba .dock{flex-wrap:wrap;gap:12px 8px}
 #ky.ba .dock .gold{flex-basis:100%;font-size:23px}
 #ky.ba .dock button{height:60px}
 #ky.ba .setting input{width:100%}
}
@media(max-height:360px){
 #ky.ba .dock button{height:53px}
 #ky.ba .sheet-head{padding:6px 14px}
 #ky.ba .ba-status{margin:0 0 4px}
}
#ky.ba .panel .card.ba-results{max-width:none;padding:0;overflow:hidden;color:#f4fbff;text-align:left;font-variant-numeric:tabular-nums;animation:none}
#ky.ba .ba-results header{background:linear-gradient(110deg,#1b4259,#153449);padding:16px;display:grid;gap:7px;flex:none}
#ky.ba .ba-results .tt{font-size:clamp(18px,4vw,23px);font-weight:900;line-height:1.15;overflow-wrap:anywhere}
#ky.ba .ba-summary{display:flex;align-items:center;justify-content:space-between;gap:6px;color:var(--mint);font-size:14px;font-weight:800}
#ky.ba .ba-summary b{font-size:18px;color:#ffdb72}
#ky.ba .ba-results .ba-scroll{padding:0}
#ky.ba .ba-results .pd{margin:10px}
#ky.ba .ba-results .mine-score{margin:0;padding:10px 14px;font-size:13px;line-height:1.5;color:#d0e6f5;background:#0c2336}
#ky.ba .ba-res{width:100%;table-layout:fixed;border-spacing:0;font-size:14px;text-align:center}
#ky.ba .ba-res th,#ky.ba .ba-res td{padding:8px 1px;border-bottom:1px solid #ffffff14}
#ky.ba .ba-res thead{position:sticky;top:0;z-index:1;background:#183b52;color:#c8dfeb;font-size:12px}
#ky.ba .ba-res th{width:8%}
#ky.ba .ba-res .n{width:auto;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:800}
#ky.ba .ba-res .me{background:#145858;color:#c9fff1}
#ky.ba .ba-res .t{width:15%;font-weight:900;color:#ffdb72}
#ky.ba .ba-res i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;box-shadow:0 0 0 1px #ffffff52}
#ky.ba .ba-res td small{display:none}
#ky.ba .ba-results footer{display:flex;align-items:center;justify-content:center;gap:8px;padding:12px 12px 16px;background:#183b52;flex:none}
#ky.ba .ba-results footer button{margin:0;flex:1;padding:0 4px;font-size:14px}
#ky.ba .ba-results footer .gold{flex:1.1;font-size:16px;gap:5px;text-transform:none}
#ky.ba .ba-results footer p{margin:0;text-align:center;overflow-wrap:anywhere}
@media(max-width:520px),(max-height:580px){
 #ky.ba .ba-results .pd{display:none}
 #ky.ba .ba-results header{padding:10px 14px;gap:4px}
 #ky.ba .ba-results footer{padding:8px 8px 12px}
}
@media(max-height:360px){
 #ky.ba .ba-results header{grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:10px}
 #ky.ba .ba-results .ba-summary{gap:12px}
 #ky.ba .ba-results .tt{font-size:17px}
 #ky.ba .ba-results .mine-score{padding:6px 10px;font-size:12px}
 #ky.ba .ba-res th,#ky.ba .ba-res td{padding:5px 1px}
}
@media(max-width:520px){
 #ky.ba .ba-res,#ky.ba .ba-res thead,#ky.ba .ba-res tbody{display:block}
 #ky.ba .ba-res tr{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));align-items:center;padding:6px 4px;gap:4px 0;border-bottom:1px solid #ffffff14}
 #ky.ba .ba-res th,#ky.ba .ba-res td,#ky.ba .ba-res .t{border:none;width:auto;padding:0}
 #ky.ba .ba-res .n{grid-area:1/2/2/6}
 #ky.ba .ba-res .t{grid-area:1/6/2/7}
 #ky.ba .ba-res th.ore{display:none}
 #ky.ba .ba-res td.ore{font-size:12px;color:#cde5f3}
 #ky.ba .ba-res td small{display:inline;font-size:11px;margin-right:2px}
}

@media (orientation:landscape) and (max-height:520px){
  #ky.ba .ba-btns{bottom:calc(env(safe-area-inset-bottom,0px) + 14px)}
  #ky.ba .ba-bar{bottom:calc(env(safe-area-inset-bottom,0px) + 6px)}
  #ky.ba .ba-slot{width:40px;height:40px}
  #ky.ba .ba-feed{bottom:calc(env(safe-area-inset-bottom,0px) + 128px)}
  #ky.ba .ba-joyhint{bottom:calc(env(safe-area-inset-bottom,0px) + 20px)}
  #ky.ba .ba-hint{top:calc(env(safe-area-inset-top,0px) + 94px)}
}
html.ba-active,html.ba-active body{overscroll-behavior:none;overflow:hidden!important}
#ky.ba{height:100%;height:100dvh;bottom:auto;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
#ky.ba .ba-cpu{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated}
#ky.ba .ba-cv{background:transparent!important}
#ky.ba button{touch-action:manipulation}
#ky.ba .ba-btns button,#ky.ba .ba-bar button,#ky.ba .ba-view{touch-action:none}
#ky.ba .panel .card{touch-action:pan-y}
#ky.ba .ba-net{position:absolute;top:28%;left:50%;transform:translateX(-50%);background:#672a23;color:white;padding:8px 14px;border-radius:12px;font-weight:800;z-index:22;pointer-events:none;visibility:visible!important}
#ky.ba .ba-net:empty{display:none}
#ky.ba .ba-fail{position:absolute;inset:0;z-index:30;place-content:center;background:#0d2036;color:white;text-align:center;padding:24px;font-weight:800}
#ky.ba .ba-fail:not([hidden]){display:grid}
#ky.ba .ba-fail button{color:#132134;background:#ffe091;padding:14px;margin-top:20px;border-radius:12px}
#ky.ba .ba-btns{gap:9px;align-items:center;justify-items:center}
#ky.ba .ba-b,#ky.ba .ba-view{background:linear-gradient(#223c53de,#081b30e3);border:2px solid #ffffffb8;box-shadow:0 3px 0 #0a1329a1,inset 0 2px #ffffff30}
#ky.ba .ba-b{height:var(--bs);width:var(--bs)}
#ky.ba .ba-b.big{width:calc(var(--bs)*1.14);height:calc(var(--bs)*1.14);border-color:#ffe594;background:linear-gradient(#ffd257,#f29b26);color:var(--ink)}
#ky.ba .ba-b.on{box-shadow:inset 0 0 0 3px white;transform:scale(.94)}
#ky.ba .ba-b svg{width:56%;height:56%}
#ky.ba .ba-b[data-b="tnt"]{color:#ff987a}
#ky.ba .ba-b[data-b="put"]{color:#82fddf}
#ky.ba .ba-view[hidden]{display:none}
#ky.ba .ba-view{display:grid;place-items:center}
#ky.ba{--bs:clamp(45px,calc(60px * var(--size)),74px)}
#ky.ba .ba-bar{background:#061629b8;max-width:96%;border:1px solid #ffffff52}
#ky.ba .ba-slot{width:clamp(44px,12vw,46px);height:clamp(44px,12vw,46px);transition:transform .12s,border-color .12s}
#ky.ba .ba-slot.no{opacity:.55}
#ky.ba .ba-slot.on{background:#ffe17855}
#ky.ba .ba-x{outline:0}
#ky.ba .ba-progress{position:absolute;inset:-11px;border-radius:50%;background:conic-gradient(#ffe163 var(--dig,0deg),transparent 0);mask:radial-gradient(transparent 55%,#000 57%);-webkit-mask:radial-gradient(transparent 55%,#000 57%)}
#ky.ba .ba-hint{max-width:min(calc(54vw - 28px - 2 * env(safe-area-inset-left,0px)),510px);width:max-content;font-size:13px;background:#081c31de}
#ky.ba .ba-tool:empty{display:none}
#ky.ba .ba-tool{bottom:calc(env(safe-area-inset-bottom,0px) + 214px)}
#ky.ba .ba-got{bottom:calc(env(safe-area-inset-bottom,0px) + 246px)}
#ky.ba .ba-feed{bottom:auto;top:calc(env(safe-area-inset-top,0px) + 186px)}
#ky.ba .ba-joyhint{background:#061b333b}
#ky.ba .ba-lb div{max-width:29vw;white-space:nowrap;overflow:hidden}
#ky.ba .ba-lb div.me:only-child{display:none}
#ky.ba .ba-lb div i{flex-shrink:0}
#ky.ba .ba-lb div span{overflow:hidden;text-overflow:ellipsis}
#ky.ba .ba-lb div b{flex-shrink:0}
#ky.ba .ba-joy{background:#051f37aa;border-width:2px}
#ky.ba .ba-joy i{background:#effef8;border-color:#91fdd4}
#ky.ba .ba-joy.run i{background:#ffd967}
#ky.ba .ba-hint,#ky.ba .ba-joyhint,#ky.ba .ba-tool{pointer-events:none}
#ky.ba .ba-gear{margin-left:auto}
@media(orientation:landscape) and (max-height:520px){
 #ky.ba{
   --bs:clamp(44px,calc(14dvh * var(--size)),62px);
   --buttons-x:calc(env(safe-area-inset-right,0px) + 14px);
   /* İki sütun, büyük kazma düğmesi (1,14 kat), 7px aralık ve 3px boşluk. */
   --buttons-space:calc(var(--buttons-x) + 2.14 * var(--bs) + 10px);
 }
 #ky.ba .ba-btns{gap:7px}
 #ky.ba .ba-slot{width:clamp(34px,7.4vw,44px);height:clamp(34px,7.4vw,44px)}
 #ky.ba .ba-joyhint{height:76px;width:76px}
 #ky.ba .ba-tool{bottom:calc(env(safe-area-inset-bottom,0px) + 109px)}
 #ky.ba .ba-got{bottom:calc(env(safe-area-inset-bottom,0px) + 136px)}
 #ky.ba .ba-feed{top:auto;bottom:calc(env(safe-area-inset-bottom,0px) + 164px);max-width:30vw}
 #ky.ba .ba-feed div:not(:last-child){display:none}
 #ky.ba .ba-hint{max-width:48vw;line-height:1.2;font-size:12px;padding:4px 8px;top:calc(env(safe-area-inset-top,0px) + 88px)}
 #ky.ba .ba-lb div:nth-child(n+3){display:none}
}
@media(max-width:660px) and (orientation:landscape){
 #ky.ba .ba-bar{gap:2px;padding:3px}
 #ky.ba{--buttons-x:calc(env(safe-area-inset-right,0px) + 7px)}
 #ky.ba .ba-btns{right:var(--buttons-x)}
 #ky.ba .ba-got{display:none}
}
@media(orientation:landscape) and (max-width:660px) and (max-height:520px){
 #ky.ba .ba-tgt{font-size:11px;padding:2px 3px;top:calc(50% + 14px)}
 #ky.ba .ba-feed{bottom:calc(env(safe-area-inset-bottom,0px) + 138px)}
 #ky.ba .ba-feed div{flex-direction:column;gap:0;font-size:clamp(11px,2.3vw,12.5px);line-height:1.2;padding:2px 5px;white-space:normal}
}
@media(orientation:landscape) and (min-width:431px) and (max-width:760px) and (max-height:520px){
 #ky.ba{
   --play-width:calc(100vw - env(safe-area-inset-left,0px) - env(safe-area-inset-right,0px));
   --bs:clamp(44px,14dvh * var(--size),min(var(--play-width) * .11,62px));
   --stick:clamp(50px,var(--play-width) - 350px,76px);
   --stick-x:calc(env(safe-area-inset-left,0px) + clamp(4px,var(--play-width) - 430px,26px));
   --label-space:calc(50vw - env(safe-area-inset-left,0px) - 89px);
 }
 /* Envanter, yürüme alanı ile eylem düğmeleri arasında ortalanır. */
 #ky.ba .ba-bar{left:calc(var(--stick-x) + var(--stick) + 3px);right:var(--buttons-space);margin-inline:auto;max-width:max-content;transform:none}
 #ky.ba .ba-joyhint{left:var(--stick-x);width:var(--stick);height:var(--stick);font-size:clamp(9px,var(--stick) * .16,12px);line-height:1.2}
 #ky.ba .ba-tool{font-size:clamp(10px,var(--label-space) / 13,12px);padding-inline:4px;white-space:nowrap}
 #ky.ba .ba-got{font-size:clamp(10px,var(--label-space) / 17,12.5px)}
}
@media(max-width:430px),(orientation:portrait) and (max-width:500px){
 #ky.ba .hud .r1{gap:4px}
 #ky.ba .hud .r1 .ib,#ky.ba .ba-gear{width:34px;height:34px;min-height:34px;flex-shrink:0}
 #ky.ba .hud .pos{flex-shrink:0;display:grid;place-items:center;padding:4px 5px}
 #ky.ba .hud .pos b{font-size:21px;line-height:1;font-variant-numeric:tabular-nums}
 #ky.ba .hud .pos small{display:none}
 #ky.ba .hud .tm{font-size:13px;padding:6px}
 #ky.ba .ba-lb{top:calc(env(safe-area-inset-top,0px) + 95px)}
 #ky.ba .ba-lb div:nth-child(n+3){display:none}
 #ky.ba .ba-hint{top:calc(env(safe-area-inset-top,0px) + 156px);max-width:90vw}
 #ky.ba .ba-btns{bottom:calc(env(safe-area-inset-bottom,0px) + 102px)}
 #ky.ba .ba-joyhint{bottom:calc(env(safe-area-inset-bottom,0px) + 102px);height:84px;width:84px}
 #ky.ba .ba-tool{bottom:calc(env(safe-area-inset-bottom,0px) + 196px);max-width:40vw}
 #ky.ba .ba-got{bottom:calc(env(safe-area-inset-bottom,0px) + 72px);left:50%;transform:translateX(-50%)}
 #ky.ba .ba-feed{top:calc(env(safe-area-inset-top,0px) + 216px);max-width:92vw}
 #ky.ba .ba-feed div:not(:last-child){display:none}
 #ky.ba .ba-feed div{overflow-wrap:anywhere;line-height:1.25}
}
@media(orientation:portrait) and (max-width:500px) and (max-height:660px){
 /* Düğmeleri hedef etiketinin sağında veya altında tut. */
 #ky.ba .ba-btns{
   right:calc(env(safe-area-inset-right,0px) + 7px);
   --bs:clamp(44px,51px * var(--size),max(23vw - 29px,(50dvh - 150px - env(safe-area-inset-bottom,0px)) / 2.14));
 }
 #ky.ba .ba-tgt{top:calc(50% + 14px);font-size:11px;padding:2px 3px}
 #ky.ba .ba-tool{max-width:calc(50vw - 64px);font-size:11px;line-height:1.2;padding:3px 5px;text-wrap:balance}
}
@media(orientation:portrait) and (max-height:540px){
 #ky.ba .ba-hint{top:calc(env(safe-area-inset-top,0px) + 149px);line-height:1.2;padding:3px 9px}
 #ky.ba .ba-feed{top:calc(env(safe-area-inset-top,0px) + 189px)}
 #ky.ba .ba-feed div{padding:2px 6px;font-size:12px}
}
@media(orientation:landscape) and (max-width:550px){
 #ky.ba .chooser img{width:23%}
 #ky.ba .dock .chooser{gap:4px}
 #ky.ba .dock .chooser span{font-size:13px}
 #ky.ba .dock .arrow svg{width:15px}
}
@media(orientation:landscape) and (max-height:300px){
 #ky.ba .ba-hint{font-size:11px;top:calc(env(safe-area-inset-top,0px) + 85px);padding:3px 6px}
 #ky.ba .ba-tool{max-width:35vw;bottom:calc(env(safe-area-inset-bottom,0px) + 101px)}
}
@media(orientation:landscape) and (max-height:320px){
 #ky.ba .ba-feed{left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 66px);max-width:min(46vw,100vw - 2 * var(--buttons-space) - 4px)}
 #ky.ba .ba-feed div{font-size:11px;line-height:1.2;padding:2px 4px;text-align:center;flex-direction:row;gap:4px;white-space:nowrap}
}
@media(orientation:landscape) and (max-width:660px) and (max-height:320px){
 #ky.ba .ba-feed{bottom:calc(env(safe-area-inset-bottom,0px) + 60px)}
}
@media(orientation:landscape) and (max-height:480px) {
 #ky.ba .maps{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
 #ky.ba .maps button>img,#ky.ba .ba-cycle{height:clamp(44px,16dvh,76px);aspect-ratio:auto}
 #ky.ba .maps button{gap:5px;font-size:14px;padding-bottom:7px}
 #ky.ba .sheet-head{padding:6px 14px}
 #ky.ba .ba-scroll{padding:10px 14px}
 #ky.ba .sheet p{font-size:14px}
}
@media(max-width:370px){
 #ky.ba .hud .r1{gap:2px}
 #ky.ba .hud .sp{display:none}
 #ky.ba .hud .pos b{font-size:18px}
 #ky.ba .hud .tm{padding:6px 3px}
 #ky.ba .chooser img{width:24%}
 #ky.ba .chooser span{font-size:13px}
 #ky.ba .dock .chooser{gap:4px}
 #ky.ba .dock .arrow svg{width:15px}
 #ky.ba .ba-joyhint{width:76px;height:76px;left:15px}
 #ky.ba{--bs:clamp(44px,calc(51px * var(--size)),60px)}
}
#ky.ba .ba-det{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 58px);transform:translateX(-50%);font-weight:900;pointer-events:none;z-index:4;white-space:nowrap;opacity:0;display:flex;align-items:center;gap:7px;min-height:30px;padding:3px 11px 3px 5px;background:#071d31ed;color:#fff;border:1px solid #ffffff55;line-height:1;font-size:12px;letter-spacing:0;font-variant-numeric:tabular-nums;transition:opacity .2s,border-color .2s}
#ky.ba .ba-det[hidden]{display:none}
#ky.ba .ba-det.on{opacity:1}
#ky.ba .ba-det.l3{box-shadow:0 0 11px #71ffe452;border-color:var(--ore)}
#ky.ba .ba-det b{color:var(--ore,#fff);font-weight:900}
#ky.ba .ba-det i{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--ore);color:#0a2038;font:900 15px/1 system-ui}
#ky.ba .ba-det.vertical i{font-size:18px}
#ky.ba .ba-det span{padding-left:7px;border-left:1px solid #ffffff70}
#ky.ba .ba-det.quiet{padding-left:11px;--ore:#e3edf9!important}
#ky.ba .ba-det.quiet i{display:none}
#ky.ba .ba-tgt.valuable{color:var(--ore,#ffe080);background:#061c30ed;box-shadow:0 0 0 1px currentColor}
#ky.ba .ba-lb .gap{font-size:11px;color:#fff;background:#081e30dd;padding:4px 8px;white-space:nowrap;border-radius:12px}
@media(max-height:520px){#ky.ba .ba-det{top:calc(env(safe-area-inset-top,0px) + 53px)}}
@media(min-width:431px){#ky.ba .ba-lb div{max-width:min(23vw,calc(50vw - 142px - env(safe-area-inset-left,0px)))}}
@media(orientation:landscape) and (min-width:431px) and (max-height:520px){
 #ky.ba .ba-lb div{line-height:1.2;max-width:min(23vw,26vw - 14px - env(safe-area-inset-left,0px),50vw - var(--compass-space,142px) - env(safe-area-inset-left,0px))}
}
@media(orientation:landscape) and (min-width:431px) and (max-width:550px) and (max-height:520px){
 #ky.ba .hud .pos{flex-shrink:0}
 #ky.ba .hud .pos small{display:none}
 #ky.ba .ba-det{font-size:11px;gap:4px;padding-right:7px}
 #ky.ba .ba-det span{padding-left:4px}
 #ky.ba .ba-lb div{--compass-space:124px;gap:3px;font-size:11px;padding:2px 4px}
 #ky.ba .ba-lb div i{width:9px;height:9px}
 #ky.ba .ba-lb .gap{padding:4px}
}
@media(max-width:430px),(orientation:portrait) and (max-width:500px){#ky.ba .ba-lb div{max-width:44vw}}
@media(max-width:375px){#ky.ba .ba-det{left:calc(50% - 16px);font-size:11px;gap:4px;padding-right:7px}#ky.ba .ba-det span{padding-left:4px}}
#ky.ba .landing.fort{background:radial-gradient(ellipse at 71% 48%,#fffba4,transparent 30%),linear-gradient(#291955,#913a82 33%,#ff734d 59%,#ffcb73)}
#ky.ba .ba-sky,#ky.ba .landing:after{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-3}
#ky.ba .landing:after{content:"";z-index:-2;background:linear-gradient(0deg,#06152df7,transparent 35%),linear-gradient(95deg,#0e205b9c,transparent 58%)}
#ky.ba .nav button[data-hub]{background:#0a203cbd}
#ky.ba .nav button[aria-pressed="true"]{color:#ffe191;border-color:#ffe191}
#ky.ba .ba-hub{align-self:center;width:min(100%,1120px);flex:1;min-height:0;display:grid;grid-template-columns:37% 1fr;grid-template-rows:1fr 1fr;position:relative}
#ky.ba .ba-logo{z-index:1;align-self:end;justify-self:center;transform:rotate(-4deg);text-align:center;color:#fffce9;font:1000 min(11.5vw,15dvh,132px)/.87 'Arial Black',system-ui,sans-serif;text-shadow:0 .055em #96b5c0,0 .11em #0c2140,.04em .14em #0c2140,0 .17em .13em #04162999;letter-spacing:-.066em;-webkit-text-stroke:.1em #0c2140;paint-order:stroke fill;margin:0 0 .27em}
#ky.ba .ba-logo span{display:block;color:#ffce47;font-size:.91em;text-shadow:0 .065em #df6a1b,0 .13em #0d203e,.04em .14em #0d203e,0 .18em .13em #07191e80}
#ky.ba .ba-stage{position:absolute;inset:-4% -3% -3% 32%}
#ky.ba .ba-stage canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab;filter:drop-shadow(0 10px 10px #161e4b44)}
#ky.ba .ba-stage canvas:active{cursor:grabbing}
#ky.ba .ba-picks{z-index:1;grid-column:1;grid-row:2;display:flex;flex-direction:column;gap:clamp(6px,1.5dvh,14px);width:min(100%,315px);align-self:start;justify-self:center}
#ky.ba .ba-picks button{background:linear-gradient(110deg,#1b3957f7,#0b1e38ee);min-height:clamp(44px,12dvh,72px);border:2px solid #a4d7fb69;font-size:clamp(15px,2.4vw,23px);padding:4px 12px;gap:10px;letter-spacing:-.025em;box-shadow:0 4px #0b1836;justify-content:start}
#ky.ba .ba-picks button[aria-pressed=true]{border-color:#a0ffee;background:linear-gradient(110deg,#137976,#0d3854);box-shadow:0 4px #0b1836,inset 0 0 10px #69feda80}
#ky.ba .ba-picks button[aria-pressed=true] .ba-icon:last-child{color:#82ffdd}
#ky.ba .ba-picks button .ba-icon:first-child{color:#8cffe5;width:1.4em;height:1.4em}
#ky.ba .ba-picks button+button .ba-icon:first-child{color:#ffca54}
#ky.ba .ba-picks button .ba-icon:last-child{margin-left:auto;width:16px}
#ky.ba .ba-caption{position:absolute;bottom:calc(100% + 8px);margin:0;max-width:95%;pointer-events:none;z-index:2;border-radius:12px;background:#07172bef;padding:10px 16px;text-align:center;font-size:clamp(13px,1.95vw,18px);font-weight:700;line-height:1.35}
#ky.ba .ba-caption:empty{display:none}
#ky.ba .dock{position:relative;justify-content:center}
#ky.ba .dock .ba-solo{flex:2;min-width:0;justify-content:space-between;background:#191e3bed}
#ky.ba .ba-solo .ba-icon{color:#7dfbe4}
#ky.ba .dock .ba-solo span{min-width:0;overflow:hidden;text-overflow:ellipsis}
#ky.ba .ba-claim{animation:baClaim .36s ease-out both}
#ky.ba .land2.ba-claim{animation-delay:.19s}
@keyframes baClaim{0%{filter:brightness(1.9);scale:.93}65%{scale:1.04}100%{filter:brightness(1);scale:1}}
#ky.ba .ba-battle{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:3vw;padding:var(--t) var(--r) var(--bt) var(--l);background:radial-gradient(ellipse at 65% 40%,#26638a,#133662 48%,#09152f);overflow:auto}
#ky.ba .ba-war-info{width:min(33vw,310px);text-align:center}
#ky.ba .ba-war-info button{margin:0 auto 2dvh}
#ky.ba .ba-war-info h2{font-size:clamp(21px,4.3vw,38px);line-height:1.1;font-weight:1000;letter-spacing:-.05em;margin:0 0 2dvh}
#ky.ba .ba-war-info small{color:#ffda71;font-size:11px;font-weight:850;letter-spacing:.11em}
#ky.ba .ba-front{display:grid;gap:7px;font-size:clamp(13px,2.3vw,20px);margin-bottom:10px}
#ky.ba .ba-front div{display:flex;gap:8px;align-items:center;border-radius:9px;background:#061932a8;color:#75ffeb;padding:5px 10px;border-left:4px solid}
#ky.ba .ba-front div+div{color:#ff947d}
#ky.ba .ba-front span small{display:block;font-size:10px;font-weight:900;color:inherit}
#ky.ba .ba-front span{flex:1;overflow:hidden;text-overflow:ellipsis;text-align:left;white-space:nowrap;font-weight:bold}
#ky.ba .ba-front>strong{color:#ffdc78}
#ky.ba .ba-war-info p{font-size:clamp(12px,1.9vw,17px);margin:6px 0;line-height:1.28;font-weight:700}
#ky.ba .ba-war-info .gold{height:48px;font-size:18px}
#ky.ba .ba-atlas{position:relative;width:min(55vw,100dvh - 36px,640px);aspect-ratio:1.08;filter:drop-shadow(0 6px #081e3e) drop-shadow(0 10px 26px #00153388);flex:none}
#ky.ba .ba-atlas button.ba-region{--tile:#537e80;--rim:#719e9c;position:absolute;transform:translate(-50%,-50%);width:18.9%;height:23.6%;min-height:0;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);background:var(--rim);padding:0;opacity:1;border:0;color:#eefcff;font-size:clamp(18px,4vmin,32px)}
#ky.ba .ba-region:before{content:'';position:absolute;inset:5% 4% 8%;background:linear-gradient(135deg,#ffffff22,transparent 50%,#11234540),var(--tile);clip-path:inherit;z-index:-1}
#ky.ba .ba-region b{color:#ffe05e;text-shadow:0 2px #9f511f}
#ky.ba .ba-atlas button.land1{--tile:#078e94;--rim:#49f8dd}
#ky.ba .ba-atlas button.land2{--tile:#c33549;--rim:#ff8455}
#ky.ba .ba-atlas button.ba-region:enabled{--tile:#197182;--rim:#fffdd3}
#ky.ba .ba-atlas button.ba-region:is(:hover,:focus-visible):enabled{--tile:#2465ad;--rim:#ffd259}
@media(max-height:480px) and (orientation:landscape){
 #ky.ba .ba-logo{font-size:min(11.5dvh,10vw)}
 #ky.ba .ba-hub{grid-template-rows:46% 54%}
 #ky.ba .ba-status{margin:4px 0 6px;font-size:11px;padding:3px 9px}
 #ky.ba .ba-stage{inset:-6% -4% -4% 32%}
 #ky.ba .ba-war-info button{margin:0 auto 6px}
 #ky.ba .ba-war-info h2{font-size:19px;margin:4px auto}
 #ky.ba .ba-war-info small{display:none}
 #ky.ba .ba-war-info p{font-size:12px}
}
@media(max-height:338px) and (orientation:landscape){
 #ky.ba .ba-hub{grid-template-rows:auto 1fr;padding-top:3px}
 #ky.ba .ba-logo{font-size:min(7vw,11dvh);align-self:center}
 #ky.ba .ba-logo span{display:inline;margin-left:.24em}
 #ky.ba .ba-picks button{padding:0 7px;gap:5px;font-size:14px}
 #ky.ba .ba-status{padding:2px 7px;margin:2px auto}
 #ky.ba .ba-picks{align-self:center}
 #ky.ba .ba-war-info p:first-of-type{display:none}
 #ky.ba .ba-war-info{width:37vw}
 #ky.ba .ba-front span small{display:inline;margin-right:4px}
 #ky.ba .ba-status{max-width:58%;align-self:flex-end}
}
@media(max-width:600px){
 #ky.ba .nav{gap:5px}
 #ky.ba .nav .count{padding:7px;font-size:12px;gap:4px;white-space:nowrap}
 #ky.ba .nav button[data-hub]{padding:0;width:44px}
 #ky.ba .nav button[data-hub] span{display:none}
}
@media(orientation:portrait){
 #ky.ba .landing{align-items:center;background:radial-gradient(ellipse at 62% 48%,#fffcc1,transparent 36%),linear-gradient(#104f9b,#32b5f3 38%,#bdfeef 72%,#106cb1)}
 #ky.ba .landing:after{background:linear-gradient(0deg,#04122c,transparent 53%)}
 #ky.ba .ba-hub{grid-template-rows:auto 1fr auto;grid-template-columns:100%;padding:1dvh 0 12px}
 #ky.ba .ba-stage{position:relative;grid-row:2;inset:auto;margin:-3dvh -4vw -1dvh}
 #ky.ba .ba-logo{font-size:min(17vw,10dvh);margin-bottom:.23em}
 #ky.ba .ba-picks{width:100%;flex-direction:row;grid-row:3;gap:8px}
 #ky.ba .ba-picks button{flex:1;padding:4px 3px;justify-content:center;gap:5px;font-size:clamp(13px,4.1vw,22px);min-height:clamp(48px,7dvh,70px)}
 #ky.ba .ba-picks button .ba-icon:last-child{display:none}
 #ky.ba .dock .ba-solo{flex-basis:100%;text-align:center}
 #ky.ba .ba-battle{flex-direction:column;gap:1dvh}
 #ky.ba .ba-war-info{width:min(92vw,480px)}
 #ky.ba .ba-war-info h2{font-size:24px;margin:0 auto 8px}
 #ky.ba .ba-war-info button[data-page]{position:absolute;top:var(--t);left:var(--l);padding:0 8px;font-size:13px}
 #ky.ba .ba-front{grid-template-columns:1fr 1fr;grid-template-rows:auto auto;margin-bottom:4px}
 #ky.ba .ba-front div{min-width:0;padding:6px;gap:4px}
 #ky.ba .ba-front span{font-size:clamp(11px,3.4vw,18px);white-space:normal;overflow-wrap:anywhere}
 #ky.ba .ba-front>strong{grid-column:span 2}
 #ky.ba .ba-atlas{width:min(94vw,100dvh - 208px,620px)}
}
@media(orientation:portrait) and (max-width:380px){
 #ky.ba .nav .count .ba-icon{width:16px}
 #ky.ba .ba-war-info small{font-size:9px}
 #ky.ba .ba-war-info h2{font-size:21px}
}
@media(max-height:650px) and (orientation:portrait){
 #ky.ba .ba-logo{font-size:min(12vw,7dvh);margin:0 auto}
 #ky.ba .ba-stage{margin:-.8dvh -4vw -1dvh}
 #ky.ba .ba-logo span{display:inline;margin-left:.23em}
 #ky.ba .ba-hub{padding-bottom:8px}
 #ky.ba .ba-status{margin:0 auto 6px;padding:3px 8px;font-size:11px}
}
#ky.ba .dock.wf-launch .gold{flex:1.45;white-space:nowrap;font-size:clamp(16px,2.6vw,22px);padding:0 6px}
#ky.ba .dock.wf-launch{display:grid;grid-template-columns:minmax(0,2fr) auto auto minmax(122px,1.45fr)}
#ky.ba .wf-launch [data-hub=train]{padding:0 8px}
#ky.ba .wf-launch .wf-kit{padding:0 12px;background:linear-gradient(120deg,#234764,#10283f);border-color:#83cfffad}
#ky.ba .wf-kit svg{width:30px;filter:drop-shadow(0 3px #081525)}
#ky.ba .wf-kit small{color:#96e6ff}
#ky.ba .wf-kits{display:grid;gap:12px;grid-template-columns:1fr 1fr}
#ky.ba .wf-kits button{display:grid;grid-template-columns:auto 1fr;gap:12px;min-width:0;text-align:left;white-space:normal;background:linear-gradient(145deg,#224b68,#091b32);padding:14px;border:2px solid #98cdff55}
#ky.ba .wf-kits button[aria-pressed=true]{border-color:var(--mint);background:linear-gradient(145deg,#167370,#09283c)}
#ky.ba .wf-weapon{display:grid;place-items:center;border:1px solid #ffffff4d;border-radius:12px;background:radial-gradient(#257eac,#0b2b4a);width:60px;height:60px}
#ky.ba [data-kit="1"] .wf-weapon{background:radial-gradient(#a95529,#4e2739)}
#ky.ba .wf-weapon svg{width:76%;filter:drop-shadow(0 3px #111937)}
#ky.ba .wf-kit-name{font-size:21px;font-weight:900;line-height:1.2}
#ky.ba .wf-kit-name small{display:block;font-size:13px;color:#c3e5ff;margin-top:2px}
#ky.ba .wf-kit-stats{grid-column:1/-1;display:grid;gap:5px;font-size:14px;color:#dbedff;font-weight:650}
#ky.ba .wf-kit-stats b{color:#ffdc81;font-size:16px}
#ky.ba .wf-equip{grid-column:1/-1;text-align:center;border-radius:8px;font-size:14px;padding:7px;color:#352207;background:#ffcd62}
#ky.ba [aria-pressed=true] .wf-equip{background:#073735;color:var(--mint)}
@media(orientation:portrait){
 #ky.ba .dock.wf-launch{grid-template-columns:minmax(0,1.2fr) minmax(0,1fr)}
 #ky.ba .dock.wf-launch .ba-solo{padding:0 7px;gap:4px}
 #ky.ba .dock.wf-launch .ba-solo span{font-size:clamp(12px,3.6vw,17px)}
 #ky.ba .dock.wf-launch .ba-solo small{letter-spacing:.04em;font-size:9px}
}
@media(max-width:470px){
 #ky.ba .wf-kits{grid-template-columns:1fr}
 #ky.ba .wf-kits button{padding:10px;gap:8px 10px}
 #ky.ba .wf-kit-stats{grid-column:2;grid-row:2;font-size:13px;gap:3px}
 #ky.ba .wf-kit-stats b{font-size:14px}
 #ky.ba .wf-equip{grid-column:1;grid-row:2;font-size:11px;padding:6px 3px}
}
@media(max-height:400px),(max-width:600px) and (orientation:landscape){
 #ky.ba .wf-kits button{padding:7px;gap:5px 9px}
 #ky.ba .wf-weapon{width:42px;height:42px}
 #ky.ba .wf-kit-name{font-size:17px}
 #ky.ba .wf-kit-stats{font-size:12px;gap:2px}
 #ky.ba .wf-kit-stats b{font-size:14px}
 #ky.ba .wf-equip{padding:4px}
 #ky.ba .wf-launch .wf-kit{padding:0 6px;gap:4px}
 #ky.ba .wf-kit svg{width:24px}
 #ky.ba .dock.wf-launch .ba-solo{padding:0 6px;gap:4px}
 #ky.ba .wf-launch .ba-solo small{font-size:9px;letter-spacing:.04em}
}

#ky.ba .ba-frontier{position:absolute;inset:0;touch-action:none;user-select:none;overflow:hidden;isolation:isolate;--plate:#081c32ea;--edge:1px solid #bce7ff54;
 --sword:clamp(70px,21vmin,102px);--jump:clamp(54px,16vmin,76px);--shield:clamp(52px,15vmin,72px)}
#ky.ba .ba-frontier.hurt{box-shadow:inset 0 0 65px #fa392bb0}
#ky.ba .ba-frontier canvas:not(.wf-view){position:static;inset:auto;pointer-events:auto}
#ky.ba .ba-frontier [hidden]{display:none!important}
#ky.ba .wf-view{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
#ky.ba .wf-hud,#ky.ba .wf-guide,#ky.ba .wf-call,#ky.ba .wf-stick,#ky.ba .wf-tags{position:absolute;pointer-events:none}
#ky.ba .wf-hud{top:var(--t);left:var(--l);right:var(--r);display:flex;gap:7px;align-items:flex-start;z-index:2}
#ky.ba .ba-frontier button{pointer-events:auto;background:var(--plate)}
#ky.ba .ba-frontier [data-wf=map]{margin-left:auto;overflow:hidden;padding:0;border-radius:11px;min-height:0}
#ky.ba .ba-frontier [data-wf=map] canvas{display:block;width:clamp(103px,18vw,155px);height:auto;aspect-ratio:2.25;image-rendering:pixelated}
#ky.ba .wf-guide,#ky.ba .wf-name,#ky.ba .wf-call,#ky.ba .wf-tags div{border:var(--edge);border-radius:11px;background:var(--plate);padding:7px 11px;font-size:14px;line-height:1.18;font-weight:800;box-shadow:0 3px 0 #02172744}
#ky.ba .wf-name{border-left:4px solid var(--team);padding:6px 9px;max-width:30vw}
#ky.ba .wf-name b,#ky.ba .wf-guide span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ky.ba .wf-name div{background:#773e4c;border-radius:5px;margin:4px 0;height:5px}
#ky.ba .wf-name i,#ky.ba .wf-guide i{display:block;height:100%;border-radius:5px;background:#43eebb}
#ky.ba .wf-name small,#ky.ba .wf-guide span{font-size:11px;color:#d5f1ff}
#ky.ba .wf-guide,#ky.ba .wf-call{left:50%;transform:translateX(-50%);text-align:center;z-index:2}
#ky.ba .wf-guide{top:var(--t);min-width:154px;max-width:34%;overflow:hidden;padding:5px 10px 9px}
#ky.ba .wf-guide b{display:inline-block;margin-right:5px;color:#ffda58;font-size:19px}
#ky.ba .wf-guide i{position:absolute;bottom:0;height:4px;left:0;background:var(--signal,#ffda58)}
#ky.ba .wf-guide[data-state]{border-color:var(--signal)}
#ky.ba .wf-guide[data-state] span,#ky.ba .wf-guide[data-state] b{color:var(--signal)}
#ky.ba .wf-guide[data-state=defend]{--signal:#ffac91;background:#43182af2}
#ky.ba .wf-guide[data-state=capture]{--signal:#7effda;background:#06393af2}
#ky.ba .wf-guide[data-state=contest]{--signal:#ffdd77;background:#392535f2}
#ky.ba .wf-call{bottom:calc(var(--bt) + 10px);width:max-content;max-width:clamp(116px,100% - 2 * (var(--r) + 34px + var(--sword) + var(--shield)),42%);color:#ffdf8a;font-size:13px}
#ky.ba .wf-call:empty{display:none}
#ky.ba .wf-tags{inset:0;z-index:1}
#ky.ba .wf-tags div{position:absolute;display:flex;transform:translate(-50%,-100%);font-size:11px;padding:4px 7px;border-radius:6px;border-bottom:3px solid;max-width:130px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ky.ba .wf-tags span{min-width:0;overflow:hidden;text-overflow:ellipsis}
#ky.ba .wf-tags strong{margin-left:5px;color:#fff}
#ky.ba .wf-stick,#ky.ba .ba-frontier [data-wf=attack]{bottom:calc(var(--bt) + 14px);border:2px solid #ffffffb5;border-radius:50%;display:grid;place-items:center;aspect-ratio:1}
#ky.ba .wf-stick{left:calc(var(--l) + 14px);background:#07274652;width:clamp(78px,23vmin,116px)}
#ky.ba .wf-stick[data-pace]{border-color:var(--pace);box-shadow:inset 0 0 0 3px #08233999}
#ky.ba .wf-stick[data-pace]::before{content:attr(data-pace);position:absolute;bottom:calc(100% + 14px);padding:3px 9px;color:var(--pace);font-size:12px;font-weight:900;letter-spacing:1px;border-radius:8px;background:#072440e6}
#ky.ba .wf-stick[data-pace="KOŞ"]{--pace:#ffe26f}
#ky.ba .wf-stick[data-pace="YÜZ"]{--pace:#6ff8ff}
#ky.ba .wf-stick i{width:47%;height:47%;border-radius:50%;background:#edf9ffcf;box-shadow:0 4px #081d435e}
#ky.ba .ba-frontier [data-wf=attack]{position:absolute;right:calc(var(--r) + 14px);width:var(--sword);background:linear-gradient(#ffb434,#e75217);box-shadow:0 5px #96372b,0 8px 15px #0513254a;padding:0}
#ky.ba .ba-frontier [data-wf=jump]{position:absolute;display:grid;place-items:center;right:calc(var(--r) + 19px);bottom:calc(var(--bt) + 28px + var(--sword));width:var(--jump);aspect-ratio:1;padding:0;border:2px solid #cdfcff;border-radius:50%;color:#fff;background:linear-gradient(#35c8e4,#1072af);box-shadow:0 4px #084875,0 7px 13px #06152b59}
#ky.ba .ba-frontier [data-wf=jump] svg{width:56%;height:auto;filter:drop-shadow(0 2px #075282)}
#ky.ba .ba-frontier [data-wf=jump]:active{transform:translateY(3px);box-shadow:0 1px #084875}
#ky.ba .ba-frontier [data-wf=guard]{position:absolute;bottom:calc(var(--bt) + 17px);right:calc(var(--r) + 26px + var(--sword));display:grid;place-items:center;width:var(--shield);aspect-ratio:1;padding:0;border-radius:50%;border:2px solid #cdfcff;background:linear-gradient(#248eb4,#274581);box-shadow:0 4px #122653,0 7px 12px #04193670}
#ky.ba .ba-frontier [data-wf=guard] svg{width:64%;filter:drop-shadow(0 2px #16315a)}
#ky.ba .ba-frontier [data-wf=guard][aria-pressed=true]{background:#0b637b;border-color:#79fff7;box-shadow:0 0 0 4px #53e5ff5e,inset 0 0 13px #21f3fa}
#ky.ba .wf-impact{position:absolute;pointer-events:none;top:calc(var(--t) + 73px);left:50%;transform:translateX(-50%);white-space:nowrap;padding:5px 10px;border-radius:7px;background:#07162ce8;color:#ffdf77;border-bottom:2px solid currentColor;font-size:13px;font-weight:900;z-index:2}
#ky.ba .wf-impact[data-result=hit]{color:#ffaca2}
#ky.ba .wf-impact[data-result=guard]{color:#8bfaff}
@media(max-width:710px) and (min-height:361px){#ky.ba .wf-impact{top:calc(var(--t) + 129px)}}
#ky.ba .ba-frontier [data-wf=attack].held{transform:translateY(4px);box-shadow:0 1px #92300d}
#ky.ba .ba-frontier [data-wf=attack] svg{width:62%;height:auto;filter:drop-shadow(0 3px #8d351c)}
#ky.ba .wf-chart{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:#061529ee;z-index:3;text-align:center;padding:var(--t) var(--r) var(--bt) var(--l);font-size:13px}
#ky.ba .wf-dest{width:min(100%,380px);padding:8px 12px;border:1px solid #7892aa;border-radius:10px;background:#132d46;color:white;font:600 16px system-ui}
#ky.ba .wf-chart canvas{width:min(100%,(100dvh - 190px)*2.25,1100px);height:auto;aspect-ratio:2.25;border:var(--edge);border-radius:10px;cursor:crosshair}
#ky.ba .wf-title{width:min(100%,1100px);display:flex;align-items:center;justify-content:space-between;font-size:22px}
#ky.ba .wf-title [data-wf=voice]{color:var(--mint);position:relative}
#ky.ba .wf-title [data-wf=voice][aria-pressed=false]{color:#ffac91}
#ky.ba .wf-title [data-wf=voice][aria-pressed=false]::after{content:"";position:absolute;width:62%;height:3px;background:currentColor;transform:rotate(-45deg);box-shadow:0 1px 2px #01162e}
@media(max-width:365px){#ky.ba .wf-title>b{display:none}}
#ky.ba .wf-career{font-size:12px;font-weight:800;color:var(--mint);line-height:1.35}
#ky.ba .wf-career span{display:block;color:#d1e6ff;font-size:11px}
@media(max-width:410px){#ky.ba .wf-title{font-size:16px}}
#ky.ba .wf-chart strong{color:#ffdf8a;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#ky.ba .wf-map-help{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:3px 12px;font-size:12px}
#ky.ba .wf-save{font-weight:800;color:var(--mint)}
#ky.ba .wf-save[data-state=error],#ky.ba .wf-save[data-state=session]{color:#ffb38e}
@media(max-width:710px){
 #ky.ba .wf-name{font-size:12px;max-width:36vw}
 #ky.ba .wf-guide{top:calc(var(--t) + 65px);max-width:78%;font-size:13px}
 #ky.ba .wf-call{font-size:12px;padding:6px 8px}
}
@media(max-width:710px) and (orientation:portrait){
 #ky.ba .wf-call{bottom:calc(var(--bt) + 38px + var(--sword) + var(--jump));max-width:90%}
 #ky.ba .wf-name{max-width:calc(100vw - 201px);padding-inline:6px}
}
@media(orientation:landscape) and (min-width:520px) and (max-height:480px){
 #ky.ba .wf-guide{top:var(--t);left:55%;display:flex;align-items:center;gap:8px;min-width:0;width:max-content;max-width:43%;font-size:12px;padding:4px 8px 7px}
 #ky.ba .wf-guide div{display:flex;align-items:center;min-width:0}
 #ky.ba .wf-guide strong{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 #ky.ba .wf-guide span{border-left:1px solid #ffffff45;padding-left:8px;flex-shrink:0;max-width:52%}
 #ky.ba .wf-name{max-width:calc(33vw - 65px)}
}
@media(prefers-reduced-motion:reduce){#ky.ba *{animation:none!important;transition:none!important}}
`;
function styleBA() {
  if (document.getElementById('ba-style')) return;
  const st = document.createElement('style');
  st.id = 'ba-style';
  st.textContent = STYLE;
  document.head.appendChild(st);
}

/* ============================ doku atlası (16 piksellik karolar, 8×8) ============================ */
const T = { grassTop: 0, grassSide: 1, dirt: 2, stone: 3, sand: 4, logSide: 5, logTop: 6, leaves: 7, gold: 8, gem: 9, bedrock: 10, water: 11, rose: 12, daisy: 13, tall: 14, chestSide: 15, chestTop: 16, chestFront: 17, brick: 18, planks: 19, color0: 20, crack0: 32, white: 42, coal: 43, iron: 44, emer: 45, tnt: 46, tntTop: 47, snowTop: 48, snowSide: 49, ice: 50, sandstone: 51, sandstoneTop: 52, cactus: 53, cactusTop: 54, magma: 55, obsidian: 56, basalt: 57, basaltTop: 58, palm: 59, pine: 60, ashLeaves: 61, tropical: 62, ashlar: 63 };
const CANOPY = [T.leaves, T.palm, T.pine, T.ashLeaves, T.tropical];
const FACE_T = (t, f, map = 0) => {
  // yüz sırası: 0 +x, 1 -x, 2 +y, 3 -y, 4 +z, 5 -z
  switch (t) {
    case 1: return f === 2 ? T.grassTop : f === 3 ? T.dirt : T.grassSide;
    case 2: return T.dirt;
    case 3: return T.stone;
    case 4: return T.sand;
    case 5: return f === 2 || f === 3 ? T.logTop : T.logSide;
    case 6: return CANOPY[map] ?? T.leaves;
    case 7: return T.gold;
    case 8: return T.gem;
    case 9: return T.bedrock;
    case 10: return T.water;
    case 11: return T.rose;
    case 12: return T.daisy;
    case 13: return T.tall;
    case 14: return f === 2 || f === 3 ? T.chestTop : f === 4 ? T.chestFront : T.chestSide;
    case 15: return T.brick;
    case 16: return T.planks;
    case 17: return T.coal;
    case 18: return T.iron;
    case 19: return T.emer;
    case 33: return f === 2 || f === 3 ? T.tntTop : T.tnt;
    case 34: return f === 2 ? T.snowTop : T.snowSide;
    case 35: return T.ice;
    case 36: return f === 2 || f === 3 ? T.sandstoneTop : T.sandstone;
    case 37: return f === 2 || f === 3 ? T.cactusTop : T.cactus;
    case 38: return T.magma;
    case 39: return T.obsidian;
    case 40: return f === 2 ? T.basaltTop : T.basalt;
    default: return t >= 20 ? T.color0 + (t - 20) : T.stone;
  }
};
function drawAtlas() {
  const S = 16, cv = document.createElement('canvas');
  cv.width = 128; cv.height = 128;
  const g = cv.getContext('2d');
  const img = g.createImageData(128, 128);
  const d = img.data;
  const hsh = (a, b, c) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const tile = (n, fn) => {
    const ox = (n % 8) * S, oy = Math.floor(n / 8) * S;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = fn(x, y, hsh(x, y, n * 7 + 3), hsh(x >> 1, y >> 1, n * 11 + 5));
      const o = ((oy + y) * 128 + ox + x) * 4;
      d[o] = clamp(c[0], 0, 255); d[o + 1] = clamp(c[1], 0, 255); d[o + 2] = clamp(c[2], 0, 255); d[o + 3] = c.length > 3 ? c[3] : 255;
    }
  };
  const vary = (c, r, k) => [c[0] + (r - 0.5) * k, c[1] + (r - 0.5) * k, c[2] + (r - 0.5) * k];
  const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  // Katmanlar karo sınırında devam eder. Taşın renk farkı maden ışığı eşiğinin altında kalır.
  const grassPx = (x, y, r, r2) => {
    const patch=hsh(x>>2,y>>2,12);
    const tuft=hsh(x,(y+(x&1))>>1,50);
    const base=patch<.35 ? [67,146,68] : [93,169,65];
    if (tuft>.86) return vary(y%2 ? [120,188,65] : [156,207,87],r,18);
    return vary(base,r,16+12*r2);
  };
  const dirtPx = (x, y, r, r2) => {
    const band=hsh(((x+(y>>1)*3)&15)>>2,y>>1,64);
    if (r2>.89) return vary(y%2 ? [111,71,49] : [174,126,85],r,16);
    return vary(band<.35 ? [117,77,54] : [143,97,65],r,25);
  };
  const stonePx = (x, y, r, r2) => {
    const row=(y+(x>=4 && x<12 ? 1 : 0))&15;
    const slab=hsh(((x+row-(row%4))&15)>>2,row>>2,87);
    const edge=slab<.42 ? (row%4===3 ? -21 : row%4===0 ? 13 : 0) : 0;
    const v=113+22*slab+edge+14*(r2-.5);
    return vary([v-3,v,v+4],r,14);
  };
  tile(T.grassTop, grassPx);
  tile(T.grassSide, (x, y, r, r2) => { const edge = 3 + (hsh(x, 0, 51) > 0.5 ? 1 : 0) + (hsh(x, 1, 52) > 0.75 ? 1 : 0); return y < edge ? mul(grassPx(x, y, r, r2), y === edge - 1 ? 0.85 : 1) : dirtPx(x, y, r, r2); });
  tile(T.dirt, dirtPx);
  tile(T.stone, stonePx);
  tile(T.sand, (x, y, r) => { let c = vary([222, 208, 160], r, 18); if (r < 0.08) c = [200, 186, 140]; if (r > 0.95) c = [238, 228, 190]; return c; });
  tile(T.logSide, (x, y, r) => { const s = (x % 4 === 0 || (x + (y >> 2)) % 7 === 0); let c = s ? [80, 58, 36] : [112, 84, 52]; return vary(c, r, 16); });
  tile(T.logTop, (x, y, r) => { const dd = Math.hypot(x - 7.5, y - 7.5); if (dd > 6.6) return vary([96, 70, 42], r, 14); return vary(Math.floor(dd) % 2 ? [186, 146, 96] : [166, 126, 80], r, 10); });
  // Aynı boşluk maskesiyle her haritanın bitki örtüsünü tek atlasta tut.
  for (const kind of CANOPY) tile(kind, (x,y,r,r2) => {
    if (hsh(x,y,T.leaves*7+3)<.065) return [0,0,0,0];
    const u=(x+4*((y>>3)&1))%8, v=y%8;
    const edge=Math.min(u,7-u);
    let c;
    if (kind===T.palm) {
      // Ortadaki açık damardan ayrılan eğik palmiye yaprakları.
      const rib=(y+edge)%4;
      c=edge===3 ? [182,181,73] : rib===0 ? [68,103,39] : rib===1 ? [154,178,56] : [112,148,43];
    } else if (kind===T.pine) {
      const tip=(v+edge)%8;
      c=tip<2 ? (tip===0 ? [213,240,250] : [143,196,210]) : tip<5 ? [33,87,91] : [55,128,119];
    } else if (kind===T.ashLeaves) {
      const rim=(v+Math.floor(u/2))%4;
      c=rim===0 ? [71,53,51] : rim===1 && r2>.42 ? [201,113,46] : [128,75,49];
    } else if (kind===T.tropical) {
      const vein=(v+Math.abs(x-7))%8;
      c=vein===0 ? [93,191,102] : vein<4 ? [19,142,100] : [16,99,78];
    } else {
      const tuft=(v+Math.floor(edge/2))%4;
      c=tuft===0 ? [112,183,69] : tuft===3 ? [37,104,51] : [65,150,55];
    }
    return vary(c,r,24+20*r2);
  });
  // Her cevherin ayrı silueti var. Geniş yüzey ve açık üst kenar uzak örneklerde de kalır.
  const ore = (base, light, clusters) => (x,y,r,r2) => {
    for (const [cx,cy,w,h] of clusters) {
      const dx=x-cx, dy=y-cy;
      if (Math.abs(dx)>w || Math.abs(dy)>h || (Math.abs(dx)===w && Math.abs(dy)===h)) continue;
      if (dy===-h || (dx===-w && dy<=0)) return light;
      if (dy===h || dx===w) return mul(base,.68);
      return vary(base,r,17);
    }
    return mul(stonePx(x,y,r,r2),.92);
  };
  tile(T.coal, ore([32,45,68],[87,112,156],[[4,4,3,2],[10,8,3,2],[4,12,2,2],[12,2,2,1]]));
  tile(T.iron, ore([222,145,97],[255,209,166],[[5,3,4,1],[10,6,4,1],[5,10,4,1],[12,13,2,1]]));
  tile(T.gold, ore([251,192,35],[255,240,144],[[3,4,2,2],[11,3,2,1],[8,9,3,2],[13,12,1,2],[2,13,1,1]]));
  tile(T.emer, ore([34,202,108],[153,255,201],[[3,5,1,4],[8,10,2,3],[12,4,1,3],[13,12,1,2]]));
  tile(T.gem, ore([61,216,255],[190,251,255],[[4,4,2,2],[11,10,3,3],[3,12,1,2],[12,2,2,1]]));
  tile(T.tnt, (x, y, r) => (y >= 6 && y <= 10 ? ((x + 1) % 5 < 3 && y >= 7 && y <= 9 ? [40, 30, 30] : [244, 238, 226]) : vary(x % 4 === 3 ? [150, 24, 24] : [214, 44, 40], r, 16)));
  tile(T.tntTop, (x, y, r) => { const dd = Math.hypot(x - 7.5, y - 7.5); return dd < 1.6 ? [40, 30, 30] : dd < 3 ? [240, 232, 214] : vary([200, 40, 38], r, 16); });
  tile(T.bedrock, (x, y, r, r2) => vary(r2 < 0.33 ? [44, 44, 48] : r2 < 0.66 ? [70, 70, 74] : [96, 96, 100], r, 14));
  tile(T.water, (x, y, r) => { const s = ((x + y * 2) % 9 === 0) || ((x * 3 + y) % 13 === 0); return vary(s ? [92, 160, 232] : [52, 118, 206], r, 12); });
  const flower = (pet, mid) => (x, y, r) => {
    if (x >= 7 && x <= 8 && y >= 7) return vary([58, 140, 46], r, 20);
    if ((y === 11 || y === 12) && (x === 6 || x === 9) && r > 0.3) return [72, 160, 56];
    const dd = Math.hypot(x - 7.5, y - 4.5);
    if (dd < 1.3) return mid;
    if (dd < 3.3 && Math.abs(Math.atan2(y - 4.5, x - 7.5) % 1.257) > 0.2) return vary(pet, r, 30);
    return [0, 0, 0, 0];
  };
  tile(T.rose, flower([226, 46, 62], [255, 214, 80]));
  tile(T.daisy, flower([255, 214, 52], [228, 120, 30]));
  tile(T.tall, (x, y, r) => { const bl = [[2, 6, -1], [5, 3, 0], [8, 1, 1], [11, 4, 0], [13, 7, 1]]; for (const [bx, top, lean] of bl) { const xx = bx + Math.round(((15 - y) / 15) * lean * 1.5); if (y >= top && x === xx) return vary([70, 160, 54], r, 36); } return [0, 0, 0, 0]; });
  const plank = (x, y, r) => { const row = y >> 2; const edge = y % 4 === 3 || (x + row * 5) % 16 === 0; return vary(edge ? [112, 76, 40] : [168, 118, 64], r, 18); };
  // Batıktaki düz tahtalar arasından yan ve üst yüzleri de seçilebilsin.
  for (const side of [T.chestSide,T.chestTop,T.chestFront]) tile(side,(x,y,r)=>{
    const edge=Math.min(x,15-x);
    if (side===T.chestFront && edge>=6 && y>=5 && y<=10)
      return edge===6 || y===5 || y===10 ? [116,72,23] : [252,210,70];
    if (!edge || !y || y===15 || (side!==T.chestTop && y===6)) return [74,44,28];
    if (edge===2 || edge===3) {
      if (y===2 || y===13) return [255,230,138];
      return vary(edge===2 ? [226,170,68] : [123,79,32],r,12);
    }
    return plank(x,y,r);
  });
  tile(T.brick, (x, y, r) => { const row = y >> 2, off = row % 2 ? 4 : 0; return y % 4 === 3 || (x + off) % 8 === 7 ? vary([206, 196, 182], r, 10) : vary([176, 76, 58], r, 26); });
  tile(T.planks, plank);
  for (let c = 0; c < 12; c++) {
    const base = hexRGB(pcol(c)).map((v) => v * 255);
    tile(T.color0 + c, (x, y, r) => {
      const e = Math.min(x, y, 15 - x, 15 - y);
      if (e === 0) return mul(base, 0.62);
      if (e === 1) return x <= y && x + y < 15 ? mul(base, 1.18) : x + y >= 15 && x >= y ? mul(base, 0.78) : mul(base, 1.0);
      const dd = Math.hypot(x - 7.5, y - 7.5);
      if (dd < 3.2) return mul(base, y < 7.5 ? 1.16 : 0.88);
      if (dd < 4.2) return mul(base, 0.8);
      return vary(base, r, 8);
    });
  }
  // çatlak aşamaları: rastgele yürüyen çizgiler, aşama arttıkça uzar
  const cracks = [];
  for (let k = 0; k < 7; k++) {
    let x = 8, y = 8, a = (k / 7) * TAU;
    const pts = [];
    for (let s = 0; s < 14; s++) { pts.push([Math.round(x), Math.round(y)]); a += (hsh(k, s, 77) - 0.5) * 1.3; x += Math.cos(a) * 0.9; y += Math.sin(a) * 0.9; }
    cracks.push(pts);
  }
  for (let st = 0; st < 10; st++) {
    const on = new Set();
    const len = 2 + st * 1.3;
    cracks.forEach((pts, k) => { if (k > 2 + st * 0.6) return; pts.slice(0, Math.floor(len)).forEach(([x, y]) => { if (x >= 0 && y >= 0 && x < 16 && y < 16) on.add(y * 16 + x); }); });
    tile(T.crack0 + st, (x, y) => (on.has(y * 16 + x) ? [20, 16, 14, 190] : [0, 0, 0, 0]));
  }
  // yeni haritaların blokları
  tile(T.snowTop, (x, y, r, r2) => { let c = vary([240, 246, 252], r, 10); if (r2 < 0.12) c = [222, 232, 246]; if (r > 0.97) c = [255, 255, 255]; return c; });
  tile(T.snowSide, (x, y, r, r2) => { let c = vary([228, 236, 246], r, 12); if (r2 < 0.15) c = [206, 220, 238]; if (y > 11 && hsh(x, y, 61) < 0.3) c = [212, 224, 240]; return c; });
  tile(T.ice, (x, y, r) => { const s = (x - y + 16) % 11 === 0 || (x * 2 + y) % 17 === 0; let c = vary(s ? [214, 238, 255] : [150, 200, 244], r, 10); if (x === 0 || y === 0) c = [190, 224, 252]; return c; });
  tile(T.sandstone, (x, y, r) => mul(vary([216, 192, 132], r, 14), y % 5 === 4 ? 0.86 : y % 5 === 0 ? 1.06 : 1));
  tile(T.sandstoneTop, (x, y, r) => { const e = Math.min(x, y, 15 - x, 15 - y); return mul(vary([222, 200, 142], r, 12), e === 0 ? 0.86 : e === 1 ? 1.05 : 1); });
  tile(T.cactus, (x, y, r) => { const rib = x % 4 === 1; let c = vary(rib ? [92, 170, 74] : [52, 128, 50], r, 18); if (rib && y % 4 === 2) c = [236, 226, 180]; if (x === 0 || x === 15) c = mul(c, 0.7); return c; });
  tile(T.cactusTop, (x, y, r) => { const dd = Math.abs(x - 7.5) + Math.abs(y - 7.5); return vary(dd < 3 ? [110, 182, 86] : dd < 6 ? [70, 148, 60] : [44, 112, 44], r, 16); });
  tile(T.magma, (x, y, r, r2) => { const crack = (x + y * 3) % 7 === 0 || (x * 3 - y + 32) % 9 === 0 || hsh(x >> 1, y >> 1, 71) < 0.18; return crack ? vary([255, 226, 120], r, 30) : vary(r2 < 0.5 ? [232, 92, 22] : [196, 60, 14], r, 26); });
  tile(T.obsidian, (x, y, r, r2) => { let c = vary([30, 22, 46], r, 10); if (r2 > 0.82) c = [62, 44, 96]; if (hsh(x, y, 73) > 0.95) c = [120, 96, 168]; return c; });
  tile(T.basalt, (x, y, r) => vary(x % 5 === 0 ? [52, 52, 58] : [78, 78, 86], r, 14));
  tile(T.basaltTop, (x, y, r, r2) => vary(x % 5 === 0 || y % 5 === 0 ? [56, 56, 62] : r2 < 0.5 ? [84, 84, 92] : [74, 74, 82], r, 12));
  // Atlasın son karesi yalnız Dünya Fethi surları için. Kaydırmalı iki
  // sıra kesme taş, aydınlık üst pah ve derin derz.
  tile(T.ashlar,(x,y,r,r2)=>{
    const u=(x+(y<8?0:8))%16,v=y%8;
    if(!u || !v)return vary([70,77,93],r,10);
    const base=v===1 || u===1?[183,184,180]:v===7 || u===15?[107,116,130]:
      y<8?[149,152,158]:[138,144,155];
    return vary(base,r*.38+r2*.62,22);
  });
  tile(T.white, () => [255, 255, 255]);
  g.putImageData(img, 0, 0);
  return cv;
}
const UV = (n) => { const e = 0.0012; const u0 = (n % 8) / 8, v0 = Math.floor(n / 8) / 8; return [u0 + e, v0 + e, u0 + 1 / 8 - e, v0 + 1 / 8 - e]; };

/* ============================ blok gölgelendiricisi ============================ */
const VOX_V = `attribute vec3 aP;attribute vec2 aT;attribute vec2 aL;
uniform mat4 uVP,uM,uLVP;
uniform vec3 uCam;
uniform float uTime;
varying vec2 vT;
varying vec3 vP,vShadow;
varying vec3 vLight;
void main(){
  vec3 p=(uM*vec4(aP,1.0)).xyz;
  float type=aL.y;
  if(type>0.5 && type<1.5) {
    p.y+=sin(uTime*1.7+p.x*.9+p.z*.7)*.035+cos(uTime+p.x*.4-p.z*.54)*.028-.04;
  }else if(type>1.5 && type<3.5){
    float k=type-2.0;
    p.x+=sin(uTime*1.9+p.z*1.3+p.x)*.09*k;
    p.z+=cos(uTime*1.6+p.x*1.1)*.06*k;
  }else if(type<-.5){
    p.x+=sin(uTime*1.4+p.z*.6+p.y*.72)*.039;
    p.z+=cos(uTime*1.1+p.x*.58)*.027;
  }
  float emission=type>5.5?0.0:type>4.5?1.22+.2*sin(uTime*2.1+dot(p,vec3(1.7,2.3,1.9))):type>3.5?-1.0:0.0;
  float heat=type>5.5?(type-6.0)*(.82+.15*sin(uTime*2.3+p.x+p.z)):0.0;
  vLight=vec3(aL.x,emission,heat);
  vT=aT;vP=p;vShadow=(uLVP*vec4(p,1.0)).xyz*.5+.5;
  gl_Position=uVP*vec4(p,1.0);
}`;
const VOX_F = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vT;
varying vec3 vP,vShadow;
varying vec3 vLight;
uniform sampler2D uTex,uShd,uCloudMask;
uniform vec4 uCloud;
uniform vec3 uFog,uLight,uTint,uShdK,uCam,uSun,uSky,uShallow,uDeep;
uniform vec2 uFogR;
uniform float uAlpha,uCut,uTime,uWater,uDetail;
uniform vec4 uLamp;
uniform vec3 uAim;
float sampleDepth(vec2 uv,float d){
  return step(d,dot(texture2D(uShd,uv),vec4(1.,.00392157,.00001538,0.)));
}
float sunlight(){
  if(uShdK.z<.5 || min(vShadow.x,vShadow.y)<.0 || max(vShadow.x,vShadow.y)>1.) return 1.;
  float s=uShdK.x;
  vec2 q=vShadow.xy/s-.5, f=fract(q), uv=(floor(q)+.5)*s;
  float d=vShadow.z-uShdK.y*1.7;
  return mix(mix(sampleDepth(uv,d),sampleDepth(uv+vec2(s,0.),d),f.x),
             mix(sampleDepth(uv+vec2(0.,s),d),sampleDepth(uv+s,d),f.x),f.y);
}
void main(){
  vec4 tex=texture2D(uTex,vT);
  if(tex.a<uCut)discard;
  float ao=vLight.x, sun=sunlight(), dist=length(vP-uCam);
  vec3 offset=vP-uLamp.xyz;
  float reach=length(offset);
  float focus=smoothstep(.64,.98,dot(offset,uAim)/max(.01,reach));
  float lf=1.-smoothstep(.5,9.,reach);
  vec3 lamp=vec3(1.,.86,.68)*lf*(.42+.58*focus)*uLamp.w*(1.-smoothstep(.4,.85,ao));
  vec3 daylight=mix(vec3(.54,.67,.83),vec3(1.12,1.07,.99),sun);
  vec3 lit=ao*uLight*daylight+lamp+vec3(1.,.42,.10)*vLight.z;
  // Mineral pixels have a color spread above the neutral stone background.
  // Use the same atlas sample, with no additional texture or geometry pass.
  if(vLight.y<0.) {
    float spread=max(tex.r,max(tex.g,tex.b))-min(tex.r,min(tex.g,tex.b));
    float vein=smoothstep(.032,.07,spread);
    // Lift dark seams while leaving headroom for bright crystal facets.
    float peak=max(tex.r,max(tex.g,tex.b));
    float glow=1.18-(.23+.105*uDetail)*smoothstep(.5,1.,peak);
    lit=mix(lit,max(lit,vec3(glow)),vein);
  }
  vec3 c=tex.rgb*uTint*max(lit,vec3(vLight.y));
  vec3 ray=normalize(vP-uCam);
  float alpha=tex.a*uAlpha;
  if(uWater>0.){
    vec2 p=vP.xz;
    float a=sin(dot(p,vec2(1.42,.58))+uTime*1.6);
    float b=cos(dot(p,vec2(-.57,1.13))+uTime*1.92);
    vec3 n=normalize(vec3(.09*a,1.,.1*b));
    vec3 refl=reflect(ray,n);
    float fr=pow(1.-clamp(abs(dot(n,ray)),0.,1.),3.);
    float sparkle=pow(max(dot(refl,uSun),0.),84.)*sun;
    float depth=clamp(ao,0.,1.);
    vec3 body=mix(uShallow,uDeep,depth);
    vec3 sky=mix(uFog,uSky,clamp(refl.y,0.,1.));
    if(uDetail>.5 && refl.y>.08 && ray.y<0.){
      vec2 hit=p+refl.xz*((35.-vP.y)/refl.y)-vec2(uCloud.w,0.);
      float cloud=texture2D(uCloudMask,(hit+48.)/128.).r;
      sky=mix(sky,uCloud.rgb,cloud*.82*smoothstep(.08,.28,refl.y));
    }
    c=mix(body*daylight,sky,.19+.68*fr);
    float ripple=sin((p.x+p.y)*9.+a*3.+b+uTime*2.);
    c+=vec3(1.,.94,.73)*sparkle*1.55+.024*(a+b+ripple);
    float foam=(1.-smoothstep(.01,.16,ao))*smoothstep(-.45,.2,ripple+a*.5);
    c=mix(c,vec3(.85,1.,.99),foam*.8);
    alpha*=.57+.42*depth+.37*fr+foam+sparkle;
    // Keep the block and its cracks visible through foam at the reticle.
    if(uWater<1.){
      float aim=smoothstep(.94,.985,dot(ray,uAim));
      c=mix(c,body*daylight,.65*aim);
      alpha=min(alpha,1.-uWater*aim);
    }
    // Fade the surface before the camera's near plane clips it.
    alpha=min(alpha,1.)*smoothstep(.06,.32,dot(vP-uCam,uAim));
  }else if(uDetail>.5){
    float facing=max(dot(ray,uSun),0.);
    float shaft=pow(facing,6.)*(.62+.38*sin(ray.x*72.+ray.z*60.+.2*uTime));
    c+=vec3(1.,.82,.53)*shaft*.17*smoothstep(2.,28.,dist)*smoothstep(.1,.7,ao);
    if(vP.y<12.9 && ao>.38 && vLight.y==0.) {
      float wave=sin(vP.x*3.1+uTime)+cos(vP.z*3.8+uTime*.8);
      c+=vec3(.035,.10,.12)*pow(1.-min(1.,abs(wave)),4.)*sun*ao;
    }
  }
  float fog=smoothstep(uFogR.x,uFogR.y,dist);
  gl_FragColor=vec4(mix(c,uFog,fog),clamp(alpha,0.,1.));
}`;
const VS7 = 7;
function voxProg(X) {
  if (X.vox) return X.vox;
  X.vox = X.mkProg(VOX_V, VOX_F, ['aP', 'aT', 'aL']);
  return X.vox;
}
function voxBuf(X, arr) {
  if (!arr || !arr.length) return null;
  const gl = X.gl, b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  const f = arr instanceof Float32Array ? arr : new Float32Array(arr);
  gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW);
  return { b, n: f.length / VS7, kind:'un' }; // shadowCast reads only XYZ, stride 7
}
function voxFree(X, m) { if (m && m.b) X.gl.deleteBuffer(m.b); }
function voxDraw(X, m, m16) {
  if (!m || !m.n) return;
  const gl = X.gl, p = X.vox;
  if (X.lastBuf !== m.b) {
    gl.bindBuffer(gl.ARRAY_BUFFER, m.b);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 28, 12);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 28, 20);
    X.lastBuf = m.b;
  }
  gl.uniformMatrix4fv(p.u.uM, false, m16 || IDM);
  gl.drawArrays(gl.TRIANGLES, 0, m.n);
}
const IDM = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

/* ============================ yüz tanımları ============================ */
// her yüz: normal, 4 köşe (dışarıdan bakınca saat yönünün tersine), yüz gölgesi
const SUN = new Float32Array(norm3([0.75, 0.82, 0.35]));
const FACES = [
  { n: [1, 0, 0], c: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]] },
  { n: [-1, 0, 0], c: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]] },
  { n: [0, 1, 0], c: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]] },
  { n: [0, -1, 0], c: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
  { n: [0, 0, 1], c: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] },
  { n: [0, 0, -1], c: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]] },
];
// köşe sırası tutarlı olsun: dışarıdan bakınca saat yönünün tersine (çapraz çarpım normal yönünde)
FACES.forEach((F) => {
  // Güneş ve yüz aydınlığı aynı yönden gelsin. Gölgede gökyüzü ışığını koru.
  const incidence=F.n[0]*SUN[0]+F.n[1]*SUN[1]+F.n[2]*SUN[2];
  F.k=F.n[1]<0 ? .52 : .68+.32*Math.max(0,incidence)/SUN[1];
  const [a, b, c] = F.c, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const cr = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  if (cr[0] * F.n[0] + cr[1] * F.n[1] + cr[2] * F.n[2] < 0) F.c.reverse();
  // köşe başına doku koordinatı: yan yüzlerde v = 1 - y; üst/alt yüzlerde x, z
  F.uv = F.c.map((q) => (F.n[1] !== 0 ? [q[0], q[2]] : [F.n[0] !== 0 ? (F.n[0] > 0 ? 1 - q[2] : q[2]) : (F.n[2] > 0 ? q[0] : 1 - q[0]), 1 - q[1]]));
  // köşe gölgesi için teğet eksenler
  F.t = [0, 1, 2].filter((k) => F.n[k] === 0);
});
const AO_K = [0.42, 0.60, 0.76, 1];

// Yazılım çiziminde yakın yüzün en yakın iki kenarını örnekle.
// U dünya X veya Z ekseninde, V yatay yüzlerde +Z, duvarlarda -Y yönünde.
function contactShade(wb,x,y,z,face,u,v) {
  const normal=FACES[face].n;
  x+=normal[0]; y+=normal[1]; z+=normal[2];
  if (x<0 || x>=W || y<0 || y>=H || z<0 || z>=D) return 1;
  const du=u<8 ? -1 : 1, dv=v<8 ? -1 : 1;
  const sx=face<2 ? x : x+du, sz=face<2 ? z+du : z;
  const sy=normal[1] ? y : y-dv, vz=normal[1] ? z+dv : z;
  let shade=1;
  if (sx>=0 && sx<W && sz>=0 && sz<D && isCube(wb[I(sx,y,sz)]))
    shade-=.24*(1-Math.min(u,15-u)/8);
  if (sy>=0 && sy<H && vz>=0 && vz<D && isCube(wb[I(x,sy,vz)]))
    shade-=.24*(1-Math.min(v,15-v)/8);
  return shade;
}

/* ============================ dünya örgüsü ============================ */
// magma ışığı: her hücreye en yakın magmaya göre 0..1 (dünya kurulurken bir kez; magma kazılmaz, değişmez)
let MAGL = null;
function magLight(wb) {
  let any = false;
  for (let i = 0; i < wb.length; i++) if (wb[i] === 38) { any = true; break; }
  if (!any) return null;
  const L = new Float32Array(W * D * H);
  for (let y = 0; y < H; y++) for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
    if (wb[I(x, y, z)] !== 38) continue;
    for (let dy = -3; dy <= 3; dy++) for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) {
      const xx = x + dx, yy = y + dy, zz = z + dz;
      if (xx < 0 || zz < 0 || yy < 0 || xx >= W || zz >= D || yy >= H) continue;
      const v = 1 - Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) / 4, k = I(xx, yy, zz);
      if (v > L[k]) L[k] = v;
    }
  }
  return L;
}
// Ekranın tek bir kenarının dışında kalan bölgeyi atla. Yaprakların
// salınımı ve dalgalar için kutunun her yüzünde 0,2 blok pay bırak.
function offscreenChunk(m,x,z) {
  for(let axis=0;axis<2;axis++)for(let sign=-1;sign<=1;sign+=2) {
    const a=m[3]+sign*m[axis], b=m[7]+sign*m[axis+4], c=m[11]+sign*m[axis+8];
    const center=a*x+b*H/2+c*z+m[15]+sign*m[axis+12];
    const extent=(Math.abs(a)+Math.abs(c))*(CH/2+.2)+Math.abs(b)*(H/2+.2);
    if(center+extent<0)return true;
  }
  return false;
}
function meshChunk(wb, cx, cz, map = 0) {
  return meshRegion(wb, map, cx * CH, cz * CH, CH, 0, H);
}
function meshRegion(wb, map, x0, z0, width, y0, y1) {
  const op = [], wa = [], pl = [];
  const get = (x, y, z) => (x < 0 || z < 0 || x >= W || z >= D || y >= H ? 0 : y < 0 ? 9 : wb[I(x, y, z)]);
  const occ = (x, y, z) => (isCube(get(x, y, z)) ? 1 : 0);
  const tops = new Map();
  const topOf = (x, z) => {
    if (x < 0 || z < 0 || x >= W || z >= D) return 0;
    const k = z * W + x;
    let v = tops.get(k);
    if (v === undefined) { v = 0; for (let y = H - 1; y >= 0; y--) { const q = wb[I(x, y, z)]; if (q && q !== 6 && q !== 10 && !isPlant(q)) { v = y + 1; break; } } tops.set(k, v); }
    return v;
  };
  for (let y = y0; y < y1; y++) for (let z = z0; z < z0 + width; z++) for (let x = x0; x < x0 + width; x++) {
    const t = wb[I(x, y, z)];
    if (!t) continue;
    if (isCube(t)) {
      for (let f = 0; f < 6; f++) {
        const F = FACES[f];
        const nx = x + F.n[0], ny = y + F.n[1], nz = z + F.n[2];
        const nt = get(nx, ny, nz);
        if (hides(nt) || (t === 6 && nt === 6)) continue;
        if (f === 3 && y === 0) continue;
        const uv = UV(FACE_T(t, f, map));
        const ao = [0, 0, 0, 0];
        for (let k = 0; k < 4; k++) {
          const q = F.c[k];
          const [a, b] = F.t;
          const da = q[a] ? 1 : -1, db = q[b] ? 1 : -1;
          const p1 = [nx, ny, nz], p2 = [nx, ny, nz], p3 = [nx, ny, nz];
          p1[a] += da; p2[b] += db; p3[a] += da; p3[b] += db;
          const s1 = occ(p1[0], p1[1], p1[2]), s2 = occ(p2[0], p2[1], p2[2]), c3 = occ(p3[0], p3[1], p3[2]);
          ao[k] = s1 && s2 ? 0 : 3 - (s1 + s2 + c3);
        }
        const cov = topOf(nx, nz) - ny, sky = cov <= 0 ? 1 : Math.max(0.17, 0.72 - cov * 0.085);
        const L = ao.map((a) => AO_K[a] * F.k * sky);
        const ml = MAGL && ny >= 0 && ny < H && nx >= 0 && nz >= 0 && nx < W && nz < D ? MAGL[I(nx, ny, nz)] : 0;
        const glow = t === 6 ? -1 : t === 38 ? 5 : PTS[t] && t !== 14 ? 4 : ml > 0 ? 6 + ml * 0.95 : 0;
        const V = F.c.map((q, k) => [x + q[0], y + q[1], z + q[2], uv[0] + (uv[2] - uv[0]) * F.uv[k][0], uv[1] + (uv[3] - uv[1]) * F.uv[k][1], L[k]]);
        const flip = ao[0] + ao[2] < ao[1] + ao[3];
        const ord = flip ? [1, 2, 3, 1, 3, 0] : [0, 1, 2, 0, 2, 3];
        for (const k of ord) { const v = V[k]; op.push(v[0], v[1], v[2], v[3], v[4], v[5], glow); }
      }
    } else if (t === 10) {
      const up = get(x, y + 1, z);
      const top = up === 10 ? 1 : 0.88;
      for (let f = 0; f < 6; f++) {
        if (f === 3) continue;
        const F = FACES[f];
        const nt = get(x + F.n[0], y + F.n[1], z + F.n[2]);
        if (nt === 10 || hides(nt)) continue;
        if (f === 2 && up === 10) continue;
        const uv = UV(T.water);
        // Aynı köşeyi paylaşan dört sütunu parça sınırında da aynı sırayla tara.
        const waterDepth=F.c.map(q=>{
          const vx=x+q[0], vz=z+q[2];
          let total=0, count=0;
          for(let zz=vz-1;zz<=vz;zz++)for(let xx=vx-1;xx<=vx;xx++){
            const cell=get(xx,y,zz);
            if(hides(cell)) return 0;
            if(cell!==10) continue;
            let depth=1;
            while(depth<7 && get(xx,y-depth,zz)===10) depth++;
            total+=depth;
            count++;
          }
          return .16+.12*total/count;
        });
        const V = F.c.map((q, k) => [x + q[0], y + (q[1] ? top : 0), z + q[2], uv[0] + (uv[2] - uv[0]) * F.uv[k][0], uv[1] + (uv[3] - uv[1]) * F.uv[k][1], F.k, f === 2 || q[1] ? 1 : 0]);
        for (const k of [0, 1, 2, 0, 2, 3]) { const v = V[k]; wa.push(v[0], v[1], v[2], v[3], v[4], waterDepth[k], f === 2 ? 1 : 0); }
      }
    } else if (isPlant(t)) {
      const uv = UV(FACE_T(t, 0));
      const h = t === 13 ? 0.85 : 0.95;
      const quads = [[[0.15, 0.15], [0.85, 0.85]], [[0.85, 0.15], [0.15, 0.85]]];
      for (const [a, b] of quads) {
        const V = [[x + a[0], y, z + a[1], uv[0], uv[3], 0.92, 2], [x + b[0], y, z + b[1], uv[2], uv[3], 0.92, 2], [x + b[0], y + h, z + b[1], uv[2], uv[1], 1, 3], [x + a[0], y + h, z + a[1], uv[0], uv[1], 1, 3]];
        for (const k of [0, 1, 2, 0, 2, 3]) pl.push(...V[k]);
      }
    }
  }
  return { op, wa, pl };
}
// Tek blok küpü (parçacık, eldeki blok, çatlak katmanı): merkez (0,0,0), kenar 1
function cubeArr(tileOf, light = 1) {
  const a = [];
  for (let f = 0; f < 6; f++) {
    const F = FACES[f], uv = UV(tileOf(f));
    const V = F.c.map((q, k) => [q[0] - 0.5, q[1] - 0.5, q[2] - 0.5, uv[0] + (uv[2] - uv[0]) * F.uv[k][0], uv[1] + (uv[3] - uv[1]) * F.uv[k][1], F.k * light]);
    for (const k of [0, 1, 2, 0, 2, 3]) { const v = V[k]; a.push(v[0], v[1], v[2], v[3], v[4], v[5], 0); }
  }
  return a;
}

/* ============================ karakter (bloklu genç) ============================ */
const HEAD = 0.5;
function charParts(ci) {
  const st = styleOf(ci);
  const top = C(st.hex, -0.15), topD = shade(C(st.hex, -0.15), 0.78), skin = C(st.skin, -0.1), hair = C(st.hairC, -0.25), pants = C(st.pants, -0.05), shoe = C(st.shoe, -0.2), ink = C('#1b1520', 0), wh = C('#ffffff', -0.3);
  const body = new MB('lit'), head = new MB('lit'), arm = new MB('lit'), leg = new MB('lit');
  // gövde: kalça 0.74, omuz 1.34
  body.rbox(-0.27, 0.72, -0.15, 0.27, 1.36, 0.15, 0.05, top, 2);
  body.rbox(-0.275, 0.72, -0.155, 0.275, 0.8, 0.155, 0.02, topD, 1);
  body.rbox(-0.1, 1.26, 0.14, 0.1, 1.33, 0.165, 0.02, topD, 1);
  if (ci % 3 === 0) body.rbox(-0.276, 1.02, -0.156, 0.276, 1.1, 0.156, 0.01, C('#ffffff', -0.1), 1);
  if (ci % 3 === 1) body.rbox(-0.09, 0.84, 0.145, 0.09, 1.0, 0.17, 0.02, shade(top, 1.25), 1);
  // baş: 0.5 küp, boyun üstünde
  const hy = 1.38;
  head.rbox(-HEAD / 2, hy, -HEAD / 2, HEAD / 2, hy + HEAD, HEAD / 2, 0.07, skin, 2);
  const fz = HEAD / 2 + 0.004;
  for (const s of [-1, 1]) {
    head.rbox(s * 0.11 - 0.05, hy + 0.2, fz - 0.01, s * 0.11 + 0.05, hy + 0.3, fz + 0.012, 0.015, wh, 1);
    head.rbox(s * 0.11 - 0.028 + s * 0.012, hy + 0.205, fz, s * 0.11 + 0.028 + s * 0.012, hy + 0.285, fz + 0.02, 0.012, ink, 1);
    head.rbox(s * 0.11 - 0.055, hy + 0.335, fz - 0.01, s * 0.11 + 0.055, hy + 0.36, fz + 0.016, 0.008, shade(hair, 0.9), 1);
    head.rbox(s * 0.15 - 0.035, hy + 0.13, fz - 0.01, s * 0.15 + 0.035, hy + 0.165, fz + 0.006, 0.01, C('#ff8f9a', 0), 1);
  }
  head.rbox(-0.06, hy + 0.1, fz - 0.01, 0.06, hy + 0.125, fz + 0.016, 0.008, C('#7a2a2a', 0), 1);
  // saç
  const hs = st.hairS, R = HEAD / 2;
  const capTop = (col, h = 0.09) => head.rbox(-R - 0.025, hy + HEAD - 0.02, -R - 0.025, R + 0.025, hy + HEAD + h, R + 0.025, 0.05, col, 2);
  if (hs === 'cap') {
    capTop(top, 0.1);
    head.rbox(-R - 0.02, hy + HEAD - 0.06, R - 0.05, R + 0.02, hy + HEAD - 0.01, R + 0.2, 0.02, topD, 1);
    head.rbox(-R - 0.02, hy + 0.12, -R - 0.03, R + 0.02, hy + HEAD - 0.02, -R + 0.06, 0.03, hair, 1);
  } else if (hs === 'beanie') {
    capTop(top, 0.14);
    head.rbox(-R - 0.035, hy + HEAD - 0.08, -R - 0.035, R + 0.035, hy + HEAD + 0.0, R + 0.035, 0.03, topD, 1);
    head.rbox(-0.06, hy + HEAD + 0.12, -0.06, 0.06, hy + HEAD + 0.22, 0.06, 0.05, C('#f5f0e6', 0), 1);
    head.rbox(-R - 0.02, hy + 0.12, -R - 0.03, R + 0.02, hy + HEAD - 0.06, -R + 0.06, 0.03, hair, 1);
  } else {
    capTop(hair, hs === 'spiky' ? 0.07 : 0.09);
    head.rbox(-R - 0.03, hy + (hs === 'long' ? -0.22 : hs === 'bob' ? 0.05 : 0.14), -R - 0.03, R + 0.03, hy + HEAD + 0.02, -R + 0.1, 0.04, hair, 1);
    for (const s of [-1, 1]) head.rbox(s > 0 ? R - 0.06 : -R - 0.03, hy + (hs === 'bob' || hs === 'long' ? (hs === 'long' ? -0.18 : 0.06) : 0.26), -R - 0.03, s > 0 ? R + 0.03 : -R + 0.06, hy + HEAD, R - (hs === 'bob' || hs === 'long' ? 0.12 : 0.24), 0.03, hair, 1);
    head.rbox(-R - 0.02, hy + HEAD - 0.12, R - 0.08, R + 0.02, hy + HEAD + 0.02, R + 0.03, 0.03, hair, 1);
    if (hs === 'bun') head.rbox(-0.09, hy + HEAD + 0.06, -0.15, 0.09, hy + HEAD + 0.22, 0.03, 0.06, hair, 2);
    if (hs === 'spiky') for (let k = 0; k < 5; k++) head.rbox(-0.22 + k * 0.11 - 0.04, hy + HEAD + 0.05, -0.1 + (k % 2) * 0.12, -0.22 + k * 0.11 + 0.04, hy + HEAD + 0.15 + (k % 2) * 0.04, 0.02 + (k % 2) * 0.12, 0.02, hair, 1);
    if (hs === 'curly') for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; head.rbox(Math.cos(a) * 0.2 - 0.07, hy + HEAD + 0.03, Math.sin(a) * 0.2 - 0.07, Math.cos(a) * 0.2 + 0.07, hy + HEAD + 0.15, Math.sin(a) * 0.2 + 0.07, 0.05, hair, 2); }
  }
  // aksesuarlar
  const acc = st.acc || [];
  if (acc.includes('glasses')) for (const s of [-1, 1]) { head.rbox(s * 0.11 - 0.075, hy + 0.18, fz + 0.005, s * 0.11 + 0.075, hy + 0.32, fz + 0.03, 0.02, ink, 1); head.rbox(s * 0.11 - 0.055, hy + 0.2, fz + 0.02, s * 0.11 + 0.055, hy + 0.3, fz + 0.034, 0.01, C('#bfe6ff', 0.6), 1); }
  if (acc.includes('glasses')) head.rbox(-0.04, hy + 0.27, fz + 0.01, 0.04, hy + 0.29, fz + 0.03, 0.005, ink, 1);
  if (acc.includes('shades')) head.rbox(-0.2, hy + 0.19, fz + 0.004, 0.2, hy + 0.31, fz + 0.035, 0.03, C('#141018', -0.8), 1);
  if (acc.includes('headphones')) {
    head.rbox(-R - 0.05, hy + HEAD + 0.05, -0.04, R + 0.05, hy + HEAD + 0.1, 0.04, 0.02, C('#23222b', -0.5), 1);
    for (const s of [-1, 1]) { head.rbox(s * (R + 0.02) - 0.035, hy + 0.2, -0.04, s * (R + 0.02) + 0.035, hy + HEAD + 0.08, 0.04, 0.01, C('#23222b', -0.5), 1); head.rbox(s * (R + 0.04) - 0.05, hy + 0.12, -0.1, s * (R + 0.04) + 0.05, hy + 0.32, 0.1, 0.04, top, 2); }
  }
  // kol: omuzdan aşağı (0,0,0) → (0,-0.62,0)
  arm.rbox(-0.1, -0.34, -0.1, 0.1, 0.04, 0.1, 0.04, top, 2);
  arm.rbox(-0.09, -0.62, -0.09, 0.09, -0.32, 0.09, 0.04, skin, 2);
  // bacak: kalçadan aşağı
  leg.rbox(-0.12, -0.6, -0.13, 0.12, 0.02, 0.13, 0.04, pants, 2);
  leg.rbox(-0.125, -0.74, -0.15, 0.125, -0.6, 0.17, 0.04, shoe, 2);
  leg.rbox(-0.13, -0.75, -0.16, 0.13, -0.71, 0.18, 0.02, C('#f2efe8', 0), 1);
  return { body, head, arm, leg };
}
function pickaxeMB(level=0) {
  const head=['#8993a5','#e0ebf5','#36ebec'][level];
  const edge=['#c2d0da','#ffffff','#99fff9'][level];
  const mb = new MB('lit');
  mb.rbox(-0.025, -0.05, -0.025, 0.025, 0.55, 0.025, 0.01, C('#8a5a30', 0), 1);
  mb.rbox(-0.2, 0.47, -0.035, 0.2, 0.56, 0.035, 0.02, C(head, -0.6), 1);
  mb.rbox(-0.26, 0.44, -0.03, -0.18, 0.52, 0.03, 0.02, C(edge, -0.6), 1);
  mb.rbox(0.18, 0.44, -0.03, 0.26, 0.52, 0.03, 0.02, C(edge, -0.6), 1);
  return mb;
}
const CLOUDS = [[-30, 34, -20, 9, 6], [10, 36, -28, 12, 7], [36, 33, 2, 8, 5], [-14, 35, 30, 11, 6], [24, 37, 40, 10, 8], [50, 34, 22, 9, 6], [-36, 36, 8, 10, 7], [4, 35, 56, 9, 5], [62, 36, -12, 10, 6]];
function cloudOffset(time,reduced) {
  return reduced ? 0 : 20-40*Math.cos(time*.015);
}
// Bir piksel bir dünya bloğu. Yansımada ikinci sahne çizimi gerekmez.
function cloudMask(gl) {
  const data=new Uint8Array(128*128*4);
  for(const [x,,z,w,d] of CLOUDS){
    for(let j=z;j<z+d;j++){
      const start=((j+48)*128+x+48)*4;
      data.fill(255,start,start+w*4);
    }
  }
  const tex=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,128,128,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  return tex;
}
function cloudMB(mb, x, y, z, w, d, k) {
  const h = 1.2;
  mb.rbox(x, y, z, x + w, y + h, z + d, 0.3, C('#ffffff', 0), 1);
  if (k % 2) mb.rbox(x + w * 0.2, y + h * 0.7, z + d * 0.25, x + w * 0.7, y + h * 1.5, z + d * 0.75, 0.3, C('#ffffff', 0), 1);
}

/* ============================ sesler ============================ */
// İlk yansımanın başlangıç ve bitiş frekansı (Hz), göreli şiddeti.
const CAVE_ECHO = {
  ore:[1750,900,1], stone:[1150,520,.95], wood:[760,360,.8], block:[940,420,.85],
  dirt:[500,225,.55], sand:[1250,480,.45], snow:[700,300,.4], leaf:[1400,650,.5]
};
class BaSnd extends Snd {
  constructor() { super(); this.musVol = 2.4; }
  // Bekleyen yankılar ve fitil sesleri sekmeye dönünce yeniden duyulmasın.
  out(pan) {
    const c=this.k.ctx;
    if (!this.fxOut || this.fxOut.context!==c) {
      this.fxOut=c.createGain();
      this.fxOut.connect(super.out(0));
    }
    if (!pan || !c.createStereoPanner) return this.fxOut;
    const p=c.createStereoPanner();
    p.pan.value=clamp(pan,-1,1);
    p.connect(this.fxOut);
    return p;
  }
  silenceEffects() {
    if (this.fxOut) {
      this.fxOut.disconnect();
      this.fxOut=null;
    }
    if (this.ab) this.ab.out.disconnect();
    this.amb(null);
  }
  stopAll() {
    this.silenceEffects();
    super.stopAll();
  }
  levels(opts) {
    this.fx=opts.sounds/100;
    if (!this.fx) this.silenceEffects();
    this.musVol=2.4*opts.music/100;
    if (this.mus?.g) this.mus.g.gain.setTargetAtTime(this.musVol,this.k.ctx.currentTime,.04);
  }
  landscape(game) {
    if (!this.fx || document.hidden || sfx.isMuted()) return;
    const p=game.me, water=p?.water, cave=game.dark>(this.cave ? .42 : .58);
    const coast=(p && p.y<=SEA+2) || game.view?.phase==='ready';
    const kind=cave?'cave':water?'wind+sea':game.map===3?'wind+fire':coast?'wind+sea':'wind';
    this.amb(kind,(cave?.29:water?.58:.42)*this.fx);
    this.cave=cave;
    // Mağarada gece böcekleri yerine alçak frekanslı hava akımı.
    if (cave && this.ab?.kind==='cave' && !this.ab.srcs.length) {
      const c=this.k.ctx, src=c.createBufferSource(), filter=c.createBiquadFilter();
      src.buffer=this.k.noise;
      src.loop=true;
      filter.type='lowpass';
      filter.frequency.value=210;
      src.connect(filter).connect(this.ab.out);
      src.start();
      this.ab.srcs.push(src);
    }
    if (!this.on() || !this.fx || game.time<(this.nextBird||0)) return;
    this.nextBird=game.time+4+Math.random()*7;
    const now=this.k.ctx.currentTime, pan=Math.random()*1.6-.8;
    if (cave) {
      const f=720+Math.random()*290;
      for (let i=0;i<3;i++) this.tone(f,now+i*.18,.16,'sine',this.fx*.028/(i+1),f*1.6,.006,pan);
    } else if (!water && (game.map===0 || game.map===4)) {
      for(let i=0;i<3;i++) this.tone(1650+i*170,now+i*.14,.1,'sine',this.fx*.022,2700-i*240,.025,pan);
    }
  }
  tempo() { return this.mode === 'race' ? 96 : 76; }
  beat(t, s, bar, spb) {
    // Fa majör pentatonik, sakin ve aydınlık: marimba kalıbı + yumuşak bas + hafif vuruş
    const CHS = [[53, [65, 69, 72]], [50, [62, 65, 69]], [46, [65, 70, 74]], [48, [64, 67, 72]]];
    const [root, ch] = CHS[bar % 4];
    const PEN = [65, 67, 69, 72, 74, 77, 79, 81];
    const r = (k) => { let h = Math.imul(bar * 16 + s + k, 2654435761); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
    if (this.mode === 'race') {
      if (s === 0 || s === 8) this.iKick(t, 0.13, 110, 46, 0.18);
      if (s === 4 || s === 12) this.iRim(t, 0.035);
      if (s % 2 === 1) this.iShk(t, 0.012);
      if (s % 2 === 0 && r(1) > 0.35) this.iMarimba(t, PEN[Math.floor(r(2) * PEN.length)], 0.045, 0.2);
      if (s === 0) this.iBass(t, root - 12, spb * 1.8, 0.09, 'sub');
      if (s === 10) this.iBass(t, root - 12 + 7, spb * 0.9, 0.06, 'sub');
      if (s === 0 && bar % 2 === 0) this.iPad(t, ch, spb * 8, 0.012, 900);
    } else {
      if (s === 0) { this.iPad(t, ch, spb * 4, 0.016, 800); this.iBass(t, root - 12, spb * 3, 0.07, 'sub'); }
      if (s % 4 === 0 && r(3) > 0.25) this.iVibe(t, PEN[Math.floor(r(4) * PEN.length)], 0.03, 1.4, 0.35);
      if (s === 6 && r(5) > 0.5) this.iBell(t, PEN[Math.floor(r(6) * PEN.length)] + 12, 0.018, 1.6, 0.4);
    }
  }
  play(name, m = 'dirt', vol = 1, pan = 0) {
    vol *= this.fx;
    if (document.hidden || !this.on() || vol < 0.03) return;
    try {
      const t = this.k.ctx.currentTime, v = vol;
      const hit = (k) => {
        if (m === 'ore') {
          this.noise(t,.045,.16*k*v,{type:'bandpass',freq:3100,q:1.6},pan);
          this.tone(860+Math.random()*45,t,.115,'triangle',.07*k*v,740,.002,pan);
        }
        else if (m === 'stone') { this.noise(t, 0.05, 0.22 * k * v, { type: 'bandpass', freq: 2300, q: 1.4 }, pan); this.tone(320 + Math.random() * 80, t, 0.05, 'triangle', 0.08 * k * v, 220, 0.002, pan); }
        else if (m === 'wood') { this.tone(210 + Math.random() * 40, t, 0.07, 'triangle', 0.16 * k * v, 160, 0.002, pan); this.noise(t, 0.05, 0.12 * k * v, { type: 'bandpass', freq: 900, q: 1.2 }, pan); }
        else if (m === 'leaf') this.noise(t, 0.09, 0.16 * k * v, { type: 'highpass', freq: 2600, attack: 0.01 }, pan);
        else if (m === 'snow') {
          this.noise(t,.13,.15*k*v,{type:'bandpass',freq:1600,to:430,attack:.012},pan);
          this.noise(t+.02,.07,.065*k*v,{type:'highpass',freq:3600},pan);
        }
        else if (m === 'sand') this.noise(t, 0.08, 0.16 * k * v, { type: 'bandpass', freq: 3400, q: 0.6, attack: 0.01 }, pan);
        else if (m === 'block') { this.tone(520, t, 0.05, 'square', 0.04 * k * v, 380, 0.002, pan); this.noise(t, 0.04, 0.1 * k * v, { type: 'bandpass', freq: 1600, q: 1 }, pan); }
        else { this.noise(t, 0.07, 0.22 * k * v, { type: 'lowpass', freq: 700, q: 0.7 }, pan); this.tone(130, t, 0.06, 'sine', 0.1 * k * v, 80, 0.002, pan); }
      };
      const impact = k => {
        if (this.cave) {
          const [freq,to,gain]=CAVE_ECHO[m] || CAVE_ECHO.dirt;
          const level=.045*v*k*gain;
          this.noise(t+.105,.16,level,{type:'bandpass',freq,to},-pan);
          this.noise(t+.210,.16,level*.5,{type:'bandpass',freq:freq*.75,to:to*.75},-pan);
        }
        hit(k);
      };
      switch (name) {
        case 'portal':
          this.noise(t,.59,.19*v,{type:'bandpass',freq:380,to:3250,attack:.23},-.4);
          this.tone(m==='stone'?142:280,t+.22,.52,'sine',.25*v,51,.02,.35);
          this.noise(t+.25,.35,.1*v,{type:'highpass',freq:2500,to:600},.45);
          break;
        case 'hit': impact(0.8); break;
        case 'break': impact(1.4); this.noise(t + 0.02, 0.16, 0.12 * v, { type: 'lowpass', freq: (m === 'stone' || m === 'ore') ? 1800 : 900, to: 300 }, pan); break;
        case 'place': this.tone(140, t, 0.08, 'sine', 0.3 * v, 90, 0.002, pan); impact(0.9); break;
        case 'step': impact(0.32); break;
        case 'jump': this.tone(300, t, 0.12, 'sine', 0.07 * v, 480, 0.01, pan); break;
        case 'land': this.tone(120, t, 0.08, 'sine', 0.14 * v, 70, 0.003, pan); hit(0.45); break;
        case 'splash': this.noise(t, 0.4, 0.25 * v, { type: 'lowpass', freq: 2400, to: 400, attack: 0.01 }, pan); this.noise(t + 0.05, 0.25, 0.12 * v, { type: 'highpass', freq: 3500 }, pan); break;
        case 'gold': [0, 4, 7, 12].forEach((n, k) => this.tone(659 * Math.pow(2, n / 12), t + k * 0.07, 0.35, 'sine', 0.16 * v, null, 0.004, pan)); this.tone(2637, t + 0.28, 0.5, 'sine', 0.05 * v, null, 0.01, pan); break;
        case 'gem': [0, 7, 12, 16, 19, 24].forEach((n, k) => this.tone(784 * Math.pow(2, n / 12), t + k * 0.06, 0.5, 'triangle', 0.12 * v, null, 0.004, pan)); this.noise(t + 0.3, 0.6, 0.05 * v, { type: 'highpass', freq: 7000 }, pan); break;
        case 'chest': this.tone(180, t, 0.12, 'triangle', 0.2 * v, 120, 0.004, pan); [0, 4, 7, 12, 16].forEach((n, k) => this.tone(523 * Math.pow(2, n / 12), t + 0.12 + k * 0.08, 0.4, 'square', 0.05 * v, null, 0.004, pan)); break;
        case 'deny': this.tone(180, t, 0.12, 'square', 0.05 * v, 140, 0.004, pan); break;
        case 'hot': this.noise(t, 0.4, 0.16 * v, { type: 'highpass', freq: 2400 }, pan); this.tone(300, t, 0.2, 'sawtooth', 0.06 * v, 110, 0.004, pan); break;
        case 'fuse': this.noise(t, 1.6, 0.07 * v, { type: 'highpass', freq: 5200 }, pan); for (let k = 0; k < 6; k++) this.tone(900 + k * 90, t + k * 0.27, 0.05, 'square', 0.04 * v, null, 0.002, pan); break;
        case 'boom': this.noise(t, 0.9, 0.6 * v, { type: 'lowpass', freq: 900, to: 90, attack: 0.004 }, pan); this.tone(92, t, 0.5, 'sine', 0.5 * v, 34, 0.004, pan); this.noise(t + 0.02, 0.25, 0.3 * v, { type: 'bandpass', freq: 1800, q: 0.8 }, pan); break;
        case 'tick': this.tone(1200, t, 0.04, 'sine', 0.08 * v, null, 0.002, pan); break;
        case 'go': [0, 4, 7, 12].forEach((n, k) => this.tone(523 * Math.pow(2, n / 12), t + k * 0.09, 0.3, 'triangle', 0.14 * v, null, 0.004, pan)); break;
        case 'end': this.cheer(t, 1.6); [12, 7, 4, 0].forEach((n, k) => this.tone(523 * Math.pow(2, n / 12), t + k * 0.12, 0.4, 'triangle', 0.12 * v, null, 0.004, pan)); break;
        case 'emote': this.tone(880, t, 0.08, 'sine', 0.08 * v, 1200, 0.004, pan); break;
        default: break;
      }
    } catch (e) { /* yok say */ }
  }
}

/* ============================ oyun ============================ */
const HOT = [-1, 2, 3, 4, 5, 6];   // -1: kendi renkli bloğun
// haritaya göre alttaki çubuk (o haritada en çok kazılan bloklar)
const HOTS = [[-1, 2, 3, 4, 5, 6], [-1, 4, 36, 3, 5, 2], [-1, 34, 3, 35, 5, 2], [-1, 40, 3, 39, 4, 2], [-1, 4, 2, 3, 5, 6]];
const MAP_HINT = [
  'Elmas 💎 en dipte, zümrüt ve altın orta derinlikte. Mağaraları ara, 🧨 ile patlat!',
  'Piramidin içinde hazine odası var 🏺 Altın bu çölde bol 🪙',
  'Dağın içi zümrüt dolu 🟢 Donmuş gölde buz kaydırır ❄️',
  'Magmaya basma 🔥 Lavın yakınında elmas bol 💎',
  'Adaların arasında batık gemi var ⚓ Karşıya geçmek için blok koy'
];
const DAY = { sunC: [1.2, 1.12, 1.0], sky: [0.62, 0.68, 0.8], gnd: [0.34, 0.32, 0.28], night: 0, warm: [1, 0.8, 0.5], lampC: [0, 0, 0], fogR: [38, 74], stars: 0, glowS: 1 };
const SKY_TOP = hexRGB('#4aa3f5'), SKY_HOR = hexRGB('#cfeaff'), FOG = new Float32Array(hexRGB('#bfe2ff'));
// haritaya göre gök, sis, güneş, blok ışığı, bulut tonu
const ENV = [
  { shallow: hexRGB('#17c7bf'), deep: hexRGB('#044a8c'), top: SKY_TOP, hor: SKY_HOR, fog: FOG, sunC: [1.2, 1.12, 1.0], light: [1.04, 1.02, 0.97], cloud: [1, 1, 1] },
  { shallow: hexRGB('#45d6a2'), deep: hexRGB('#106d71'), top: hexRGB('#3d8be0'), hor: hexRGB('#ffe2b0'), fog: new Float32Array(hexRGB('#f1d9aa')), sunC: [1.32, 1.16, 0.92], light: [1.1, 1.03, 0.9], cloud: [1, 0.97, 0.9] },
  { shallow: hexRGB('#88c8fa'), deep: hexRGB('#254d99'), top: hexRGB('#7aa6d8'), hor: hexRGB('#e8f0fa'), fog: new Float32Array(hexRGB('#e1eaf4')), sunC: [1.08, 1.12, 1.22], light: [0.98, 1.02, 1.1], cloud: [0.96, 0.98, 1.02] },
  { shallow: hexRGB('#748396'), deep: hexRGB('#29213f'), top: hexRGB('#3a2838'), hor: hexRGB('#e57a48'), fog: new Float32Array(hexRGB('#7e4c40')), sunC: [1.25, 0.86, 0.66], light: [1.08, 0.93, 0.84], cloud: [0.42, 0.36, 0.36] },
  { shallow: hexRGB('#18f5dd'), deep: hexRGB('#0357b4'), top: hexRGB('#2c9cf2'), hor: hexRGB('#c4f4ff'), fog: new Float32Array(hexRGB('#bdf1ff')), sunC: [1.22, 1.14, 1.0], light: [1.05, 1.03, 0.97], cloud: [1, 1, 1] }
];
ENV.forEach((e) => { e.cloudT = new Float32Array(e.cloud); e.day = Object.assign({}, DAY, { sunC: e.sunC }); });
const PW = 0.3, PH = 1.78, EYE = 1.6;
const roundPosition = n => Math.round(n * 100) / 100;
const MOVE_HZ = 120;
const STICK_RADIUS = 46;

// Parmak merkezdeyken kaymayı önle. Koşuyu bırakma eşiği biraz daha içeride.
function moveStick(j,dx,dy) {
  const distance=Math.hypot(dx,dy);
  const travel=Math.min(1,distance/STICK_RADIUS);
  const strength=Math.max(0,(travel-.12)/.88);
  const scale=distance ? strength/distance : 0;
  j.x=dx*scale;
  j.y=dy*scale;
  j.run=travel>(j.run ? .86 : .94);
  const knob=distance ? travel*34/distance : 0;
  j.knobX=dx*knob;
  j.knobY=dy*knob;
}

// Sarsıntıyı görüş ekseni çevresinde uygula. Ekran merkezi ve kazma ışını sabit kalır.
function rollView(view,angle) {
  if (!angle) return;
  const c=Math.cos(angle),s=Math.sin(angle);
  for(let i=0;i<16;i+=4){
    const x=view[i],y=view[i+1];
    view[i]=c*x-s*y;
    view[i+1]=s*x+c*y;
  }
}

const icons = {
  flag:'M5 21V4m0 1c5-5 9 3 15-1v10c-6 4-10-4-15 1',
  voice:'M4 9h4l5-5v16l-5-5H4ZM17 9q3 3 0 6m3-9q5 6 0 12',
  dig:'M4 19 15 8l2 2L6 21H4Zm3-15c6-2 14 5 13 13l-3-5-6-6Z',
  put:'M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10M8 4l9 5',
  cycle:'M3 11a9 9 0 0 1 15-5l2 2m0-5v5h-5M21 13a9 9 0 0 1-15 5l-2-2m0 5v-5h5',
  jump:'M12 18V4m-7 7 7-7 7 7M5 21h14',
  tnt:'M5 11a8 8 0 1 0 10-4l1-2-3-1-1 3Q8 7 5 11Zm11-6q5-6 5 1M7 14q0-2 2-3',
  eye:'M2 12Q12-3 22 12 12 27 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',

  back:'M20 12H4m7-7-7 7 7 7', close:'M6 6l12 12M18 6 6 18', next:'M9 5l7 7-7 7',
  play:'M6 4v16l13-8Z', help:'M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2m0 3h.01M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
  gear:'M3 6h3m4 0h11M3 18h11m4 0h3M3 12h11m4 0h3M10 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  time:'M12 6v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
  people:'M2 20v-2a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v2M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M16 4q6 3 0 6m1 4q5 0 5 6'
};
const icon = k => `<svg class="ba-icon" aria-hidden="true" viewBox="0 0 24 24" fill="${k==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`;
const presets = ['Otomatik','Düşük','Orta','Yüksek','Ultra'];
const prefs = {
  quality:['Grafik kalitesi',0,4,0], range:['Görüş mesafesi',24,88,60,' blok'],
  fov:['Görüş açısı',55,90,70,'°'], sense:['Kamera hassasiyeti',30,180,90,'%'],
  size:['Düğme boyutu',85,120,100,'%'], music:['Müzik',0,100,65,'%'], sounds:['Efektler',0,100,85,'%'],
  haptics:['Titreşim süresi',0,100,100,'%']
};
function readPrefs() {
  let saved;
  try { saved=JSON.parse(localStorage.getItem('ba:prefs:1')); } catch {}
  const options={};
  for (const [key,[,lo,hi,value]] of Object.entries(prefs))
    options[key]=Number.isInteger(saved?.[key]) ? clamp(saved[key],lo,hi) : value;
  return options;
}
// İzometrik önizlemeler gerçek ada üreticisinden örneklenir.
const thumbs = [];
function thumbnail(map) {
  if (thumbs[map]) return thumbs[map];
  const cv=document.createElement('canvas'); cv.width=240;cv.height=136;
  const g=cv.getContext('2d'), e=ENV[map], terrain=baGen(70591,map);
  const rgb=a=>'rgb('+Array.from(a,v=>Math.round(v*255)).join(',')+')';
  const grad=g.createLinearGradient(0,0,0,86);
  grad.addColorStop(0,rgb(e.top));grad.addColorStop(1,rgb(e.hor));
  g.fillStyle=grad;g.fillRect(0,0,240,136);
  g.fillStyle='#fff4ca';g.fillRect(177,18,20,20);
  g.fillStyle='#ffffff99';g.fillRect(13,30,66,5);g.fillRect(33,26,24,5);
  const palette={1:'#91cf48',4:'#ffe292',5:'#765333',6:'#3b903c',34:'#fff',35:'#87e4fb',36:'#d59b54',37:'#258651',38:'#ff7926',39:'#342942',40:'#504353'};
  for(let x=0;x<64;x++) for(let z=63;z>=0;z--) {
    let y=H-1;
    while (y>SEA && !isCube(terrain.b[I(x,y,z)])) y--;
    const t=terrain.b[I(x,y,z)], u=118+(x+z-64)*2.75, v=89+(x-z)*1.14-(y-SEA)*3;
    g.fillStyle=y<=SEA?'#127eb0':t===6?'#1e633a':map===3?'#392832':map===1?'#b87c43':'#64715a';
    g.fillRect(u,v,4,24);
    g.fillStyle=y<=SEA?'#38bed4':palette[t]||'#987a62';
    g.fillRect(u,v,4,2.6);
  }
  return thumbs[map]=cv.toDataURL();
}

// Küçük lobi maketi oyun dünyasından bağımsız. Önce adanın sütunları,
// sonra üstündeki nesneler çizilir. Her grubun kendi parça sırası var.
function diorama(fort) {
  const ground=[], props=[];
  const tint=(rgb,k)=>'rgb('+[16,8,0].map(i=>Math.min(255,Math.round(((rgb>>i)&255)*k))).join(',')+')';
  let parts;
  function group(layer,x,z) { layer.push({x,z,parts:parts=[]}); }
  function box(x,y,z,w,h,d,c,lit=false) {
    parts.push({x,y,z,w,h,d,front:tint(c,1),side:tint(c,lit?.94:.68),top:tint(c,lit?1.1:1.23)});
  }
  const grass=fort?[0xd47636,0xe68d3c,0xf1aa40]:[0x65b432,0x7abe35,0x55ad45];
  const rock=fort?[0x583c58,0x422f50,0x795169]:[0x445270,0x34405e,0x637489];
  for(let x=-6;x<=6;x++) for(let z=-4;z<=4;z++) {
    const r=x*x/42+z*z/21;
    const seed=((x+8)*593+(z+7)*179+(x*z)**2)%97;
    if(r>1+seed*.001) continue;
    group(ground,x,z);
    const water=!fort && x===-2 && z>=1;
    const depth=Math.floor((1-r)*3.1+seed%2);
    for(let i=depth;i>=0;i--) {
      const c=i>0?rock[(seed+i)%3]:[0x8b512e,0x9e5931,0xbe7338][seed%3];
      box(x,-i-1,z,1.01,1,1.01,c);
      if(i>0 && (seed+i)%5===1) {
        const gem=fort?0xffbd3a:0x52e1ef;
        box(x-.19,-i-.64,z+.51,.27,.27,.03,gem,true);
        box(x+.15,-i-.42,z+.51,.19,.18,.03,gem,true);
      }
    }
    if(z>=2 && seed%2)box(x-.08,-.74,z+.503,.36,.18,.018,0x7b442d);
    box(x,-.28,z,1.012,.28,1.012,water?0x1695ee:grass[seed%3]);
    if(water) {
      box(x+.16,-.01,z,.42,.02,.54,0x61eaff);
      if(z===4) {
        for(let i=0;i<4;i++) {
          const len=[3.25,4,3.65,2.82][i];
          box(x-.375+i*.25,-len,4.55,.253,len,.18,[0x32b4f6,0x1d8aee,0x54d8ff,0x169ce8][i],true);
          box(x-.375+i*.25,-len-.4,4.6,.14,.21,.14,0x9afaff);
        }
      }
    } else if(z>=1 && Math.abs(x)<1.5) {
      box(x,0,z,.98,.05,.98,seed%2?0xd79750:0xb4793e);
      box(x-.1,.05,z,.38,.03,.25,0xf4b65b);
    } else if(r>.48 && seed%3===1) {
      box(x,0,z,.12,.35,.12,0x237d41);
      box(x,.32,z,.27,.19,.28,seed%2?0xff6252:0xffdb56);
      box(x+.25,0,z+.2,.17,.24,.13,0x3f942f);
    }
  }
  function pine(x,z,h) {
    group(props,x,z);
    box(x,0,z,.45,h*.54,.45,0x6d3d30);
    const leaves=fort?[0x942d3e,0xef442c,0xff7326]:[0x0d684e,0x0e9759,0x46b746];
    for(let i=0;i<3;i++){
      const w=h*(.62-.145*i);
      const y=h*(.24+i*.23);
      box(x,y,z,w,h*.3,w,leaves[i]);
      const a=w/5;
      for(const dx of [-1.9,.2,1.5]){
        box(x+dx*a,y+(dx<0?.03:.11)*h,z+w*.5,a,a*.82,.04,leaves[dx===.2?Math.min(i+1,2):Math.max(i-1,0)]);
      }
    }
  }
  pine(-4.5,-2,4.3); pine(4,-2.2,4.8); pine(5.4,.25,2.7); pine(-5.2,.7,2.6);
  function banner(x,y,z) {
    box(x,y,z,.1,1.45,.1,0x63304b);
    box(x+.54,y+.74,z,1,.64,.12,0xf52946);
    box(x+1.18,y+.64,z,.31,.54,.1,0xc71235);
    box(x+.35,y+.95,z+.07,.25,.25,.03,0xffdd46);
    box(x,y+1.45,z,.19,.19,.19,0xffce47);
  }
  // Paslanmış taş kemer, ışık halkaları ve iki yandaki kuleler.
  const light=fort?0xffd154:0x48ffff;
  group(props,0,-1);
  box(0,0,-1,5.6,.33,2.6,0x495574);
  box(0,.33,-1,4.4,.26,2,0x7f88a0);
  for(let i=0;i<6;i++) {
    const w=3.8-i*.39;
    box(0,.58,-.96+i*.038,w,2.53+w*.35,.14,
      (fort?[0xffb83d,0xff6a18,0xe93432,0x9b244a,0x611b46,0x381c44]:
        [0xbfffff,0x19fffc,0x13b1ff,0x3560ed,0x3828ad,0x271885])[i],true);
  }
  for(let i=0;i<14;i++) box(Math.sin(i*94)*1.39,.85+i*.22,-.66,.09,.16,.05,light,true);
  for(const s of [-1,1]) {
    const x=s*2.28;
    for(let j=0;j<4;j++){
      box(x,.6+j*.82,-1,1,.8,1.27,j%2?0x586687:0x3b4969);
      box(x,.8+j*.82,-.35,.16,.4,.05,j%2?light:0x919bb1,true);
    }
    box(x,.52,-1,1.34,.58,1.6,0x273653);
    box(x,1,-1,1.37,.15,1.63,0xd2872d);
    box(x,3.77,-1,1.36,.39,1.6,0x96a2ae);
    if(fort) {
      box(x,4.15,-1,1.55,.48,1.65,0x4c5677);
      for(const dx of [-.6,0,.6])box(x+dx,4.63,-.4,.37,.48,.46,0xaeb4c1);
      banner(x,4.63,-1.25);
      box(x,2.28,-.29,.72,1.6,.1,0xe52440);
      box(x,2.02,-.29,.38,.3,.1,0xd31c3c);
      box(x,2.95,-.22,.29,.42,.06,0xffbf35);
    }
    box(s*1.44,3.95,-1,.97,1.04,1.3,0x414e77);
    box(s*1.43,4.9,-1,1.15,.28,1.45,0x8494b9);
    box(s*1.4,4.31,-.32,.75,.11,.04,light,true);
    box(s*.57,4.22,-1,1.09,1.26,1.5,0x53618a);
    box(s*.57,5.46,-1,1.23,.24,1.62,0x929fbc);
  }
  box(0,4.23,-.26,1.04,1.29,.51,0xc27521);
  box(0,4.5,.02,.67,.75,.15,0xffcb34);
  box(0,4.65,.12,.39,.43,.08,light,true);
  // Fenerler ve maden kristalleri
  for(const side of [-1,1]) {
    group(props,side*1.38,1.1);
    box(side*1.38,0,1.1,.45,.8,.45,0x734020);
    box(side*1.38,.73,1.1,.6,.14,.6,0x343354);
    box(side*1.38,.87,1.1,.49,.59,.49,0xffcc44,true);
    box(side*1.38,1.46,1.1,.61,.16,.61,0x393049);
    const x=side*3.94;
    group(props,x,2);
    box(x,0,2,1.4,.58,1,0x455776);
    for(const dx of [-1,1,0]) {
      const h=dx===0?1.52:dx===-1?.73:.96;
      box(x+dx*.47,.44,2,.45,h,.46,fort?0xf44532:0x009bea);
      box(x+dx*.47,.44+h,2,.28,.24,.3,light);
      box(x+dx*.47-.1,.56,2.24,.1,h*.69,.03,light,true);
    }
  }
  // Küçük madenci veya sancaktar
  const suit=fort?0xe72e45:0x008da6,cap=fort?0x6a7796:0xffa219;
  group(props,.2,2.18);
  box(.17,.08,2.28,2,.04,.99,0x714433);
  for(const s of [-1,1]) {
    box(.2+s*.37,.1,2.25,.62,.85,.67,0x1b2c50);
    box(.2+s*.37,.1,2.41,.66,.36,.91,0x462534);
    box(.2+s*.88,1.09,2.25,.46,.87,.68,suit);
    box(.2+s*.88,.84,2.31,.44,.44,.59,0xf89b55);
  }
  box(.2,.83,2.25,1.32,1.23,.76,suit);
  box(.2,.94,2.25,1.4,.28,.83,0x3a2937);
  box(.2,.96,2.68,.37,.24,.09,0xffbe21);
  box(.2,1.73,2.25,1.51,.28,.97,fort?0x24223f:0xe74929);
  box(.2,2,2.25,1.66,1.34,1.32,0xffb270);
  for(const s of [-1,1]) {
    box(.2+s*.34,2.43,2.93,.19,.32,.07,0x271d39);
    box(.2+s*.76,2.6,2.89,.2,.61,.12,0x582439);
  }
  box(.2,2.19,2.94,.37,.09,.06,0x7b3823);
  box(.48,2.26,2.94,.16,.09,.06,0x7b3823);
  box(.2,3,2.25,1.79,.57,1.47,cap);
  box(.2,3.57,2.25,1.23,.24,1.2,cap);
  box(.2,3,2.52,1.98,.19,1.57,cap);
  box(.2,3.07,3.28,.63,.56,.28,0x3a3651);
  box(.2,3.16,3.42,.42,.38,.05,fort?0xff5055:0xfffcca,true);
  if(fort) {
    box(1.33,.44,2.57,.14,2.8,.14,0x573042);
    banner(1.33,2.58,2.57);
  }
  else {
    for(let i=0;i<7;i++) box(1.01+i*.18,.87+i*.25,2.64,.26,.34,.25,0x74381a);
    for(let i=-2;i<=2;i++)box(2.05+i*.26,2.42-i*.25-i*i*.066,2.67,.37,.43,.42,i===0?0xd8872b:0x74f8ff);
  }
  return [ground,props];
}

function paintIsland(canvas,model,yaw,zoom,fort) {
  const g=canvas.getContext('2d'), w=canvas.width,h=canvas.height;
  const scale=Math.min(w/13.9,h/11.6)*zoom;
  const c=Math.cos(yaw),s=Math.sin(yaw), tilt=.37,up=Math.sqrt(1-tilt*tilt);
  const depth=p=>p.x*s+p.z*c;
  g.resetTransform();
  g.clearRect(0,0,w,h);
  g.translate(w*.5,h*.5+scale*1.12);
  g.scale(scale,scale);
  // u ve v, iki yatay eksenin izdüşümleri. Yükseklik yukarı gider.
  function face(x,y,u,v,a,b,fill) {
    g.fillStyle=g.strokeStyle=fill;
    g.beginPath();
    g.moveTo(x,y);
    g.lineTo(x+u,y+v);
    g.lineTo(x+u+a,y+v+b);
    g.lineTo(x+a,y+b);
    g.closePath();
    g.fill();
    g.stroke();
  }
  g.lineWidth=.46/scale;
  for(const layer of model) {
    layer.sort((a,b)=>depth(a)-depth(b));
    for(const item of layer) for(const p of item.parts) {
      const u=c*p.w, v=s*p.w*tilt, a=-s*p.d, b=c*p.d*tilt;
      const x=p.x*c-p.z*s-(u+a)*.5, y=depth(p)*tilt-(p.y+p.h)*up-(v+b)*.5;
      face(x+a,y+b,u,v,0,p.h*up,p.front);
      face(s>0?x+u:x,s>0?y+v:y,a,b,0,p.h*up,p.side);
      face(x,y,u,v,a,b,p.top);
    }
  }
  function glow(x,y,z,r,color) {
    const px=x*c-z*s,py=(x*s+z*c)*tilt-y*up;
    const halo=g.createRadialGradient(px,py,0,px,py,r);
    halo.addColorStop(0,color);
    halo.addColorStop(1,'transparent');
    g.fillStyle=halo;
    g.fillRect(px-r,py-r,2*r,2*r);
  }
  g.globalCompositeOperation='lighter';
  glow(0,4.91,.13,1.68,fort?'#ffac52bb':'#37faffb0');
  for(const side of [-1,1]){
    glow(side*3.94,1.59,2,.96,fort?'#ff9a399c':'#1fdfffaa');
    glow(side*1.38,1.21,1.38,.84,'#ffaf38a6');
  }
  if(!fort)glow(.2,3.32,3.45,.72,'#fff097bd');
  g.fillStyle=fort?'#ffca74':'#a7fbff';
  for(let i=0;i<19;i++) {
    const x=Math.cos(i*2.4)*6.45,y=-.4-Math.sin(i*2.4)*4.52;
    const r=i%4===0?.17:.068;
    g.fillRect(x-r,y-r*.21,r*2,r*.42);
    g.fillRect(x-r*.21,y-r,r*.42,r*2);
  }
  g.globalCompositeOperation='source-over';
}

function skyline(fort) {
  const peaks=(color,base,amp)=>{
    let d='M0 600';
    for(let i=0;i<52;i++) {
      const y=base+amp*Math.sin(i*.55+base)+Math.cos(4*i)*21;
      d+='V'+Math.round(y)+'h21';
    }
    return '<path fill="'+color+'" d="'+d+'V600Z"/>';
  };
  const clouds=Array.from({length:13},(_,i)=>{
    const x=i*93%1150-98,y=62+(i*113)%328,scale=(6+i%6)/10;
    return '<path transform="translate('+x+' '+y+') scale('+scale+')" opacity="'+(.22+i%4*.12)+'" d="M0 31h28V15h32V0h41v18h25v13h36v10H0ZM-17 47h54v5h-54z"/>';
  }).join('');
  return `<svg class="ba-sky" viewBox="0 0 1000 600" preserveAspectRatio="none" fill="${fort?'#ffcf93':'#fff'}" aria-hidden="true">
    ${clouds}${peaks(fort?'#ba5473':'#409bb9',416,54)}${peaks(fort?'#703c65':'#156792',470,48)}
    <path fill="${fort?'#492e5a':'#175382'}" d="M0 490H1000V600H0Z"/>
    <path opacity=".28" d="M278 498h155v3H278zM32 540h211v5H32zM772 511h125v4H772z"/>
  </svg>`;
}

// İşletme bağlantısı olmadan açılan önizlemede iki örnek takım seçilebilir.
const trainingTeams=['Fried Chiko','Chicken Rice Crush'];
function trainingPair(brand,swap) {
  const linked=brand.slug!=='nfc';
  const team=linked?brand.name:trainingTeams[swap?1:0];
  const opponent=trainingTeams.find(name=>name.toLowerCase()!==team.toLowerCase());
  return {team,opponent,linked};
}

// Tatbikatta oda puanına, sunucuya veya kalıcı mülkiyete yazılmaz.
// Eksenel altıgen koordinatları. Ortadaki beş maden daha değerli.
function campaign({team,opponent}) {
  const cells=[];
  for(let r=-2;r<=2;r++) for(let q=-2;q<=2;q++) {
    if(Math.abs(q+r)>2)continue;
    const home=!r && Math.abs(q)===2;
    cells.push({q,r,home,owner:home?(q<0?1:2):0,points:!q?2:1});
  }
  function choices(owner) {
    return cells.filter(c=>!c.owner && cells.some(t=>t.owner===owner &&
      Math.max(Math.abs(c.q-t.q),Math.abs(c.r-t.r),Math.abs(c.q+c.r-t.q-t.r))===1));
  }
  const game={cells,team,opponent,turn:0,done:false,choices,
    score(id){return cells.reduce((n,c)=>n+(c.owner===id?c.points:0),0)},
    move(i) {
      if(game.done || !choices(1).includes(cells[i])) return false;
      game.advance=cells[i];
      game.advance.owner=1;
      const rank=c=>c.points*10-Math.abs(c.q)-Math.abs(c.r);
      const bot=choices(2).sort((a,b)=>rank(b)-rank(a))[0];
      game.response=bot;
      if(bot)bot.owner=2;
      game.turn++;
      game.done=game.turn===7 || !choices(1).length || !choices(2).length;
      return true;
    }
  };
  return game;
}

function battleHTML(b) {
  const us=b.score(1), them=b.score(2);
  const label=b.done?(us===them?'Berabere':us>them?'Zafer senin!':'Rakip kazandı'):'Hamle '+(b.turn+1)+' / 7';
  const open=b.choices(1);
  const board=b.cells.map((c,i)=>{
    const play=!b.done && open.includes(c);
    const who=c.owner===1?'Senin':c.owner===2?'Rakip':'Boş';
    const name=c.home?'kale':c.points===2?'maden':'ova';
    const x=50+(c.q+c.r*.5)*19.5, y=50+c.r*18;
    return `<button class="ba-region land${c.owner}${c===b.advance||c===b.response?' ba-claim':''}" data-region="${i}" style="left:${x}%;top:${y}%" ${play?'':'disabled'}
      aria-label="${i+1}. bölge, ${who} · ${name}, ${c.points} puan">
      ${c.home?'<svg viewBox="0 0 32 32" width="56%" aria-hidden="true"><path fill="#162849" d="M1 14h30v16H1z"/><path fill="#fff4d3" d="M2 8h3v3h3V8h3v8h10V8h3v3h3V8h3v19H2z"/><path fill="#ffa32a" d="M12 4h9v6h-7v6h-2z"/><path fill="#182548" d="M13 21h6v7h-6zM5 15h3v5H5zm19 0h3v5h-3z"/></svg>':
          c.points===2?'<b>◆</b>':play?'+':c.owner?icon('flag'):
          '<svg aria-hidden="true" width="53%" viewBox="0 0 28 20"><path fill="#28575d" d="M0 18h28v2H0zM4 6h6v4h3v7H1v-7h3zM16 2h7v5h3v9H13V7h3z"/><path fill="#a3cd97" d="M4 6h6v4H4zm12-4h7v5h-7z"/></svg>'}
    </button>`;
  }).join('');
  return `<section class="ba-battle">
    <div class="ba-war-info">
      <button data-page="">${icon('back')} Lobi</button>
      <small>TEK KİŞİLİK TATBİKAT</small>
      <h2>Dünya Fethi</h2>
      <div class="ba-front" role="status">
        <div><span><small>SEN</small>${esc(b.team)}</span><strong>${us}</strong></div>
        <div><span><small>BOT</small>${esc(b.opponent)}</span><strong>${them}</strong></div>
        <strong>${label}</strong>
      </div>
      ${b.done?'<button class="gold" data-hub="train">Tekrar oyna</button>':
        '<p>Sınırındaki parlak bir bölgeye dokun. Bot da bir bölge alacak.</p><p>◆ Maden 2 puan · Ova 1 puan</p>'}
    </div>
    <div class="ba-atlas">${board}</div>
  </section>`;
}

// Natural Earth 1:110m land (public domain). 2592 × 1152, 180°B–180°D,
// 85°K–75°G. Satır başına kıyı sayısı, sonra batıdan doğuya 7 bitlik
// farklar. İlk baytın üst biti açıksa ikinci bayt düşük 7 biti taşır.
function frontierField() {
  const SEA=12;
  const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const coastSpans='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';
  // İlk 28 bölgenin kayıt anahtarlarını koru. Şehirler en yakın uygun kuru arsada.
  const capitals=[
    ['Anadolu',33,39],['Avrupa',8,49],['Kuzey',20,65],['İberya',-5,39],
    ['Atlas',-6,26],['Nil',30,24],['Kongo',21,-3],['Güney Afrika',25,-27],
    ['Arabistan',47,23],['Hindistan',78,21],['Orta Asya',68,46],['Sibirya',105,63],
    ['Çin',111,35],['Japonya',139,36],['Hindiçin',102,15],['Borneo',114,0],
    ['Avustralya',134,-25],['Yeni Zelanda',172,-42],['Alaska',-151,65],['Kanada',-101,55],
    ['Batı Amerika',-115,39],['Doğu Amerika',-81,36],['Meksika',-102,22],['Andlar',-75,-9],
    ['Amazon',-54,-6],['Patagonya',-69,-46],['Grönland',-44,72],['Brezilya',-47,-23],
    ['İstanbul',29.06,40.94],['İzmir',27.1,38.4],['Antalya',30.7,36.9],['Adana',35.3,37],
    ['Trabzon',39.7,41],['Diyarbakır',40.2,37.9],['Van',43.4,38.5],['Samsun',37.12,41.22],
    ['Londra',-0.1,51.5],['Edinburgh',-3.2,56],['Dublin',-6.3,53.3],['Reykjavik',-21.9,64.1],
    ['Oslo',10.8,59.9],['Stockholm',18.1,59.34],['Helsinki',24.9,60.2],['Kopenhag',12.6,55.7],
    ['Paris',2.4,48.9],['Bordeaux',-0.6,44.8],['Madrid',-3.7,41.22],['Lizbon',-9.1,38.7],
    ['Barselona',2.2,41.4],['Roma',12.5,41.9],['Milano',9.2,45.5],['Amsterdam',4.9,52.4],
    ['Berlin',13.4,52.5],['Prag',14.4,50.1],['Varşova',21,52.2],['Viyana',16.63,49.48],
    ['Budapeşte',19.41,48.37],['Belgrad',20.73,46.01],['Atina',23.7,38],['Bükreş',25.8,45.24],
    ['Kiev',30.5,50.5],['Minsk',27.6,53.9],['Riga',24.1,57],['Moskova',37.6,55.8],
    ['St. Petersburg',30.3,59.9],['Kazan',49.1,55.8],['Volgograd',44.5,48.7],['Tiflis',44.8,41.7],
    ['Bakü',49.9,40.4],['Şam',36.3,33.5],['Kudüs',35.2,31.28],['Bağdat',44.4,33.3],
    ['Tahran',51.4,35.7],['Meşhed',59.6,36.3],['Cidde',39.2,21.5],['Dubai',55.3,25.2],
    ['Maskat',58.4,23.6],['Sana',44.2,15.4],['Kabil',69.2,34.5],['Karaçi',67,24.9],
    ['Lahor',74.4,31.5],['Taşkent',69.2,41.3],['Almatı',76.9,43.2],['Astana',71.4,51.2],
    ['Aşkabat',58.4,38.51],['Yekaterinburg',60.6,56.8],['Omsk',73.4,55],['Novosibirsk',82.9,55],
    ['İrkutsk',104.3,52.3],['Yakutsk',129.7,62],['Vladivostok',131.9,43.1],['Ulan Batur',106.9,47.9],
    ['Yeni Delhi',76.77,28.72],['Mumbai',72.9,19.1],['Bengaluru',77.6,13],['Kalküta',88.16,22.53],
    ['Katmandu',85.3,27.7],['Kolombo',79.9,6.9],['Dakka',90.66,23.85],['Lhasa',91.1,29.7],
    ['Urumçi',87.6,43.8],['Pekin',116.4,39.9],['Harbin',126.6,45.8],['Şanghay',121.28,30.24],
    ['Çengdu',104.1,30.6],['Wuhan',114.69,31.77],['Hong Kong',114.2,22.3],['Taipei',121.5,25],
    ['Seul',127,37.6],['Osaka',135.5,34.7],['Sapporo',141.4,43.1],['Hanoi',105.8,21],
    ['Bangkok',99.76,13.8],['Yangon',96.2,16.8],['Ho Chi Minh',106.7,10.8],['Kuala Lumpur',101.7,3.1],
    ['Manila',121,14.6],['Davao',125.6,7.1],['Cakarta',106.8,-6.2],['Surabaya',112.7,-7.3],
    ['Medan',98.7,3.6],['Makassar',119.48,-5.1],['Port Moresby',147.2,-9.4],['Darwin',130.8,-12.5],
    ['Perth',115.9,-31.9],['Adelaide',138.6,-34.9],['Melbourne',145,-37.8],['Sidney',151.2,-33.9],
    ['Brisbane',153,-27.5],['Cairns',145.8,-16.9],['Auckland',174.8,-36.9],['Kazablanka',-7.6,33.65],
    ['Cezayir',3,36.8],['Tunus',10.1,36.8],['Trablus',13.16,32.9],['Bingazi',20.17,32.1],
    ['Kahire',32.33,29.76],['Hartum',33.78,15.03],['Dakar',-17.4,14.7],['Bamako',-8,12.6],
    ['Niamey',2.1,13.5],['Abidjan',-4,5.3],['Akra',-0.2,5.6],['Lagos',3.4,6.5],
    ['Abuja',7.5,9.1],['Ndjamena',15.1,12.1],['Yaoundé',11.5,3.9],['Kinşasa',16.01,-4.97],
    ['Luanda',13.2,-8.8],['Addis Ababa',38.8,9],['Mogadişu',45.3,2],['Nairobi',36.8,-1.3],
    ['Kampala',31.56,-0.03],['Darüsselam',39.3,-6.8],['Lusaka',28.3,-15.4],['Harare',31,-17.8],
    ['Windhoek',17.1,-22.6],['Cape Town',18.4,-33.9],['Johannesburg',28,-26.2],['Antananarivo',47.5,-18.9],
    ['Anchorage',-149.9,61.2],['Vancouver',-123.1,49.3],['Calgary',-114.1,51],['Winnipeg',-97.1,49.9],
    ['Toronto',-79.4,43.7],['Montreal',-73.6,45.5],['Halifax',-63.6,44.6],['Seattle',-122.3,47.05],
    ['San Francisco',-122.4,37.8],['Los Angeles',-118.2,34.1],['Phoenix',-112.1,33.4],['Denver',-105,39.7],
    ['Dallas',-96.8,32.8],['Houston',-95.4,29.8],['Chicago',-87.6,41.9],['Minneapolis',-94.48,44.69],
    ['New York',-74,40.7],['Boston',-71.1,42.4],['Washington',-77,38.9],['Atlanta',-84.4,33.8],
    ['Miami',-80.2,25.8],['Havana',-82.33,23.1],['Meksiko',-99.1,19.4],['Monterrey',-100.3,25.7],
    ['Guatemala',-90.5,14.6],['Panama',-79.62,9],['Karakas',-66.9,10.5],['Bogotá',-74.1,4.7],
    ['Quito',-78.5,-0.2],['Lima',-77,-12],['La Paz',-68.1,-16.5],['Santiago',-70.7,-33.4],
    ['Buenos Aires',-58.4,-34.6],['Córdoba',-64.2,-31.4],['Asunción',-57.6,-25.3],['Manaus',-59.62,-4.34],
    ['Brasília',-47.9,-15.8],['Rio de Janeiro',-43.2,-22.9],['Salvador',-38.5,-13],['Recife',-34.9,-8],
    ['Fortaleza',-38.5,-3.7],['Porto Alegre',-51.2,-30]
  ];
  const SCALE=2,FIELD_W=2592*SCALE,FIELD_D=1152*SCALE,TILE=12,STRIDE=TILE+2,GROUND=16;
  const centers=capitals.map(([name,lon,lat])=>[name,
    Math.floor((lon+180)*FIELD_W/360)+.5,Math.floor((85-lat)*FIELD_D/160)+.5]);
  function expandAtlas(changes) {
    const sites=centers.map(([name,x,z])=>[name,x,z,'','',0,0]);
    for(const [i,...state] of changes)sites[i].splice(3,4,...state);
    return sites;
  }
  const PACE={walk:0,run:1,swim:2};

  let shoreline;
  function landRows() {
    if(shoreline)return shoreline;
    const code=atob(coastSpans),rows=[];
    let pos=0;
    for(let z=0;z<FIELD_D/SCALE;z++) {
      const row=new Uint16Array(code.charCodeAt(pos++));
      let x=0;
      for(let i=0;i<row.length;i++) {
        const d=code.charCodeAt(pos++);
        x+=d<128?d:(d-128)*128+code.charCodeAt(pos++);
        row[i]=x*SCALE;
      }
      for(let j=0;j<SCALE;j++)rows.push(row);
    }
    return shoreline=rows;
  }
  // Kıyı dizini ve küçük harita sabit boyutta kalır. Yükseklikler, bitki
  // örtüsü ve çizim tamponları yalnızca yakındaki parçalar için üretilir.
  function fieldHash(x,z) {
    let h=Math.imul(x,374761393)^Math.imul(z,668265263)^123991;
    h=Math.imul(h^(h>>>13),1274126177);
    return (h^(h>>>16))>>>0;
  }
  function hill(x,z,period) {
    const i=Math.floor(x/period),j=Math.floor(z/period);
    const u=x/period-i,v=z/period-j;
    return lerp(lerp(fieldHash(i,j),fieldHash(i+1,j),u),
      lerp(fieldHash(i,j+1),fieldHash(i+1,j+1),u),v)/4294967296;
  }
  function fieldClimate(x,z) {
    x/=SCALE;z/=SCALE;
    if(z<145 || z>1050)return 2;
    if((x>1160 && x<1690 && z>=366 && z<=520) ||
      (x>2112 && x<2316 && z>744 && z<842))return 1;
    return z>524 && z<726?4:0;
  }
  const fieldKey=(x,z)=>Math.floor(z/TILE)*FIELD_W+Math.floor(x/TILE);
  // Yaklaşık boylam/enlem çizgileri. Dağlar için etki yarıçapı ve
  // yükselti, nehirler için yarı genişlik blok cinsinden verilir.
  const features=new Map(),rivers=[];
  function trace(points,radius,peak=0) {
    const path=points.map(([lon,lat])=>[(lon+180)*FIELD_W/360,(85-lat)*FIELD_D/160]);
    if(!peak)rivers.push(path);
    const reach=peak?radius:radius+22;
    for(let i=1;i<path.length;i++) {
      const [x,z]=path[i-1],[u,v]=path[i],dx=u-x,dz=v-z;
      const seg={x,z,dx,dz,inv:1/(dx*dx+dz*dz),radius,peak};
      // Uzun çizgilerde bile her parça yalnızca yakın kesitleri tarar.
      const x0=Math.floor((Math.min(x,u)-reach)/TILE),x1=Math.floor((Math.max(x,u)+reach)/TILE);
      const z0=Math.floor((Math.min(z,v)-reach)/TILE),z1=Math.floor((Math.max(z,v)+reach)/TILE);
      for(let j=z0;j<=z1;j++)for(let k=x0;k<=x1;k++) {
        if(distance(seg,(k+.5)*TILE,(j+.5)*TILE)>reach+TILE*.71)continue;
        const key=fieldKey(k*TILE,j*TILE);
        if(!features.has(key))features.set(key,[]);
        features.get(key).push(seg);
      }
    }
  }
  function distance(s,x,z) {
    const a=x-s.x,b=z-s.z,t=clamp((a*s.dx+b*s.dz)*s.inv,0,1);
    const dx=a-s.dx*t,dz=b-s.dz*t;
    return Math.sqrt(dx*dx+dz*dz);
  }
  trace([[29,37.3],[32,36.9],[34.5,37.6],[36,37.8],[39,38]],14,9); // Toroslar
  trace([[6.6,44.5],[7.2,46],[11,47],[14.6,47.3]],17,11); // Alpler
  trace([[39,43.7],[43,43],[46,42],[48.5,41]],13,10); // Kafkaslar
  trace([[73,35],[77,32],[81,30],[86,28],[90,28],[95,29]],29,15); // Himalayalar
  trace([[-78,4],[-78,-4],[-75,-11],[-70,-18],[-70,-24],[-69,-33],[-72,-42],[-72,-51]],21,13); // Andlar
  trace([[-134,60],[-121,54],[-115,50],[-113,45],[-108,43],[-106,38],[-106,35]],23,11); // Kayalık Dağlar
  trace([[39,14],[38,10],[36,6],[36,1],[37,-3]],17,9); // Doğu Afrika
  trace([[146,-17],[149,-24],[152,-30],[149,-36],[146,-37]],14,7); // Büyük Set Dağları
  trace([[38.4,39.8],[36.8,39.6],[35.6,38.8],[35,39.7],[35.4,40.5],[35.9,42]],1.65); // Kızılırmak
  trace([[33,0],[31.6,5],[30.5,9],[32.5,15.6],[33.9,18],[30.6,19],[32,22],[32.9,24],[32,26],[30.8,29],[31.2,31.7]],2.2); // Nil
  trace([[-74,-4.5],[-72,-3.5],[-69,-4.2],[-65,-3.5],[-60,-3],[-56,-2],[-52,-1.6],[-48.8,0]],3.4); // Amazon
  trace([[-94,47],[-93,44.8],[-90,42],[-91.5,40],[-89.5,37],[-90,35],[-91.5,32],[-90,29],[-89,28.8]],2.3); // Mississippi
  trace([[11.7,49],[14,48.3],[17,48],[19,47],[19,45],[21,44.5],[25,43.7],[28,44.2],[29.8,45.2]],1.9); // Tuna
  trace([[96,33],[99,28],[101,26.6],[104,28.7],[107,29.5],[111,30.7],[114,30.5],[117,29.8],[120,32],[122,31.5]],2.4); // Yangtze
  trace([[79,30],[78,28],[82,25.5],[86,25.5],[89,24],[90,22],[90,21]],2.2); // Ganj
  trace([[25,-11],[26,-6],[25,0],[23,2],[19,2],[17,-1],[15,-4],[12,-6]],2.5); // Kongo
  class FrontierField {
    constructor(sites) {
      this.sites=sites;
      this.rows=landRows();
      this.forts=new Map();
      for(const s of sites) {
        // Aynı 12 blokluk parça iki yakın şehrin eteklerine değebilir.
        for(let z=Math.floor((s.z-15)/TILE);z<=Math.floor((s.z+15)/TILE);z++)
          for(let x=Math.floor((s.x-15)/TILE);x<=Math.floor((s.x+15)/TILE);x++) {
            const key=fieldKey(x*TILE,z*TILE);
            if(!this.forts.has(key))this.forts.set(key,[]);
            this.forts.get(key).push(s);
          }
      }
      // Sadece yerleşimlerin değişen sütunlarını sakla. Yükseklik, çarpışma,
      // harita, kamera ve iki çizici aynı veriyi kullanır.
      this.lots=new Map();
      this.built=new Set();
    }
    settle(site) {
      const x=Math.floor(site.x),z=Math.floor(site.z);
      const at=(i,j)=>this.sample(x+i,z+j);
      const put=(c,patch)=>this.lots.set(c.z*FIELD_W+c.x,{...c,...patch,
        floor:patch.y,water:false,plant:0,tree:false});
      // Beş blok genişliğinde dört kapı. Ortadaki üç şerit birer
      // basamakla araziyi izler, denizle kesiştiği yerde iskele olur.
      for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]])for(let u=-1;u<=1;u++) {
        let y=GROUND;
        for(let t=4;t<=10;t++) {
          const c=at(t*dx+u*dz,t*dz+u*dx);
          y=clamp(Math.round(c.y),y-1,y+1);
          put(c,{y,type:c.water?16:36,c:c.water?'#ae784a':'#e3c590'});
        }
      }
      const dry=fieldClimate(x,z)===1;
      for(let j=-8;j<=8;j++)for(let i=-8;i<=8;i++) {
        const a=Math.max(Math.abs(i),Math.abs(j)),b=Math.min(Math.abs(i),Math.abs(j));
        // Kıyıdaki kulelerin iç köşesinde tek hücrelik su çukuru bırakma.
        if(((a===6 && b===6) || (a===8 && b===2)) && at(i,j).water) {
          put(at(i,j),{y:a===8?14:GROUND,type:3,c:'#939aa5'});
          continue;
        }
        const tower=b>=6 && a>6;
        if(!tower && !(a===7 && b>=3))continue;
        const c=at(i,j);
        const merlon=tower?a!==7 && b!==7:b!==4;
        const outer=tower?c:at(i+(Math.abs(i)===7?Math.sign(i):0),j+(Math.abs(j)===7?Math.sign(j):0));
        const base=Math.max(GROUND,c.y,outer.y),y=base+(tower?6:3)+Number(merlon);
        put(c,{building:tower?'tower':'wall',base,y,gate:b===3?site:null,
          type:dry?36:merlon?3:40,trim:dry?15:40,c:dry?'#c2774c':'#555d70'});
      }
      // Her çeyrekte önce kapıya yakın kuru, az eğimli bir arsa ara.
      // Su üstüne veya dik yamaca ev koyma.
      for(const dx of [-1,1])for(const dz of [-1,1]) {
        plots: for(const offset of [6,9])for(const alongX of [true,false]) {
          const cells=[];
          let base=-Infinity,low=Infinity;
          for(let u=-2;u<=2;u++)for(let v=-1;v<=1;v++) {
            const i=offset+u,j=13+v;
            const c=at(dx*(alongX?i:j),dz*(alongX?j:i));
            cells.push({c,u,v});
            base=Math.max(base,c.y);low=Math.min(low,c.y);
          }
          if(low<14 || base-low>2)continue;
          const roof=fieldClimate(x,z)===2?34:cells[7].c.n%3?15:40;
          for(const {c,u,v} of cells) {
            const chimney=u===1 && v===1;
            put(c,{building:'house',base,y:base+5-Math.abs(v)+Number(chimney)*2,
              type:chimney?3:roof,trim:Math.abs(u)===2?5:u===0?16:36,
              c:roof===15?'#c36046':'#545672'});
          }
          break plots;
        }
      }
    }
    land(x,z) {
      const row=this.rows[z];
      if(!row)return false;
      let i=0;
      while(i<row.length && row[i]<=x)i++;
      return (i&1)!==0;
    }
    sample(x,z) {
      const key=fieldKey(x,z),near=this.forts.get(key);
      let fort;
      if(near)for(const site of near) {
        if(Math.max(Math.abs(x+.5-site.x),Math.abs(z+.5-site.z))<=15){fort=site;break;}
      }
      if(fort) {
        // İlk yaklaşmada üret. settle içindeki doğal zemin okumaları tekrar kurmasın.
        if(!this.built.has(fort)) {
          this.built.add(fort);
          this.settle(fort);
        }
        const lot=this.lots.get(z*FIELD_W+x);
        if(lot)return lot;
      }
      const dx=fort?Math.abs(x+.5-fort.x):Infinity,dz=fort?Math.abs(z+.5-fort.z):Infinity;
      const d=fort?Math.sqrt(dx*dx+dz*dz):Infinity;
      const n=fieldHash(x,z),climate=fieldClimate(x,z);
      const water=d>8 && !this.land(x,z);
      // Kıyıda sığ bir raf oluştur. Komşu parça daha yüklenmese bile aynı
      // sınır sütunları aynı yüksekliği, gölgeyi ve su derinliğini verir.
      let coast=9;
      for(let r=1;r<=8;r*=2) {
        if(this.land(x-r,z)===water || this.land(x+r,z)===water ||
           this.land(x,z-r)===water || this.land(x,z+r)===water) {coast=r;break;}
      }
      if(water) {
        const deep=d<12?1:coast<=2?coast:coast<=4?3:6;
        return {x,z,n,y:SEA+.85,floor:SEA+1-deep,type:4,water:true,c:deep<3?'#22aeae':'#127bad'};
      }
      const broad=hill(x,z,29),fine=hill(x,z,8);
      let relief=0,bank=Infinity;
      const nearby=features.get(key);
      if(nearby) {
        for(const seg of nearby) {
          const r=distance(seg,x+.5,z+.5);
          if(seg.peak)relief=Math.max(relief,seg.peak*(1-r/seg.radius));
          else bank=Math.min(bank,r-seg.radius);
        }
        // Dalgalı kıyı şeridi. Sancak çevresindeki düz alanı kuru tut.
        bank=Math.max(bank+(fine-.5)*1.25,12-d);
        if(bank<0) {
          const shallow=bank>-.85;
          return {x,z,n,y:SEA+.85,floor:SEA-(shallow?0:1),type:4,
            water:true,river:true,c:shallow?'#45c5c4':'#1687af'};
        }
      }
      const ridge=Math.max(0,broad-.5)*18;
      const base=Math.min(13+coast,14+ridge+fine*3);
      const mountain=relief*(.55+.55*fine)*clamp((coast-2)/6,0,1);
      // Kıyıya kavuştuğu yerde de ilk kara basamağı sudan yürüyerek çıkılabilir.
      const coastTop=Math.min(coast<=2?12+coast:base+mountain,13+Math.floor(bank*.8));
      const blend=Math.max(dx,dz)<=6?0:clamp((d-6)/8,0,1);
      // Güney kıyısındaki iki gövde arasından çıkılabilen kaya basamağı.
      const y=x===3165 && z===2227?19:Math.round(lerp(GROUND,coastTop,blend));
      const beach=y<15 && coast<=4;
      const snow=climate===2 || y>=22+Math.min(3,Math.round(relief*.5));
      const rock=beach && broad>.6;
      let type=snow?34:rock?40:beach?4:bank<1.8?(fine<.45?4:3):
        climate===1?(n%4===0?36:4):y>=20?3:1;
      const ring=d>=2.8 && d<=3.45;
      if(d<2.8)type=n%4===0?36:3;
      else if(ring)type=8;
      else if(d<11 && Math.min(dx,dz)<(n%5?1.1:.8) && d<8+n%4)type=36;
      let tree=false;
      if(d>7 && y>=15 && y<23 && type!==3 && type!==36) {
        const grove=hill(x+101,z-59,19);
        const sparse=climate===4?4:2;
        const density=climate===1 || d<14?sparse:grove>.64?sparse+6:grove<.4?0:sparse;
        tree=n%100<density;
        // Yeni ağaçlar sık korularda da komşu gövdelerin geçidini kapatmasın.
        if(tree && n%100>=sparse) {
          for(let j=-2;j<=2 && tree;j++)for(let i=-2;i<=2;i++) {
            if((i || j) && fieldHash(x+i,z+j)%100<n%100){tree=false;break;}
          }
        }
      }
      // Kapıya bakarken yolun üzerinde ağaç tacı kalmasın.
      if(tree && (Math.max(dx,dz)<=6 || (d<=15 && Math.min(dx,dz)<=3)))tree=false;
      const plant=!tree && d>4 && type===1 && n%6===0?(n%7===0?11:n%7===1?12:13):0;
      const c=ring?'#ffce58':type===40?'#586070':type===36?'#d5b875':type===3?'#939aa5':type===4?'#eac77d':
        type===34?'#e1edff':['#79b957','#73b34a','#8dbf5b','#70ad49'][n%4];
      return {x,z,n,y,floor:y,c,type,tree,climate,plant,water:false};
    }
  }
  return {centers,expandAtlas,FrontierField,FIELD_W,FIELD_D,TILE,STRIDE,GROUND,fieldKey,fieldClimate,PACE,rivers};
}

const {centers,expandAtlas,FrontierField,FIELD_W,FIELD_D,TILE,STRIDE,GROUND,fieldKey,fieldClimate,PACE,rivers}=frontierField();
function frontierGear() {
  const KITS=[
    {name:'Akıncı',weapon:'Kılıç',damage:34,interval:520,recovery:350,guarded:10,armor:0},
    {name:'Zırhlı',weapon:'Savaş çekici',damage:38,interval:850,recovery:480,guarded:17,armor:6}
  ];
  // Rütbe yalnız o savaşa ait. Yeni gelenle aynı dövüş değerleri korunur.
  const RANKS=[
    {min:0,name:'Nefer'},
    {min:1,name:'Onbaşı',color:'#f49a58'},
    {min:3,name:'Çavuş',color:'#dcf5ff'},
    {min:6,name:'Yüzbaşı',color:'#ffcf42'}
  ];
  const rankOf=merit=>RANKS.reduce((rank,r)=>merit>=r.min?r:rank,RANKS[0]);
  return {KITS,RANKS,rankOf};
}
const {KITS,RANKS,rankOf}=frontierGear();
const CHART_SCALE=FIELD_W/216;
function frontierBusinesses() {
  return {
    'fried-chiko':['Fried Chiko','#ff5447'],'chicken-rice-crush':['Chicken Rice Crush','#16cfef'],
    'los-bravos':['Los Bravos','#f49922'],springfield:['Springfield','#8de833'],
    eliz:['Eliz','#e970c8'],'durum-max':['Dürüm Max','#b48dff']
  };
}
const realms={...frontierBusinesses(),'@guard':['Muhafız','#fb8a42']};
function bannerInfo(team) {
  if(!team)return ['Tarafsız','#ffe185'];
  if(Object.hasOwn(realms,team))return realms[team];
  let h=0;
  for(const c of team)h=(h*31+c.charCodeAt(0))>>>0;
  return [team.replaceAll('-',' '),['#9afe66','#ff90b2','#c38cff','#20dfb7','#ffb743','#81adff'][h%6]];
}
const fieldDist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const closest=(list,p)=>list.reduce((a,b)=>!a || fieldDist(b,p)<fieldDist(a,p)?b:a,null);
class FrontierTerrain extends FrontierField {
  constructor(sites) {
    super(sites);
    this.tiles=new Map();
  }
  make(x,z) {
    const cells=new Array(STRIDE*STRIDE);
    let i=0;
    for(let j=-1;j<=TILE;j++)for(let k=-1;k<=TILE;k++)cells[i++]=this.sample(x+k,z+j);
    const tile={x,z,cells};
    this.tiles.set(fieldKey(x,z),tile);
    return tile;
  }
  cell(x,z) {
    x=Math.floor(x);z=Math.floor(z);
    const t=this.tiles.get(fieldKey(x,z));
    return t?t.cells[(z-t.z+1)*STRIDE+x-t.x+1]:this.sample(x,z);
  }
  // Sahiplik değişince yalnız 432 × 192 boyutlu haritayı renklendir.
  // Arazinin parça önbelleğine dokunma.
  paper() {
    const cv=document.createElement('canvas');
    cv.width=432;cv.height=192;
    const ctx=cv.getContext('2d');
    ctx.fillStyle='#0c3454';ctx.fillRect(0,0,432,192);
    const step=FIELD_W/432;
    const tints=this.sites.map(s=>s.owner?bannerInfo(s.owner)[1]:null);
    const palette=['#7ab752','#e6bf75','#e0efff',null,'#4fa468'];
    let index=0;
    if(!this.areas) {
      this.areas=new Uint8Array(432*192);
      for(let z=step/2;z<FIELD_D;z+=step)for(let x=step/2;x<FIELD_W;x+=step) {
        if(this.land(x,z)) {
          let best=Infinity;
          for(const s of this.sites) {
            const ds=(s.x-x)**2+(s.z-z)**2;
            if(ds<best){best=ds;this.areas[index]=s.index+1;}
          }
        }
        index++;
      }
    }
    index=0;
    for(let z=0;z<192;z++)for(let x=0;x<432;x++) {
      const area=this.areas[index++]-1;
      if(area<0)continue;
      ctx.fillStyle=tints[area]||palette[fieldClimate(x*step,z*step)];
      ctx.fillRect(x,z,1,1);
    }
    ctx.strokeStyle='#117798';ctx.lineWidth=.9;ctx.lineJoin='round';
    for(const path of rivers) {
      ctx.beginPath();
      for(const [x,z] of path)ctx.lineTo(x/step,z/step);
      ctx.stroke();
    }
    ctx.fillStyle='#e2fdff10';
    for(let i=0;i<432;i+=36)ctx.fillRect(i,0,1,192);
    for(let i=0;i<192;i+=36)ctx.fillRect(0,i,432,1);
    return cv;
  }
}

// Maden Avı'nın atlası ve yedi bileşenli köşe düzeni. Yalnızca üst
// yüzleri ve komşusundan yüksek kalan duvarları oluştur.
const fieldChannels=['top','hor','fog','sunC','light','cloud','shallow','deep'];
// Düşük iki kalite düzeyinde kale ve zemin sabittir. Gölge haritası,
// su, bitki hareketi, lamba ve cevher hesapları bu yüzlerde kullanılmaz.
const LAND_V=`attribute vec3 aP;
attribute vec2 aT,aL;
uniform mat4 uVP,uM;
varying vec2 vT;
varying vec3 vP;
varying float vAO;
void main(){
  vP=(uM*vec4(aP,1.)).xyz;
  vT=aT;
  vAO=aL.x;
  gl_Position=uVP*vec4(vP,1.);
}`;
const LAND_F=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vT;
varying vec3 vP;
varying float vAO;
uniform sampler2D uTex;
uniform vec3 uCam,uLight,uFog;
uniform vec2 uFogR;
void main(){
  vec4 tex=texture2D(uTex,vT);
  if(tex.a<.5)discard;
  vec3 color=tex.rgb*(vAO*uLight*vec3(1.12,1.07,.99));
  float fog=smoothstep(uFogR.x,uFogR.y,length(vP-uCam));
  gl_FragColor=vec4(mix(color,uFog,fog),tex.a);
}`;
const fieldUV=Array.from({length:64},(_,t)=>UV(t));
// Kutu bütünüyle ekranın bir kenarını aşıyorsa çizimi atla. Köşeleri
// tek tek yansıtmak yerine dört kırpma düzleminde kutu yarıçapını ölç.
function fieldInView(t,x,y,z,r,h) {
  const w=t[3]*x+t[7]*y+t[11]*z+t[15];
  for(let i=0;i<2;i++) {
    const d=t[i]*x+t[i+4]*y+t[i+8]*z+t[i+12];
    for(let s=-1;s<=1;s+=2) {
      const span=r*(Math.abs(t[3]+s*t[i])+Math.abs(t[11]+s*t[i+8]))+h*Math.abs(t[7]+s*t[i+4]);
      if(w+s*d+span<-.01)return false;
    }
  }
  return true;
}
const quadOrder=[0,1,2,0,2,3];
function fieldFace(buf,x,y,z,f,tile,light,kind=0,corners=null) {
  const face=FACES[f],uv=fieldUV[tile];
  for(const i of quadOrder) {
    const v=face.c[i],q=face.uv[i];
    buf.push(x+v[0],y+v[1],z+v[2],uv[q[0]*2],uv[1+q[1]*2],
      light*(corners?corners[i]:1),kind);
  }
}

// Sütun başına tek çatı. Cepheyi WebGL ve 2B çizicide aynı katlarla ör.
function facade(c,h) {
  const row=h-c.base;
  if(row<0)return 40;
  if(c.building==='house') {
    if(h===c.y-1)return c.type;
    if(row>=2)return h===c.y-2 && c.type!==3?16:3;
    if(row===1 && c.trim===36)return 23;
    return c.trim;
  }
  if(row===0)return 40;
  if(h===c.y-1)return c.type;
  if(row===2 && c.building==='tower' && (c.x+c.z)%2===0)return 39;
  return row===5 || row===3?c.trim:c.trim===15?36:3;
}

function wallTile(c,h,face) {
  const type=facade(c,h);
  return type===3 && c.building!=='house'?T.ashlar:FACE_T(type,face);
}

// Güneşe dönük üst kenarı aydınlık tut, iç köşelerle duvar diplerini koyulaştır.
// Dört köşeyi bir kez hesapla. Komşu parça yüklü olmasa da aynı pay kullanılır.
function sideLight(out,cells,i,f,h,low) {
  for(let v=0;v<4;v++) {
    const point=FACES[f].c[v];
    const edge=f<2?(point[2]?STRIDE:-STRIDE):(point[0]?1:-1);
    const level=h+point[1],wall=cells[i+edge].floor;
    const floorShade=level===low?.66:level===low+1?.9:1;
    out[v]=floorShade*(wall>level?.64:wall===level?.86:1);
  }
  return out;
}

function fieldMesh(tile) {
  const op=[],wa=[],pl=[],trees=[],cells=tile.cells,ao=[1,1,1,1];
  // Komşu parçaya inen duvar dipleri, otlar ve su da kutuda kalmalı.
  let lowY=Infinity,highY=-Infinity;
  for(const c of cells) {
    lowY=Math.min(lowY,c.floor);
    highY=Math.max(highY,c.water?SEA+1:c.floor+1);
  }
  tile.midY=(lowY+highY)/2;
  tile.halfHeight=(highY-lowY)/2;
  const steps=[1,-1,0,0,STRIDE,-STRIDE],sides=[0,1,4,5];
  for(let dz=1;dz<=TILE;dz++)for(let dx=1;dx<=TILE;dx++) {
    const i=dz*STRIDE+dx,c=cells[i],{x,z,floor:y,type,n}=c;
    // Kenar ve köşeler için 1 hücrelik ortak örnekleme payı.
    for(let v=0;v<4;v++) {
      const point=FACES[2].c[v],a=point[0]?1:-1,b=point[2]?STRIDE:-STRIDE;
      const l=cells[i+a].floor>y,r=cells[i+b].floor>y;
      ao[v]=l && r ? .51 : 1-.18*(l+r)-.11*(cells[i+a+b].floor>y);
    }
    fieldFace(op,x,y-1,z,2,FACE_T(type,2),(.91+.025*(n%5))*(c.tree?.62:1),0,ao);
    for(const f of sides) {
      const low=cells[i+steps[f]].floor;
      for(let h=low;h<y;h++) {
        const material=h===y-1?type:h<y-3?3:type===1 || type===34?2:type;
        const tex=c.building?wallTile(c,h,f):FACE_T(material,f);
        fieldFace(op,x,h,z,f,tex,FACES[f].k,0,sideLight(ao,cells,i+steps[f],f,h,low));
      }
    }
    if(c.water) {
      for(let v=0;v<4;v++) {
        const point=FACES[2].c[v],a=point[0]?1:-1,b=point[2]?STRIDE:-STRIDE;
        const floor=Math.max(y,cells[i+a].floor,cells[i+b].floor,cells[i+a+b].floor);
        ao[v]=floor>SEA?0:.16+.12*(SEA+1-floor);
      }
      fieldFace(wa,x,SEA-.12,z,2,T.water,1,1,ao);
    }
    if(c.tree)trees.push(c);
    if(c.plant) {
      const uv=fieldUV[FACE_T(c.plant,0)],h=c.plant===13?.57:.76;
      for(const dir of [-1,1])for(const v of quadOrder) {
        const dx=v===0 || v===3?-.37:.37;
        pl.push(x+.5+dx,y+(v>=2?h:0),z+.5+dx*dir,uv[dx<0?0:2],
          uv[v>=2?1:3],v>=2?1:.77,v>=2?3:2);
      }
    }
  }
  return {op,wa,pl,trees};
}

// Her ağaç türü için bir tampon paylaşılır. Yaprak katmanlarında yalnız
// dış yüzler kalır. Kıyı palmiyeleri, çamlar ve geniş taçlar farklıdır.
const treeHeight=kind=>kind===4?6:kind===2 || kind===1?5:4;
function treeBlocks(kind,trunkOnly) {
  const voxels=new Map();
  const key=(x,y,z)=>x+8+16*(z+8)+256*y;
  function put(x,y,z,t) {voxels.set(key(x,y,z),{x,y,z,t});}
  const height=treeHeight(kind);
  for(let y=0;y<height;y++)put(0,y,0,kind===3?37:5);
  if(!trunkOnly && kind===3) {
    put(1,1,0,37);put(1,2,0,37);put(-1,2,0,37);
  } else if(!trunkOnly && kind===1) {
    for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0]]) {
      for(let i=1;i<=3;i++)put(i*dx,height-(i===3?1:0),i*dz,6);
      put(dx,height-1,dz,6);
    }
    put(0,height,0,6);
  } else if(!trunkOnly) {
    const rings=kind===2?[2,1,1,0]:[2,2,1];
    for(let j=0;j<rings.length;j++) {
      const r=rings[j];
      for(let z=-r;z<=r;z++)for(let x=-r;x<=r;x++) {
        if(r && Math.abs(x)+Math.abs(z)>r+1)continue;
        put(x,height-1+j,z,6);
      }
    }
  }
  return {voxels,key,height};
}
function treeModel(kind,trunkOnly=false) {
  const op=[],{voxels,key,height}=treeBlocks(kind,trunkOnly);
  for(const {x,y,z,t} of voxels.values())for(let f=0;f<6;f++) {
    const [a,b,c]=FACES[f].n;
    if(voxels.has(key(x+a,y+b,z+c)))continue;
    const tile=kind===2 && f===2 && t===6?T.snowTop:FACE_T(t,f,kind);
    fieldFace(op,x,y,z,f,tile,FACES[f].k*(y<height?.83:1),t===6?-1:0);
  }
  return op;
}

function weaponGlyph(kit) {
  return kit===1?'<svg viewBox="0 0 32 32" aria-hidden="true"><g transform="rotate(42 16 16)"><path fill="#462744" d="M13 7h6v25h-6z"/><path fill="#df8037" d="M14 10h3v20h-3z"/><path fill="#ffcb58" d="M12 28h8v4h-8zM12 13h8v4h-8z"/><path fill="#273451" d="M2 2h28v13H2z"/><path fill="#8299bf" d="M3 3h26v9H3z"/><path fill="#cef6ff" d="M3 2h26v3H3zM2 2h5v12H2zM25 2h5v12h-5z"/><path fill="#fff" d="M2 2h5v3H2zM25 2h5v3h-5z"/><path fill="#ffca50" d="M11 1h10v13H11z"/><path fill="#e85525" d="m16 3 4 4-4 5-4-5z"/></g></svg>':'<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#fff8d7" d="M9 20 23 4l7-2-2 7-16 14Z"/><path fill="#95dcff" d="M10 21 30 2l-2 7-16 14Z"/><path fill="#692c35" d="m2 27 8-9 4 4-9 8Z"/><path fill="#ffd862" d="m3 18 3-3 11 11-3 3ZM1 26l5 5H1Z"/></svg>';
}

function gearHTML(selected) {
  return `<div class="wf-kits">${KITS.map((k,i)=>`
    <button data-kit="${i}" data-page="" aria-pressed="${i===selected}">
      <span class="wf-weapon">${weaponGlyph(i)}</span>
      <span class="wf-kit-name">${k.name}<small>${k.weapon}</small></span>
      <span class="wf-kit-stats">
        <b>${k.damage} hasar · ${(k.interval/1000).toFixed(2).replace('.',',')} sn</b>
        <span>Kalkana ${k.guarded} hasar</span>
        <span>${k.armor?'Zırh −'+k.armor+' hasar':'Zırhsız'}</span>
      </span>
      <span class="wf-equip">${i===selected?'✓ Kuşanıldı':'Kuşan'}</span>
    </button>`).join('')}</div>
    <p>Zırh, kalkanın karşılamadığı her darbeyi hafifletir. İki ekipmanda da kalkanı basılı tutarak önden korunabilirsin.</p>
    <p>Her fetih ve yendiğin her rakip bir puan kazandırır. 1, 3 ve 6 puanda rütben ve omuz nişanın değişir. Rütbe gücünü etkilemez ve savaştan çıkınca sıfırlanır.</p>`;
}

function frontHTML(){
  return `<section class="ba-frontier" aria-label="Dünya Fethi">
    <canvas class="wf-view"></canvas>
    <div class="wf-hud">
      <button class="icon" data-wf="back" aria-label="Fetihten çık">${icon('back')}</button>
      <div class="wf-name"><b></b><div><i></i></div><small></small></div>
      <button data-wf="map" aria-label="Dünya haritası"><canvas width="432" height="192"></canvas></button>
    </div>
    <div class="wf-guide"><div><b>↑</b><strong></strong></div><span></span><i></i></div>
    <div class="wf-call" role="status"></div>
    <div class="wf-impact" role="status" hidden></div>
    <div class="wf-tags"></div>
    <div class="wf-stick"><i></i></div>
    <button data-wf="jump" aria-label="Zıpla" aria-keyshortcuts="J" title="Zıpla (J)">${icon('jump')}</button>
    <button data-wf="guard" aria-pressed="false" aria-label="Kalkanı kaldırmak için basılı tut" aria-keyshortcuts="F" title="Kalkanı kaldırmak için basılı tut (F)">
      <svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#defdff" d="M16 1 29 6v9q0 9-13 16Q3 24 3 15V6Z"/><path fill="#1598c7" d="M16 5 25 8v7q0 7-9 12Q7 22 7 15V8Z"/><path fill="#15579c" d="m16 5 9 3v7q0 7-9 12Z"/><path fill="#ffdb64" d="m16 9 5 6-5 6-5-6Z"/></svg>
    </button>
    <button data-wf="attack" aria-label="Kılıçla saldır">
      ${weaponGlyph(0)}
    </button>
    <div class="wf-chart" hidden>
      <div class="wf-title"><b>Dünya Fethi</b><div class="wf-career"></div><button class="icon" data-wf="voice" aria-label="Sesli duyurular" aria-pressed="true" title="Sesli duyurular">${icon('voice')}</button><button data-wf="close" aria-label="Haritayı kapat" class="icon">${icon('close')}</button></div>
      <canvas width="864" height="384" aria-label="Hedef bölge seç"></canvas>
      <select class="wf-dest" aria-label="Şehir veya bölge seç"></select>
      <strong></strong>
      <div class="wf-map-help">Hedefe dokun · Sancağı 3 sn tut<span class="wf-save" role="status"></span></div>
    </div>
  </section>`;
}

// Tek mono MP3. Ses aralıkları saniye cinsinden, aralarda 100 ms boşluk var.
const frontClips={
  alarm:[0,1.847],win:[1.947,1.475],loss:[3.522,1.640],
  swing:[5.262,.404],slice:[5.766,.355],smash:[6.221,.600],shield:[6.921,.610]
};
const frontLines={
  alarm:'Kalemiz saldırı altında!',win:'Sancağı aldık!',loss:'Kaleyi kaybettik.',safe:'Kale güvende'
};
const urgency={alarm:4,loss:3,win:2,safe:1};
class FrontAudio {
  constructor(front) {
    this.front=front;
    this.snd=front.g.snd;
    this.snd.cave=false;
    this.step=0;
    this.recent={};
    this.button=front.chart.querySelector('[data-wf=voice]');
    this.setVoice(!front.g.quietFront);
    front.g.ambientAt=0;
  }
  setVoice(on) {
    this.front.g.quietFront=!on;
    this.button.setAttribute('aria-pressed',String(on));
    if(!on)this.stopVoice();
  }
  audible() {
    return !document.hidden && this.snd.fx && this.snd.on();
  }
  ambient() {
    const s=this.snd;
    if(!this.audible())return;
    // Yalnız cepheye girildikten sonra çöz. Bağlam yeniden açılırsa tekrar kullan.
    if(!s.frontBank && !s.frontLoading) {
      s.frontLoading=true;
      const bytes=Uint8Array.from(atob(frontAudioMP3),c=>c.charCodeAt(0));
      s.k.ctx.decodeAudioData(bytes.buffer).then(b=>{
        // Bazı mobil çözücüler MP3 başındaki ~46 ms kodlayıcı gecikmesini tutuyor.
        // İlk uyarının bilinen 56 ms ön boşluğuna göre bütün kesitleri hizala.
        const pcm=b.getChannelData(0);
        let i=0;
        while(i<b.sampleRate*.14 && Math.abs(pcm[i])<.03)i++;
        s.frontOffset=clamp(i/b.sampleRate-.056,0,.08);
        s.frontBank=b;
      })
        .catch(()=>{/* MP3 desteği yoksa altyazı ve temel efektler kalır. */});
    }
    const me=this.front.me,water=me.pace===PACE.swim;
    s.amb(water || me.ty<=SEA+1?'wind+sea':'wind',s.fx*(this.voice?.09:water?.4:.26));
  }
  clip(key,volume,rate=1,delay=0) {
    const s=this.snd,c=s.k.ctx;
    const [start,duration]=frontClips[key];
    const source=c.createBufferSource(),gain=c.createGain();
    source.buffer=s.frontBank;
    source.playbackRate.value=rate;
    gain.gain.value=volume*s.fx;
    source.connect(gain).connect(s.out(0));
    source.start(c.currentTime+delay,start+s.frontOffset,duration);
    return source;
  }
  music(factor) {
    const s=this.snd;
    s.mus?.g.gain.setTargetAtTime(s.musVol*factor,s.k.ctx.currentTime,factor===1?.14:.025);
    this.front.g.ambientAt=0;
  }
  stopVoice() {
    if(!this.voice)return;
    this.voice.onended=null;
    this.voice.stop();
    this.voice.disconnect();
    this.voice=null;
    this.music(1);
  }
  say(key) {
    const now=performance.now();
    if(this.front.g.quietFront || !this.audible() || !this.snd.frontBank ||
      now<(this.recent[key]||0) || (this.voice && urgency[key]<=urgency[this.spoken]))return;
    this.stopVoice();
    this.recent[key]=now+(key==='alarm'?5500:3000);
    this.spoken=key;
    this.music(.24);
    const source=this.voice=this.clip(key,.88);
    source.onended=()=>{
      if(this.voice!==source)return;
      source.disconnect();
      this.voice=null;
      this.music(1);
    };
  }
  strike(kit,hit,blocked,incoming=false) {
    if(!this.audible())return;
    const heavy=kit===1,v=this.voice?.24:1;
    if(!this.snd.frontBank) {
      this.snd.play(hit?'break':'hit',blocked?'stone':heavy?'wood':'ore',.46*v);
      return;
    }
    if(!incoming)this.clip('swing',.32*v,heavy?.72:1.12);
    if(hit)this.clip(blocked?'shield':heavy?'smash':'slice',v*(incoming?.47:.39),
      blocked && heavy?.72:1,incoming?0:.065);
  }
  travel(p,x,z,pace,air,back) {
    if(p.air || air || back || p.back) {this.step=0;return;}
    const d=Math.hypot(p.tx-x,p.tz-z);
    if(!d || d>3)return;
    const swim=pace===PACE.swim;
    this.step+=d;
    if(this.step<(swim?2.5:1.9))return;
    this.step=0;
    if(this.voice || !this.audible())return;
    if(swim)this.snd.play('splash','dirt',.18);
    else {
      const type=this.front.cell(x,z).type;
      this.snd.play('step',type===3 || type===40?'stone':type===16?'wood':type===4?'sand':'dirt',.42);
    }
  }
}

class Front {
  constructor(game,view) {
    this.g=game;
    this.el=game.el.panel.querySelector('.ba-frontier');
    this.ticket=view.ticket;
    this.sites=view.sites.map(([name,x,z],index)=>({name,x,z,index}));
    this.terrain=new FrontierTerrain(this.sites);
    this.pending=[];
    this.visible=[];
    this.people=new Map();
    this.meshes=new Map();
    this.keys=new Set();
    const q=s=>this.el.querySelector(s);
    this.small=q('[data-wf=map] canvas');
    this.chart=q('.wf-chart');
    this.big=q('.wf-chart canvas');
    this.picker=q('.wf-dest');
    this.picker.onchange=()=>this.setGoal(this.sites[this.picker.value]);
    this.career=q('.wf-career');
    this.cv=q('.wf-view');
    this.guide=q('.wf-guide');
    this.note=q('.wf-call');
    this.name=q('.wf-name');
    this.tags=q('.wf-tags');
    this.stick=q('.wf-stick');
    this.attack=q('[data-wf=attack]');
    this.shield=q('[data-wf=guard]');
    this.impact=q('.wf-impact');
    this.time=0;
    this.radio=new FrontAudio(this);
    this.sync(view);
    if(this.me.kit===1) {
      this.attack.innerHTML=weaponGlyph(1);
      this.attack.setAttribute('aria-label','Çekiçle saldır');
    }
    this.yaw=this.me.r;
    this.pitch=.36;
    this.name.querySelector('b').textContent=bannerInfo(this.me.team)[0];
    this.el.style.setProperty('--team',bannerInfo(this.me.team)[1]);
    this.bind();
    const start=closest(this.sites,this.me);
    const owned=this.sites.filter(s=>s.owner===this.me.team).length;
    if(!start.threat)this.notify(start.owner===this.me.team?start.name+' · '+owned+' bölge sizde':
      start.name+' · Bayrağı 3 saniye koru',4);
    this.g.snd.play('portal','stone',.65);
  }
  cell(x,z) {return this.terrain.cell(x,z);}
  notify(line,seconds=2) {
    this.note.textContent=line;
    this.expiry=this.time+seconds;
  }
  // Soket açıkken de sunucudan telefona veri akışı durabilir. Boş dünyada
  // 500 ms'de bir gelen iki güncellemeyi kaçırmaya izin ver.
  checkLink(now) {
    if(!this.stalled && this.lastPacket!=null && now-this.lastPacket>1400) {
      this.stalled=true;
      this.clear();
    }
    return !this.stalled;
  }
  sync(v) {
    if(this.packet!==v) {
      this.packet=v;
      const at=performance.now();
      if(!this.checkLink(at)) {
        this.stalled=false;
        this.inputSince=at;
        this.notify('Bağlantı kuruldu',1);
      }
      this.lastPacket=at;
    }
    const territory=v.territory || 'session';
    if(territory!==this.territory) {
      this.territory=territory;
      const badge=this.chart.querySelector('.wf-save');
      badge.dataset.state=territory;
      badge.textContent=({
        ready:'',saving:'Kaydediliyor…',saved:'✓ Bölgeler kaydedildi',
        session:'Takımın fetihleri geçici',error:'Kayıt yok · Fetihler geçici'
      })[territory];
    }
    if(v.kills>this.kills)this.notify('Rakibi yendin · '+v.kills);
    this.kills=v.kills;
    this.radius=v.radius;
    const active=new Set(),previous=this.me?.merit;
    let dealt='',blockedStrike=false,received=0,guarded=true,attacker;
    for(const [id,team,c,x,z,r,hp,back,swing,hit,bot,y,air,pace,guard,protectedSpawn,impact,kit=0,merit=0] of v.units) {
      active.add(id);
      let p=this.people.get(id);
      if(!p) {
        const tag=document.createElement('div');
        this.tags.append(tag);
        p={x,z,y:this.cell(x,z).y,ph:0,tag,id,bot,c,on:1,team};
        this.people.set(id,p);
        if(id===v.ticket)this.me=p;
      }
      if(p===this.me && !!p.back!==!!back)this.clear(false);
      if(p.back && !back) {
        p.stroke=p.flash=undefined;
        p.x=x;p.z=z;p.y=y??this.cell(x,z).y;
        if(p===this.me){this.yaw=r;this.cameraY=p.y;this.boom=null;this.jump=false;}
      }
      // Sıfıra dönen zaman damgaları doğuşta sahte darbe üretmesin.
      if(swing && p.swing!==undefined && swing!==p.swing) {
        p.stroke=this.time;
        const mine=id===this.ticket;
        if(mine)this.radio.strike(kit,!!impact,!!impact?.[2]);
        if(impact && (mine || impact[0]===this.ticket)) {
          const [,amount,blocked]=impact;
          if(!mine) {
            if(!received || !blocked)attacker=kit;
            received+=amount;
            guarded=guarded && !!blocked;
          } else {
            blockedStrike=!!blocked;
            dealt=(blocked?'Kalkan · ':'')+amount+' hasar';
            this.g.pulse(blocked?6:12);
          }
        }
      }
      if(hit && p.hit!==undefined && hit!==p.hit) {
        p.flash=this.time;
        if(p===this.me)this.g.pulse(22);
      }
      if(p===this.me && p.tx!==undefined)this.radio.travel(p,x,z,pace,air,back);
      if(p===this.me && !back && !p.back) {
        if(air && !p.air && y>p.y+.2)this.g.snd.play('jump','stone',.6);
        if(!air && p.air)this.g.snd.play('land','stone',.36);
      }
      if(p===this.me && guard!==p.guard)this.shield.setAttribute('aria-pressed',String(!!guard));
      if(p.merit!==merit)p.rank=rankOf(merit);
      Object.assign(p,{tx:x,tz:z,ty:y,air:!!air,pace,r,hp,back,swing,hit,guard,protectedSpawn,kit,merit});
    }
    if(received)this.radio.strike(attacker,true,guarded,true);
    if(received || dealt) {
      const loss=received?'−'+received+' can':'';
      const defense=guarded?'Kalkan · ':this.me.kit?'Zırh · ':'';
      this.impact.dataset.result=received?(guarded?'guard':'hit'):blockedStrike?'guard':'strike';
      this.impact.textContent=received && dealt?dealt+' / '+loss:received?defense+loss:dealt;
      this.impact.hidden=false;
      this.impactUntil=this.time+.56;
    }
    for(const [id,p] of this.people)if(!active.has(id)) {p.tag.remove();this.people.delete(id);}
    // Tek pakette birden fazla kale değişebilir. Ses ve altyazı aynı olayı izlesin.
    let call;
    const now=this.lastPacket;
    // Durağan savunmayı uzun çizim aralarında gelen dünya paketleriyle
    // yenile. Sekme gizlenince veya bağlantı kesilince komut gönderme.
    if(this.lastGuard && !this.lastX && !this.lastZ && now-this.sent>160 &&
       !document.hidden && !this.g.offline)this.controls(0,now);
    const offer=(key,site)=>{
      if(!call || urgency[key]>urgency[call.key] ||
        (key===call.key && fieldDist(this.me,site)<fieldDist(this.me,call.site)))call={key,site};
    };
    v.sites.forEach(([, , ,owner,claim,progress,contested,occupants],i)=>{
      const site=this.sites[i];
      const threat=owner===this.me.team && !!(claim || contested);
      let allies=0;
      if(occupants)for(const id of occupants)if(this.people.get(id)?.team===this.me.team)allies++;
      if(site.owner!==undefined && site.owner!==owner) {
        if(owner===this.me.team){
          offer('win',site);
          if(this.goal===site)this.goal=null;
        } else if(site.owner===this.me.team)offer('loss',site);
      }
      // Çember sınırında birkaç adım ileri geri yürümek uyarıyı tekrarlamasın.
      if(threat) {
        if(!site.threat && !site.safeAt)offer('alarm',site);
        site.safeAt=0;
      } else if(owner!==this.me.team)site.safeAt=0;
      else if(site.threat)site.safeAt=Math.max(now+900,this.alarm===site?this.holdUntil:0);
      else if(site.safeAt && now>=site.safeAt) {
        site.safeAt=0;
        offer('safe',site);
      }
      Object.assign(site,{owner,claim,progress,contested,threat,allies,enemies:(occupants?.length||0)-allies});
    });
    if(call && !document.hidden) {
      const {key,site}=call;
      if(!this.alarm?.threat || key==='alarm' || now>=this.holdUntil) {
        this.notify(site.name+' · '+frontLines[key],2.5);
        if(key==='alarm'){this.alarm=site;this.holdUntil=now+1900;}
        if(key==='loss' && this.alarm===site && this.radio.spoken==='alarm')this.radio.stopVoice();
        if(key!=='safe')this.radio.say(key);
      }
    }
    if(previous!==this.me.merit) {
      const {merit,rank,kit}=this.me,next=RANKS.find(r=>r.min>merit);
      const progress=next?next.name+' için '+merit+'/'+next.min+' puan':'En yüksek rütbe';
      this.career.innerHTML=KITS[kit].name+' · '+rank.name+'<span>'+progress+'</span>';
      if(previous!==undefined && rankOf(previous)!==rank) {
        const event=this.expiry>this.time && this.note.textContent?' · '+this.note.textContent:'';
        this.notify(rank.name+' oldun'+event,2.6);
      }
    }
  }
  send(action,extra={}) {
    const ctx=this.g.ctx;
    (ctx.sendQuiet||ctx.send).call(ctx,action,{seed:this.g.seed,ticket:this.ticket,...extra});
  }
  clear(stop=true) {
    // Sekme gizlenince bir sonraki kare gelmeyebilir. Son hareketi
    // sunucuda da durdur, diğer oyuncular basılı bir kılıç görmesin.
    if(stop && !this.g.offline && (this.lastX || this.lastZ || this.lastAttack || this.lastGuard || this.jumpSent))
      this.send('frontMove',{x:0,z:0,yaw:this.yaw,run:false,attack:false,guard:false,jump:false});
    this.lastX=this.lastZ=0;
    this.lastAttack=this.lastGuard=this.jumpSent=false;
    this.move=this.turn=this.strike=this.jumper=this.guardPointer=null;
    this.tap=this.jump=false;
    this.keys.clear();
    this.stick.style.transform='';
    this.stick.firstChild.style.transform='';
    this.attack.classList.remove('held');
    this.sent=null;
  }
  bind() {
    const root=this.el;
    root.onclick=e=>{
      const cmd=e.target.closest('button')?.dataset.wf;
      if(cmd==='voice')this.radio.setVoice(this.g.quietFront);
      if(cmd==='back')this.send('frontLeave');
      if(cmd==='map'||cmd==='close')this.toggleMap();
    };
    this.big.onclick=e=>{
      const r=this.big.getBoundingClientRect();
      this.setGoal(closest(this.sites,{x:(e.clientX-r.left)*FIELD_W/r.width,z:(e.clientY-r.top)*FIELD_D/r.height}));
    };
    root.onpointerdown=e=>{
      if(!this.chart.hidden || this.me.back || e.button!==0 || document.hidden ||
        this.g.offline || !this.checkLink(performance.now()) ||
        (e.timeStamp && (e.timeStamp<this.g.resumedAt || e.timeStamp<this.inputSince)))return;
      const button=e.target.closest('button');
      if(button?.dataset.wf==='jump') {
        if(this.jumper!=null || this.me.back || this.me.air)return;
        this.jumper=e.pointerId;
        this.jump=true;
      } else if(button===this.shield) {
        if(this.guardPointer!=null)return;
        this.guardPointer=e.pointerId;
      } else if(button===this.attack) {
        if(this.strike!=null)return;
        this.strike=e.pointerId;
        this.attack.classList.add('held');
        this.tap=true;
      } else if(button)return;
      else if(e.clientX<innerWidth*.46 && !this.move) {
        const rect=this.stick.getBoundingClientRect();
        this.move={id:e.pointerId,x:e.clientX,y:e.clientY,u:0,v:0};
        this.stick.style.transform='translate('+(e.clientX-rect.left-rect.width/2)+'px,'+(e.clientY-rect.top-rect.height/2)+'px)';
      } else if(!this.turn)this.turn={id:e.pointerId,x:e.clientX,y:e.clientY};
      else return;
      root.setPointerCapture(e.pointerId);
      e.preventDefault();
    };
    root.onpointermove=e=>{
      const j=this.move,l=this.turn;
      if(j?.id===e.pointerId) {
        const x=e.clientX-j.x,y=e.clientY-j.y,d=Math.max(34,Math.hypot(x,y));
        j.u=x/d;j.v=-y/d;
        // Tam yürüyüş 34 px. Eşikte küçük titremeler hızı değiştirmesin.
        j.run=d>=(j.run?40:48);
        this.stick.firstChild.style.transform='translate('+j.u*32+'px,'+(-j.v*32)+'px)';
      }
      if(l?.id===e.pointerId) {
        this.yaw-=(e.clientX-l.x)*.007*this.g.opts.sense/100;
        this.pitch=clamp(this.pitch+(e.clientY-l.y)*.004,.22,.99);
        l.x=e.clientX;l.y=e.clientY;
      }
    };
    root.onpointerup=root.onpointercancel=root.onlostpointercapture=e=>{
      if(e.pointerId===this.move?.id) {
        this.move=null;
        this.stick.style.transform=this.stick.firstChild.style.transform='';
        // Sonraki kare gecikse de sancağın önünde dur. Diğer parmağın
        // tuttuğu kalkanı veya saldırıyı kesmeden yönü güncelle.
        if(!this.g.offline && (this.lastX || this.lastZ)) {
          this.sent=null;
          this.controls(0,performance.now());
        }
      }
      if(e.pointerId===this.turn?.id)this.turn=null;
      if(e.pointerId===this.jumper) {
        if(e.type!=='pointerup')this.jump=false;
        this.jumper=null;
      }
      if(e.pointerId===this.guardPointer) {
        this.guardPointer=null;
        if(this.lastGuard && !this.g.offline)this.controls(0,performance.now());
      }
      if(e.pointerId===this.strike) {
        if(e.type!=='pointerup')this.tap=false;
        this.strike=null;
        this.attack.classList.remove('held');
      }
    };
  }
  key(e) {
    const k=e.key.toLowerCase();
    if(e.type==='keyup'){ this.keys.delete(k);return; }
    if(e.repeat && !this.keys.has(k))return;
    if(k==='escape'||k==='m') {
      if(!e.repeat)this.toggleMap();
      return;
    }
    if(!this.chart.hidden || this.me.back || this.g.offline || !this.checkLink(performance.now()) ||
       (e.timeStamp && e.timeStamp<this.inputSince))return;
    if(k==='j') {
      if(!e.repeat && !this.me.back && !this.me.air)this.jump=true;
      e.preventDefault();
      return;
    }
    if(['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown',' ','shift','f'].includes(k)) {
      this.keys.add(k);
      if(k===' ' && !e.repeat)this.tap=true;
      e.preventDefault();
    }
  }
  setGoal(site) {
    if(!site)return;
    this.goal=site;
    this.toggleMap();
    this.notify('Hedef · '+site.name);
  }
  toggleMap() {
    this.clear();
    this.chart.hidden=!this.chart.hidden;
    if(!this.chart.hidden && this.picker) {
      const list=this.sites.map(s=>({s,d:Math.round(fieldDist(this.me,s))}));
      const group=(label,items)=>{
        const g=document.createElement('optgroup');
        g.label=label;
        for(const {s,d} of items)g.append(new Option(s.name+' · '+d+' m',s.index));
        return g;
      };
      const title=new Option('Hedef seç · '+list.length+' bölge','');
      title.disabled=title.selected=true;
      this.picker.replaceChildren(title,group('Yakındaki hedefler',list.sort((a,b)=>a.d-b.d).slice(0,8)),
        group('Tüm şehirler ve bölgeler',list.sort((a,b)=>a.s.name.localeCompare(b.s.name,'tr'))));
    }
    this.mapAt=0;
  }
  controls(dt,now) {
    if(!this.checkLink(now) || this.me.back)return;
    const has=k=>Number(this.keys.has(k));
    this.yaw+=dt*2.5*(has('arrowleft')-has('arrowright'));
    const u=(this.move?.u||0)+has('d')-has('a');
    const v=(this.move?.v||0)+has('w')-has('s')+has('arrowup')-has('arrowdown');
    const x=v*Math.sin(this.yaw)-u*Math.cos(this.yaw),z=v*Math.cos(this.yaw)+u*Math.sin(this.yaw);
    const guard=this.guardPointer!=null || !!has('f');
    const run=!guard && !!(this.move?.run || has('shift'));
    const attack=!guard && (this.tap || this.strike!=null || !!has(' '));
    // Dövüşte kamera yönünü koru. Yakındaki bir rakip arkaya döndürmesin.
    const yaw=guard || attack || !(x || z)?this.yaw:Math.atan2(x,z);
    // Sunucu 420 ms sonra girişi bırakır. Uzun karelerde 100 ms ile
    // sınırlanan animasyon saati yerine gerçek kare zamanını kullan.
    if(this.jump || this.sent==null || guard!==this.lastGuard ||
      ((x || z || attack || guard) && now-this.sent>160) || (now-this.sent>50 &&
      (this.jumpSent || this.tap || run!==this.lastRun || x!==this.lastX || z!==this.lastZ || yaw!==this.lastYaw || attack!==this.lastAttack))) {
      this.send('frontMove',{x,z,yaw,attack,guard,run,jump:!!this.jump});
      this.lastRun=run;
      this.lastGuard=guard;
      this.jumpSent=this.jump;
      this.jump=false;
      this.sent=now;
      this.lastX=x;this.lastZ=z;this.lastYaw=yaw;this.lastAttack=attack;
      this.tap=false;
    }
  }
  map(cv,large) {
    const g=cv.getContext('2d'),k=cv.width/216;
    g.setTransform(k,0,0,k,0,0);
    g.imageSmoothingEnabled=false;
    const factor=large?1/CHART_SCALE:4;
    const ox=large?0:108-this.me.x*factor,oz=large?0:48-this.me.z*factor;
    if(large) {
      const key=this.sites.map(s=>s.owner).join('|');
      if(key!==this.ink) {
        this.ink=key;
        this.paper=this.terrain.paper();
      }
      g.drawImage(this.paper,0,0,216,96);
    } else {
      // 54 × 24 blok. Kaydırılan küçük harita sadece yüklenmiş
      // parçaları okur, hareket ederken bütün dünyayı taramaz.
      g.fillStyle='#123551';g.fillRect(0,0,216,96);
      for(const tile of this.terrain.tiles.values()) {
        const x=tile.x*factor+ox,z=tile.z*factor+oz;
        if(x>216 || z>96 || x+TILE*factor<0 || z+TILE*factor<0)continue;
        for(let j=1;j<=TILE;j++)for(let i=1;i<=TILE;i++) {
          const c=tile.cells[j*STRIDE+i];
          g.fillStyle=c.tree?'#235533':c.c;
          g.fillRect(Math.floor(x)+(i-1)*factor,Math.floor(z)+(j-1)*factor,factor,factor);
        }
      }
      g.fillStyle='#07193238';g.fillRect(0,0,216,96);
    }
    for(const s of this.sites) {
      const x=s.x*factor+ox,z=s.z*factor+oz;
      if(!large && (x< -16 || z< -16 || x>232 || z>112))continue;
      const r=large?.74:4,edge=large?.36:.8;
      if(!large) {
        g.strokeStyle=bannerInfo(s.owner)[1];g.lineWidth=1.6;
        g.beginPath();g.arc(x,z,this.radius*factor,0,TAU);g.stroke();
      }
      g.fillStyle='#142036';
      g.fillRect(x-r-edge,z-r-edge,2*(r+edge),2*(r+edge));
      g.fillStyle=bannerInfo(s.owner)[1];
      g.fillRect(x-r,z-r,r*2,r*2);
      if(s===this.goal) {
        g.strokeStyle='white';
        g.lineWidth=large?.65:2;
        g.beginPath();g.arc(x,z,large?3.5:8,0,TAU);g.stroke();
      }
    }
    for(const p of this.people.values())if(!p.back && p!==this.me) {
      g.fillStyle=p.team===this.me.team?'#7ffffa':'#fa3e42';
      g.beginPath();g.arc(p.x*factor+ox,p.z*factor+oz,large?1.45:4,0,TAU);g.fill();
    }
    // Oyuncu noktaları ilerleme halkasını kapatmasın. Sınır rengi
    // mevcut sahibin, canlı halka ise fetih veya savunmanın rengidir.
    for(const site of this.sites) {
      if(!site.contested && !site.claim)continue;
      const x=site.x*factor+ox,z=site.z*factor+oz;
      if(!large && (x< -18 || z< -18 || x>234 || z>114))continue;
      const radius=large?4.3:this.radius*factor+2;
      const color=site.threat?'#ff624d':site.contested?'#ffcf47':site.claim===this.me.team?'#48ffd3':'#ff9751';
      g.lineWidth=large?2:4;
      g.strokeStyle='#08192b';
      g.beginPath();g.arc(x,z,radius,0,TAU);g.stroke();
      g.lineWidth=large?1.2:2.5;
      g.strokeStyle=color;
      g.globalAlpha=site.contested?1:.48;
      g.stroke();
      g.globalAlpha=1;
      if(site.progress) {
        g.strokeStyle=site.contested?'white':color;
        g.beginPath();g.arc(x,z,radius,-TAU/4,TAU*(site.progress/100-.25));g.stroke();
      }
    }
    g.save();
    g.translate(this.me.x*factor+ox,this.me.z*factor+oz);
    if(!large)g.scale(2,2);
    g.rotate(Math.PI-this.yaw);
    g.fillStyle='white';g.strokeStyle='#092234';g.lineWidth=1;
    g.beginPath();g.moveTo(0,-5);g.lineTo(3,3);g.lineTo(0,2);g.lineTo(-3,3);g.closePath();
    g.stroke();g.fill();
    g.restore();
  }
  hud() {
    const me=this.me,near=closest(this.sites,me);
    const distance=fieldDist(me,near);
    const inside=distance<=this.radius;
    // Yakındaki savunmayı göster, tehdit geçince seçilen rotaya dön.
    const defend=near.threat && distance<=this.radius+24;
    const dest=defend || (inside && near.owner!==me.team)?near:
      this.goal||closest(this.sites.filter(s=>s.owner!==me.team),me)||near;
    const owned=this.sites.filter(s=>s.owner===me.team).length;
    const delta=fieldDist(dest,me);
    const arrow=this.guide.querySelector('b');
    arrow.style.transform='rotate('+(this.yaw-Math.atan2(dest.x-me.x,dest.z-me.z))+'rad)';
    arrow.style.visibility=delta<this.radius?'hidden':'visible';
    this.guide.querySelector('strong').textContent=dest.name+(delta>this.radius?' · '+Math.ceil(delta)+' m':'');
    const state=dest.threat?'defend':dest.contested?'contest':dest.claim===me.team?'capture':'';
    if(state!==this.guideState) {
      this.guideState=state;
      if(state)this.guide.dataset.state=state;
      else delete this.guide.dataset.state;
    }
    const status=dest.contested?(dest.threat?'Savun':'Çekişme')+' · '+dest.allies+'–'+dest.enemies:
      dest.threat?'Savun · %'+dest.progress:
      dest.claim?(dest.claim===me.team?'Fetih · %':'Rakip · %')+dest.progress:bannerInfo(dest.owner)[0];
    this.guide.querySelector('span').textContent=status;
    this.guide.querySelector('i').style.width=dest.progress+'%';
    const pace=me.back || me.air?'':me.pace===PACE.swim?'YÜZ':me.pace===PACE.run?'KOŞ':'';
    if(pace!==this.shownPace) {
      this.shownPace=pace;
      if(pace)this.stick.dataset.pace=pace;
      else delete this.stick.dataset.pace;
    }
    this.name.querySelector('i').style.width=me.hp+'%';
    const health=me.protectedSpawn?'Koruma':me.guard?'Kalkan':owned+' bölge';
    this.name.querySelector('small').textContent=me.hp+' can · '+health;
    if(!this.impact.hidden && this.time>=this.impactUntil)this.impact.hidden=true;
    this.el.classList.toggle('hurt',!this.g.reduced && this.time-me.flash<.18);
    if(this.time>this.expiry && this.note.textContent)this.note.textContent='';
    if(me.back)this.notify('Yeniden doğuş · '+Math.ceil(me.back/1000),.15);
    if(this.g.offline || this.stalled)this.notify('Bağlantı bekleniyor…',.25);
    if(this.time>=(this.mapAt||0)) {
      this.mapAt=this.time+.14;
      this.map(this.small,false);
      if(!this.chart.hidden) {
        this.map(this.big,true);
        const scores=new Map();
        for(const s of this.sites)if(s.owner)scores.set(s.owner,(scores.get(s.owner)||0)+1);
        const list=Array.from(scores).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([id,n])=>bannerInfo(id)[0]+' '+n);
        this.chart.querySelector('strong').textContent=list.join('  ·  ')||this.sites.length+' tarafsız bölge';
      }
    }
  }
  // Baş hizasından kameraya kadar yalnız ışının kestiği sütunları dolaş.
  // Su yüzeyi saydamdır. Eğik çizimde kameranın arkasındaki kesiti de hesaba kat.
  obscured(p,cx,cy,cz,top) {
    const dx=cx-p.x,dz=cz-p.z,y=p.y+1.74,dy=cy-y;
    const sx=Math.sign(dx),sz=Math.sign(dz);
    let x=Math.floor(p.x),z=Math.floor(p.z),t=0;
    while(t<1) {
      const tx=dx?(x+(sx>0?1:0)-p.x)/dx:Infinity;
      const tz=dz?(z+(sz>0?1:0)-p.z)/dz:Infinity;
      const end=Math.min(tx,tz,1);
      const c=this.cell(x,z);
      if(!c.water && (top?top(c):c.floor)>y+dy*(dy<0?end:t))return true;
      if(tx<=tz)x+=sx;
      if(tz<=tx)z+=sz;
      t=end;
    }
    return false;
  }
  tag(p,x,y,cam) {
    if(p===this.me || p.back || x<0 || x>this.g.vw || y<0 || y>this.g.vh || fieldDist(this.me,p)>21 ||
       (cam && this.obscured(p,cam.cx,cam.cy,cam.cz))) {
      p.tag.hidden=true;return;
    }
    p.tag.hidden=false;
    p.tag.style.left=x+'px';p.tag.style.top=y+'px';
    p.tag.style.borderBottomColor=p.team===this.me.team?'#43eebe':'#ff645b';
    if(!p.tag.firstChild)p.tag.append(document.createElement('span'),document.createElement('strong'));
    const name=p.protectedSpawn?'Koruma':p.guard?'Kalkan':bannerInfo(p.team)[0];
    if(p.tag.firstChild.textContent!==name)p.tag.firstChild.textContent=name;
    if(p.tag.lastChild.textContent!==String(p.hp))p.tag.lastChild.textContent=p.hp;
  }
  releaseTile(tile) {
    const X=this.g.X;
    if(X) {
      voxFree(X,tile.op);
      voxFree(X,tile.pl);
      voxFree(X,tile.wa);
    }
    this.terrain.tiles.delete(fieldKey(tile.x,tile.z));
  }
  loadTile(x,z) {
    const tile=this.terrain.make(x,z),X=this.g.X;
    if(X) {
      const mesh=fieldMesh(tile);
      tile.op=voxBuf(X,mesh.op);
      tile.wa=voxBuf(X,mesh.wa);
      tile.pl=voxBuf(X,mesh.pl);
      tile.trees=mesh.trees;
      if(Math.hypot(x+TILE/2-this.me.x,z+TILE/2-this.me.z)<35)this.newShade=true;
    }
    return tile;
  }
  stream() {
    const p=this.me,game=this.g,tiles=this.terrain.tiles;
    const range=game.X?Math.min(game.opts.range,[0,28,36,46,60][game.level]):21;
    const key=fieldKey(p.x,p.z);
    if(this.regionKey!==key || this.range!==range) {
      this.regionKey=key;this.range=range;
      const x0=Math.floor(p.x/TILE)*TILE,z0=Math.floor(p.z/TILE)*TILE;
      const radius=range+TILE*1.8;
      const extent=Math.ceil(radius/TILE);
      this.pending.length=0;
      // Bir parçalık bırakma payı, sınırda geri dönünce tekrarlı yüklemeyi önler.
      for(const tile of tiles.values()) {
        if(Math.hypot(tile.x-x0,tile.z-z0)>radius+TILE)this.releaseTile(tile);
      }
      for(let dz=-extent;dz<=extent;dz++)for(let dx=-extent;dx<=extent;dx++) {
        const x=x0+dx*TILE,z=z0+dz*TILE;
        if(x<0 || z<0 || x>=FIELD_W || z>=FIELD_D || Math.hypot(dx,dz)*TILE>radius)continue;
        if(!tiles.has(fieldKey(x,z)))this.pending.push({x,z,d:Math.hypot(x+TILE/2-p.x,z+TILE/2-p.z)});
      }
      this.pending.sort((a,b)=>b.d-a.d);
    }
    // Yakın çevreden başla. Ön yükleme kuyruğunu tek karede tüketme.
    const deadline=performance.now()+2.5;
    let count=0;
    while(this.pending.length) {
      const next=this.pending[this.pending.length-1];
      if(next.d>13 && count && (count>=4 || performance.now()>=deadline))break;
      this.pending.pop();
      this.loadTile(next.x,next.z);
      count++;
    }
    const edge=this.pending[this.pending.length-1];
    this.far=edge?clamp(edge.d-10,11,range):range;
  }
  drawLand(X,f,E,drift) {
    const gl=X.gl,prog=X.vox,u=prog.u,m=this.g.mats;
    gl.useProgram(prog.p);
    X.cur=prog;X.lastBuf=null;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D,this.g.tex);
    gl.uniform1i(u.uTex,0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D,X.shd?.tex || this.g.tex);
    gl.uniform1i(u.uShd,1);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D,this.g.cloudTex);
    gl.uniform1i(u.uCloudMask,2);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniformMatrix4fv(u.uLVP,false,X.shd?.VP || IDM);
    shadowSet(X,true);
    gl.uniformMatrix4fv(u.uVP,false,m.VP);
    gl.uniform3f(u.uCam,f.cx,f.cy,f.cz);
    gl.uniform3fv(u.uSun,SUN);
    gl.uniform3fv(u.uSky,E.top);
    gl.uniform3fv(u.uShallow,E.shallow);
    gl.uniform3fv(u.uDeep,E.deep);
    gl.uniform3fv(u.uLight,E.light);
    gl.uniform3fv(u.uFog,E.fog);
    gl.uniform2f(u.uFogR,this.far*.52,this.far);
    gl.uniform4f(u.uLamp,0,0,0,0);
    gl.uniform3fv(u.uAim,norm3([this.me.x-f.cx,this.me.y+1.68-f.cy,this.me.z-f.cz]));
    gl.uniform4f(u.uCloud,E.cloud[0],E.cloud[1],E.cloud[2],drift);
    gl.uniform3f(u.uTint,1,1,1);
    gl.uniform1f(u.uDetail,this.g.level>=3?1:0);
    gl.uniform1f(u.uWater,0);
    gl.uniform1f(u.uTime,this.g.reduced?0:this.time);
    gl.uniform1f(u.uAlpha,1);
    gl.uniform1f(u.uCut,.5);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    gl.frontFace(gl.CCW);
    if(this.g.level<3 && this.landPass===undefined) {
      try {
        const vox=X.mkProg(LAND_V,LAND_F,['aP','aT','aL']);
        for(const shader of gl.getAttachedShaders(vox.p) || [])gl.deleteShader(shader);
        this.landPass={gl,vox};
      } catch {
        // Bu sürücü ek programı derleyemezse hazır blok programıyla devam et.
        this.landPass=null;
      }
    }
    const pass=this.g.level<3 && this.landPass;
    if(pass) {
      const land=pass.vox.u;
      gl.useProgram(pass.vox.p);
      pass.lastBuf=null;
      gl.uniformMatrix4fv(land.uVP,false,m.VP);
      gl.uniform3f(land.uCam,f.cx,f.cy,f.cz);
      gl.uniform3fv(land.uLight,E.light);
      gl.uniform3fv(land.uFog,E.fog);
      gl.uniform2f(land.uFogR,this.far*.52,this.far);
      gl.uniform1i(land.uTex,0);
    }
    for(const t of this.visible)if(t.landVisible)voxDraw(pass || X,t.op);
    if(pass)gl.useProgram(prog.p);
    // Arazi ekran dışında olsa bile ağacın tepesi görünebilir.
    for(const t of this.visible)for(const tree of t.trees) {
      const x=tree.x+.5-f.cx,z=tree.z+.5-f.cz;
      const forward=x*this.fx+z*this.fz;
      if(forward< -3 || x*x+z*z>this.far*this.far ||
         !fieldInView(f.VP,tree.x+.5,tree.y+4,tree.z+.5,3.6,4.2))continue;
      const view=this.treeView(tree,f.cx,f.cy,f.cz);
      if(!view)continue;
      M.set(m.a,tree.x,tree.y,tree.z);
      voxDraw(X,this.treeMesh(tree,view===1),m.a);
    }
    gl.disable(gl.CULL_FACE);
    for(const t of this.visible)if(t.landVisible && t.d<32)voxDraw(X,t.pl);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.uniform1f(u.uCut,0);
    gl.uniform1f(u.uWater,1);
    gl.uniform1f(u.uAlpha,.85);
    for(const t of this.visible)if(t.landVisible)voxDraw(X,t.wa);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.uniform1f(u.uWater,0);
  }
  treeKind(tree) {
    return tree.climate===1?3:tree.climate===4 && tree.y<=15?1:tree.climate;
  }
  treeMesh(tree,trunkOnly=false) {
    const kind=this.treeKind(tree);
    return this.mesh((trunkOnly?'trunk':'tree')+kind,()=>voxBuf(this.g.X,treeModel(kind,trunkOnly)));
  }
  shadows(X,w,h) {
    const p=this.me,m=this.g.mats;
    X.shdOff=this.g.level<3;
    if(X.shdOff) {this.sunAt=null;return;}
    if(this.sunAt && fieldDist(p,this.sunAt)<6 && (!this.newShade || this.time-this.sunAt.t<.32))return;
    if(!shadowBegin(X,SUN,p.x,p.y,p.z,33,58))return;
    this.sunAt={x:p.x,z:p.z,t:this.time};
    this.newShade=false;
    for(const tile of this.terrain.tiles.values()) {
      if(Math.hypot(tile.x+TILE/2-p.x,tile.z+TILE/2-p.z)>44)continue;
      shadowCast(X,tile.op);
      for(const tree of tile.trees) {
        M.set(m.a,tree.x,tree.y,tree.z);
        shadowCast(X,this.treeMesh(tree),m.a);
      }
    }
    for(const site of this.sites)if(fieldDist(site,p)<40) {
      M.set(m.a,site.x,GROUND,site.z);
      shadowCast(X,this.structure('keep'),m.a);
    }
    shadowEnd(X,w,h);
  }
  mesh(key,build) {
    if(!this.meshes.has(key))this.meshes.set(key,build());
    return this.meshes.get(key);
  }
  // Kıyı ve tepelerde her kapı kendi tabanından yükselir. Eşit yükseklik
  // dizileri aynı tamponu kullanır. Bayrak rengi değişince geometri kalır.
  gateProfile(site) {
    if(!site.gates) {
      const panels=[];
      for(const a of [-1,1])for(const b of [-1,1])for(const swap of [false,true]) {
        const u=3*a,v=7*b;
        const base=this.cell(site.x+(swap?v:u),site.z+(swap?u:v)).base;
        panels.push({u,v,swap,rise:base-GROUND});
      }
      site.gates={panels,key:'standards:'+panels.map(p=>p.rise).join(',')};
    }
    return site.gates;
  }
  structure(kind,site) {
    const gates=kind==='standards'?this.gateProfile(site):null;
    return this.mesh(gates?gates.key:kind,()=>{
      const mb=new MB('lit'),stone=C('#677693',0),light=C('#bac7cd',0),gold=C('#ffc435',.15);
      if(kind==='keep') {
        mb.box(-.85,0,-.85,.85,.33,.85,stone);
        mb.box(-.6,.33,-.6,.6,.54,.6,light);
        mb.box(-.07,.54,-.07,.07,4,.07,C('#663e2b',0));
        mb.box(-.13,4,-.13,.13,4.25,.13,gold);
        for(const x of [-1,1])for(const z of [-1,1]) {
          const a=x*2.08,b=z*2.08;
          mb.box(a-.32,-.01,b-.32,a+.32,.58,b+.32,stone);
          mb.box(a-.4,.58,b-.4,a+.4,.75,b+.4,light);
          mb.box(a-.15,.75,b-.15,a+.15,1.05,b+.15,gold);
        }
      } else if(kind==='standards') {
        // İç ve dış cepheye bakan sekiz flama tek tamponu paylaşır.
        const cloth=C('#f7fcff',1),hem=C('#69709b',1),ink=C('#343451',1);
        for(const {u,v,swap,rise} of gates.panels) {
          const panel=(half,y,h,tint,depth=.52)=>{
            y+=rise;
            if(swap)mb.box(v-depth,y,u-half,v+depth,y+h,u+half,tint);
            else mb.box(u-half,y,v-depth,u+half,y+h,v+depth,tint);
          };
          panel(.46,1.36,2.06,ink);
          panel(.37,1.4,1.86,cloth,.54);
          panel(.29,1.17,.23,cloth);
          panel(.14,1.03,.14,hem);
          panel(.49,3.26,.16,hem,.55);
          for(let i=-2;i<=2;i++)panel(.27-Math.abs(i)*.1,2.28+i*.14,.14,ink,.56);
        }
      } else if(kind==='banner') {
        const ink=C('#32344e',1),fold=C('#94a5c4',1),silk=C('#ffffff',1);
        mb.box(0,2.67,-.07,1.54,3.92,.07,ink);
        mb.box(.14,2.76,-.08,1.48,3.85,.08,silk);
        mb.box(1.38,2.61,-.09,1.6,3.74,.09,fold);
        for(const y of [2.61,3.27])mb.box(1.6,y,-.07,1.94,y+.45,.07,silk);
        for(let j=-2;j<=2;j++) {
          const w=.37-Math.abs(j)*.13;
          mb.box(.77-w,3.23+j*.14,-.1,.77+w,3.37+j*.14,.1,ink);
        }
        mb.box(.68,3.21,-.11,.86,3.39,.11,silk);
      } else if(kind==='shield') {
        const steel=C('#b6edff',.08),blue=C('#186491',0),rim=C('#214065',0);
        // Sol ele bağlı, aşağı doğru daralan katmanlı kalkan.
        mb.box(-.46,.86,.29,-.32,1.19,.55,rim);
        for(const [w,y,h] of [[.41,1.24,.14],[.49,.78,.46],[.37,.66,.12],[.23,.54,.12],[.1,.46,.08]]) {
          mb.box(-.29-w,y,.54,-.29+w,y+h,.64,steel);
          if(w>.1)mb.box(-.29-w+.07,y+.005,.51,-.29+w-.07,y+h-.005,.68,blue);
        }
        for(const y of [.82,1.14])mb.box(-.68,y,.48,-.6,y+.08,.52,gold);
        mb.box(-.46,.92,.68,-.12,1.06,.71,gold);
        mb.box(-.36,.82,.71,-.22,1.16,.74,gold);
      } else if(kind==='coat') {
        const iron=C('#526488',0),edge=C('#aac8e8',0);
        mb.box(-.286,.72,-.16,.286,1.33,.16,iron);
        mb.box(-.31,.74,-.18,.31,.82,.18,gold);
        for(const x of [-.39,.39]) {
          mb.box(x-.15,1.18,-.18,x+.15,1.4,.18,iron);
          mb.box(x-.13,1.37,-.16,x+.13,1.44,.16,edge);
        }
      } else if(kind==='badge') {
        for(const x of [-.39,.39])mb.box(x-.11,1.23,-.19,x+.11,1.35,.19,C('#ffffff',.2));
      } else if(kind==='hammer') {
        const iron=C('#5f7199',0),edge=C('#c2e2ff',.05);
        mb.box(-.06,-.16,-.06,.06,1.03,.06,C('#963f2c',0));
        mb.box(-.09,-.16,-.09,.09,-.05,.09,gold);
        mb.box(-.08,.66,-.08,.08,.77,.08,gold);
        mb.box(-.17,.78,-.38,.17,1.17,.38,iron);
        for(const z of [-.36,.36])mb.box(-.2,.75,z-.07,.2,1.2,z+.07,edge);
        mb.box(-.19,.77,-.1,.19,1.18,.1,gold);
        mb.box(-.21,.89,-.07,.21,1.05,.07,C('#f95326',.25));
      } else if(kind==='blade') {
        mb.box(-.05,-.12,-.05,.05,.27,.05,C('#66402c',0));
        mb.box(-.24,.18,-.065,.24,.28,.065,gold);
        mb.box(-.085,.28,-.04,.085,1.36,.04,C('#b9fbff',.35));
        mb.box(-.04,1.36,-.04,.04,1.47,.04,C('#ffffff',.4));
      } else if(kind==='team')mb.box(-.305,.97,-.19,.305,1.2,.19,C('#ffffff',1));
      else mb.box(-.39,0,-.31,.39,.018,.31,C('#344336',0));
      return mb.build(this.g.X);
    });
  }
  // Oyuncudan kameraya uzanan doğru parçasının sütuna ilk girdiği
  // yatay uzaklık. Köşeler ve gövdeye bitişik ilk blok da hesaba katılır.
  entry(x,z,r,limit) {
    const dx=this.me.x-x,dz=this.me.z-z;
    const ax=(dx-r)*this.invX,bx=(dx+r)*this.invX;
    const az=(dz-r)*this.invZ,bz=(dz+r)*this.invZ;
    const near=Math.max(0,Math.min(ax,bx),Math.min(az,bz));
    return near<=Math.min(limit,Math.max(ax,bx),Math.max(az,bz))?near:Infinity;
  }
  camera(aspect) {
    const p=this.me,sx=Math.sin(this.yaw),sz=Math.cos(this.yaw);
    this.fx=sx;this.fz=sz;
    this.invX=1/(sx || 1e-12);this.invZ=1/(sz || 1e-12);
    const full=aspect<1?6.7:5.6,slope=Math.tan(this.pitch);
    const endX=p.x-sx*full,endZ=p.z-sz*full;
    const y0=p.y+1.25,aimY=Math.max(y0,this.cameraY+1.68);
    let limit=full;
    const maxX=Math.floor(Math.max(p.x,endX)+.12),maxZ=Math.floor(Math.max(p.z,endZ)+.12);
    for(let z=Math.floor(Math.min(p.z,endZ)-.12);z<=maxZ;z++)
      for(let x=Math.floor(Math.min(p.x,endX)-.12);x<=maxX;x++) {
        const d=this.entry(x+.5,z+.5,.62,limit);
        if(d<limit && this.cell(x,z).y+.12>y0+d*slope)limit=d;
      }
    // Duvarla araya anında gir, yol açıldığında yavaşça geri çekil.
    const elapsed=this.time-this.cameraAt;
    this.cameraAt=this.time;
    const dist=this.boom=Math.min(limit,this.boom==null || this.g.reduced?full:
      lerp(this.boom,full,1-Math.exp(-elapsed*7)));
    const near=1-dist/full,lead=Math.max(0,1-dist/3)*1.18;
    this.distance=dist;
    return {cx:p.x-sx*dist,cy:aimY+dist*slope+near*3.65,cz:p.z-sz*dist,
      tx:p.x+sx*lead,ty:aimY,tz:p.z+sz*lead};
  }
  treeView(tree,cx,cy,cz) {
    // 0 gizli, 1 yalnız gövde, 2 tam ağaç. Öndeki gövdeyi korurken
    // kamera ile karakter arasına sarkan dalları ayrı ele al.
    const x=tree.x+.5,z=tree.z+.5;
    if(Math.abs((x-cx)*this.fz-(z-cz)*this.fx)>5.5)return 2;
    const kind=this.treeKind(tree),height=treeHeight(kind);
    const bottom=this.me.y+1.25,top=tree.y+height;
    const d=this.entry(x,z,.58,this.distance);
    const rise=(cy-bottom)/Math.max(.001,this.distance);
    if(d!==Infinity && bottom+d*rise<top+.25 && cy>tree.y)return 0;
    const crown=this.entry(x,z,kind===1?3.7:kind===3?1.7:2.7,this.distance);
    if(crown===Infinity || bottom+crown*rise>top+3.2)return 2;
    const last=Math.min(this.distance,(this.me.x-x)*this.fx+(this.me.z-z)*this.fz+4);
    return bottom+last*rise>=top-(kind===3?3.2:1.2)?1:2;
  }
  // Aynı iklim ızgarasında gök, ufuk, ışık ve iki su tonunu birlikte geçir.
  // Durağan bir kamerada renkleri tekrar hesaplama. Maden Avı paleti sabit kalır.
  atmosphere(x,z) {
    if(!this.sky) {
      const E=this.sky={};
      for(const name of fieldChannels)E[name]=new Float32Array(3);
      E.cloudT=E.cloud;
      E.day={...DAY,sunC:E.sunC};
    }
    const E=this.sky;
    if(x===E.x && z===E.z)return E;
    E.x=x;E.z=z;
    const span=16,i=Math.floor(x/span)*span,j=Math.floor(z/span)*span;
    const a=fieldClimate(i,j),b=fieldClimate(i+span,j);
    const c=fieldClimate(i,j+span),d=fieldClimate(i+span,j+span);
    const region=a===b && a===c && a===d?a:-1;
    if(region>=0 && E.region===region)return E;
    E.region=region;
    const u=(x-i)/span,v=(z-j)/span;
    for(const name of fieldChannels)for(let k=0;k<3;k++) {
      const l=lerp(ENV[a][name][k],ENV[b][name][k],u);
      const r=lerp(ENV[c][name][k],ENV[d][name][k],u);
      E[name][k]=lerp(l,r,v);
    }
    // Karda ve açık renkli kumda güneş alan yüzlerin desenini koru.
    const ice=lerp(lerp(+(a===2),+(b===2),u),lerp(+(c===2),+(d===2),u),v);
    for(let k=0;k<3;k++)E.light[k]*=.94-.09*ice;
    return E;
  }
  drawGL(){
    const game=this.g,X=game.X,gl=X.gl,m=game.mats,p=this.me;
    const [w,h,aspect]=game.resize(),E=this.atmosphere(p.x,p.z);
    const {cx,cy,cz,tx,ty,tz}=this.camera(aspect);
    const sx=this.fx,sz=this.fz;
    const fov=aspect<1?1.19:1.05;
    M.persp(m.P,fov,aspect,.08,180);
    M.look(m.V,cx,cy,cz,tx,ty,tz);
    M.mul(m.VP,m.P,m.V);
    const f={VP:m.VP,V:m.V,fov,asp:aspect,shift:0,cx,cy,cz,sun:SUN,fog:E.fog,top:E.top,hor:E.hor,
      sunVis:SUN,lx:0,ly:-200,lz:0,lampC:[0,0,0]};
    this.shadows(X,w,h);
    gl.viewport(0,0,w,h);
    gl.clearColor(...E.fog,1);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.DEPTH_TEST);gl.depthMask(false);
    drawSky(X,f,E.day);
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);
    this.visible.length=0;
    for(const tile of this.terrain.tiles.values()) {
      const dx=tile.x+TILE/2-cx,dz=tile.z+TILE/2-cz;
      const forward=dx*sx+dz*sz;
      tile.d=Math.hypot(dx,dz);
      if(tile.d>this.far+10 || forward< -13 || Math.abs(dx*sz-dz*sx)>(forward+19)*aspect+11)continue;
      tile.landVisible=fieldInView(m.VP,tile.x+TILE/2,tile.midY,tile.z+TILE/2,TILE/2+.1,tile.halfHeight+.1);
      this.visible.push(tile);
    }
    const drift=cloudOffset(this.time,game.reduced);
    useProg(X,X.lit,f,E.day);
    gl.uniform2f(X.lit.u.uFogR,48,102);
    const left=Math.round((cx-drift-16)/128)*128+drift,top=Math.round((cz-16)/128)*128;
    for(let dz=-128;dz<=128;dz+=128)for(let dx=-128;dx<=128;dx+=128) {
      const x=left+dx,z=top+dz;
      if((x-cx)*sx+(z-cz)*sz< -82)continue;
      M.set(m.a,x,0,z,0);
      drawMesh(X,game.clouds,m.a,E.cloudT);
    }
    gl.uniform2f(X.lit.u.uFogR,this.far*.55,this.far);
    for(const s of this.sites) {
      const ahead=(s.x-p.x)*sx+(s.z-p.z)*sz;
      if(fieldDist(s,p)>this.far || ahead< -12)continue;
      M.set(m.a,s.x,GROUND,s.z,0);
      drawMesh(X,this.structure('standards',s),m.a,hexRGB(bannerInfo(s.owner)[1]));
      if(ahead<-.85)continue;
      drawMesh(X,this.structure('keep'),m.a);
      M.set(m.a,s.x,GROUND,s.z,this.yaw+Math.PI+(game.reduced?0:.12*Math.sin(this.time*3)));
      drawMesh(X,this.structure('banner'),m.a,hexRGB(bannerInfo(s.owner)[1]));
    }
    // Tek geçişte siluete ince gök ışığı ver. Ayakları zemine gölgeyle bağla.
    gl.uniform4f(X.lit.u.uRim,.59,.79,1,.18);
    for(const a of this.people.values()) {
      if(a.back || fieldDist(a,p)>29) {a.tag.hidden=true;continue;}
      const floor=this.cell(a.x,a.z).y;
      if(!fieldInView(m.VP,a.x,a.y+1,a.z,2.5,2.5+Math.abs(a.y-floor))) {a.tag.hidden=true;continue;}
      gl.uniform3f(X.lit.u.uAO,a.y,1.15,.28);
      if(!(a.f&8)) {
        M.set(m.a,a.x,floor+.035,a.z,a.r);
        drawMesh(X,this.structure('shadow'),m.a);
      }
      const body=game.drawChar(X,a,a.id,a===p,false,this.structure(a.kit?'hammer':'blade'));
      if(a.kit)drawMesh(X,this.structure('coat'),body);
      if(a.rank.color)drawMesh(X,this.structure('badge'),body,hexRGB(a.rank.color));
      drawMesh(X,this.structure('team'),body,hexRGB(bannerInfo(a.team)[1]));
      if(a.guard)drawMesh(X,this.structure('shield'),body);
      const t=m.VP,y=a.y+2.33;
      const d=t[3]*a.x+t[7]*y+t[11]*a.z+t[15];
      if(d<=.1)a.tag.hidden=true;
      else this.tag(a,game.vw*(1+(t[0]*a.x+t[4]*y+t[8]*a.z+t[12])/d)/2,
        game.vh*(1-(t[1]*a.x+t[5]*y+t[9]*a.z+t[13])/d)/2,f);
    }
    // Saydam su en son çizilmeli ki yüzücünün bacakları su altında kalsın.
    this.drawLand(X,f,E,drift);
  }
  drawCPU() {
    // WebGL yoksa aynı alanı eğik izdüşümle çiz.
    const cv=this.cv,w=this.g.vw,h=this.g.vh,p=this.me;
    if(cv.width!==w || cv.height!==h){cv.width=w;cv.height=h;}
    const g=cv.getContext('2d'),k=Math.min(w/10,h/9),sn=Math.sin(this.yaw),cs=Math.cos(this.yaw);
    const tilt=Math.sin(.37+this.pitch*.6),lift=Math.sqrt(1-tilt*tilt);
    const depth=(x,z)=>sn*(x-p.x)+cs*(z-p.z);
    const project=(x,z,y)=>[w*.5+k*(sn*(z-p.z)-cs*(x-p.x)),h*.58-k*(tilt*depth(x,z)+lift*(y-this.cameraY))];
    // 2B eğik görünüşte oyuncunun arkasındaki duvar ve yamaçları kes.
    // İz düşümü ayak hizasının altına düşsün, öndeki kapı görünür kalsın.
    const ground=Math.ceil(this.cell(p.x,p.z).y);
    const top=c=>{
      if(c.y<=ground)return c.y;
      const back=-depth(c.x+.5,c.z+.5);
      if(back<.5)return c.y;
      return Math.min(c.y,ground+Math.floor(.7*tilt*back/lift));
    };
    const objects=[];
    const rect=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b);};
    rect(0,0,w,h,'#137db0');
    const range=Math.ceil(Math.max(w,h)/k*.82)+4;
    for(let z=Math.max(0,Math.floor(p.z)-range);z<Math.min(FIELD_D,p.z+range);z++)
      for(let x=Math.max(0,Math.floor(p.x)-range);x<Math.min(FIELD_W,p.x+range);x++) {
        const cell=this.cell(x,z);
        const [u,v]=project(x+.5,z+.5,top(cell));
        if(u<-k || u>w+k || v<-(cell.building?10:1)*k || v>h+3*k)continue;
        objects.push({cell,d:depth(x+.5,z+.5),u,v});
      }
    objects.sort((a,b)=>b.d-a.d);
    const upright=[];
    // Aynı atlası eğik izdüşümde de kullan. Tam sütun duvarı,
    // basamakların arasından deniz renginin görünmesini önler.
    g.imageSmoothingEnabled=false;
    const sx=-cs*k,sy=-sn*tilt*k,zx=sn*k,zy=-cs*tilt*k;
    const atlas=this.g.atlasCv;
    const paint=(t,x,y,w,h)=>g.drawImage(atlas,(t%8)*16,(t>>3)*16,16,16,x,y,w,h);
    for(const {cell:c,d,u,v} of objects) {
      const tx=u-(sx+zx)/2,ty=v-(sy+zy)/2;
      if(!c.water) {
        const side=FACE_T(c.type,0),vertical=k*lift;
        const wall=(x,y,du,dv,drop)=>{
          if(drop<=0)return;
          g.setTransform(du,dv,0,vertical,x,y);
          for(let j=0;j<drop;j++) {
            const tile=c.building?wallTile(c,top(c)-1-j,0):j===0?side:c.type===1?T.dirt:T.stone;
            paint(tile,-.01,j,1.02,1.02);
          }
          rect(0,0,1,drop,'#111c3348');
        };
        const w=sn>0?0:1,h=cs>0?0:1;
        wall(tx+w*sx,ty+w*sy,zx,zy,top(c)-top(this.cell(c.x+w*2-1,c.z)));
        wall(tx+h*zx,ty+h*zy,sx,sy,top(c)-top(this.cell(c.x,c.z+h*2-1)));
      }
      g.setTransform(sx,sy,zx,zy,tx,ty);
      if(c.water)rect(-.02,-.02,1.04,1.04,c.c);
      else paint(FACE_T(c.type,2),-.015,-.015,1.03,1.03);
      if(c.gate)rect(.12,.12,.76,.76,bannerInfo(c.gate.owner)[1]);
      g.resetTransform();
      if(c.plant)paint(FACE_T(c.plant,0),u-k*.23,v-k*.41,k*.46,k*.46);
      if(c.tree && !(d<0 && d> -4 && Math.abs(u-w/2)<k*.95))upright.push({d,u,v,tree:c});
      if(c.water && c.n%5===1)rect(u,v,k*.31,2,'#38b6ce');
    }
    for(const site of this.sites) {
      const [u,v]=project(site.x,site.z,GROUND);
      if(depth(site.x,site.z)>=-.85)upright.push({site,d:depth(site.x,site.z),u,v});
    }
    for(const a of this.people.values()) {
      a.tag.hidden=true;
      if(a.back)continue;
      const [u,v]=project(a.x,a.z,a.y);
      upright.push({a,d:depth(a.x,a.z)-.32,u,v});
    }
    for(const {site,tree,u,v,a} of upright.sort((a,b)=>b.d-a.d)) {
      if(u< -2*k||u>w+2*k||v<0||v>h+4*k)continue;
      if(a && a!==p && this.obscured(a,a.x-sn*range,a.y+1.74+range*tilt/lift,a.z-cs*range,top))continue;
      g.save();g.translate(u,v);g.scale(k,k);
      if(tree) {
        rect(-.64,-.15,1.28,.3,'#09243448');
        if(tree.climate===1) {
          paint(T.cactus,-.18,-1.5,.36,1.5);
          paint(T.cactus,.14,-1,.34,.45);
          paint(T.cactusTop,-.18,-1.58,.36,.16);
        } else {
          const leaf=FACE_T(6,0,tree.climate);
          paint(T.logSide,-.16,-1,.32,1);
          paint(leaf,-.76,-1.45,1.52,.88);
          rect(-.76,-1.45,1.52,.88,'#06202c40');
          paint(leaf,-.54,-1.92,1.08,.89);
          paint(tree.climate===2?T.snowTop:leaf,-.38,-2.1,.76,.42);
        }
      } else if(site) {
        rect(-.65,-.26,1.3,.48,'#535e70');rect(-.48,-.4,.96,.28,'#bfcad4');
        rect(-.07,-3,.14,2.7,'#693d24');
        rect(0,-2.85,1.5,.86,bannerInfo(site.owner)[1]);rect(-.13,-3.12,.26,.26,'#ffcc42');
      } else {
        const st=styleOf(a.c),step=a.walk?.14*Math.sin(a.ph*2):0;
        if(a.f&8) {
          rect(-.62,-.07,1.24,.14,'#b8fbffb0');
          g.translate(0,.62);
        } else {
          const shadow=Math.max(0,a.y-this.cell(a.x,a.z).y)*lift;
          rect(-.58,shadow-.14,1.16,.3,'#06202c56');
          rect(-.27,-.65,.24,.66+step,st.pants);rect(.03,-.65,.24,.66-step,st.pants);
        }
        rect(-.44,-1.25,.88,.57,st.skin);rect(-.32,-1.3,.64,.75,st.hex);
        if(a.kit) {
          rect(-.49,-1.36,.98,.28,'#a3c9ec');
          rect(-.34,-1.27,.68,.66,'#526488');
          rect(-.34,-.69,.68,.09,'#ffbc49');
        }
        if(a.rank.color)for(const x of [-.49,.28])rect(x,-1.25,.21,.14,a.rank.color);
        rect(-.32,-.99,.64,.27,bannerInfo(a.team)[1]);
        rect(-.34,-1.88,.68,.65,st.hairC);
        if(Math.cos(a.r-this.yaw)<0) {
          rect(-.34,-1.69,.68,.46,st.skin);
          for(const x of [-.21,.12])rect(x,-1.6,.09,.12,'#241831');
        }
        if(a.guard) {
          const left=Math.cos(a.r-this.yaw)<0?-.22:-.57;
          rect(left-.36,-1.3,.72,.63,'#caf3ff');
          rect(left-.21,-.67,.42,.13,'#caf3ff');
          rect(left-.3,-1.24,.6,.51,'#186491');
          rect(left-.16,-1.05,.32,.12,'#ffcf47');
          rect(left-.06,-1.15,.12,.32,'#ffcf47');
        }
        g.translate(.42,-.78);g.rotate(.34+a.slash*1.25);
        if(a.kit) {
          rect(-.06,-.91,.12,.99,'#954c2e');
          rect(-.4,-1.16,.8,.41,'#687b9a');
          for(const x of [-.43,.29])rect(x,-1.19,.14,.47,'#c2e2ff');
          rect(-.09,-1.16,.18,.41,'#ffca39');
        } else {
          rect(-.074,-1.14,.148,1,'#c9faff');rect(-.19,-.28,.38,.12,'#ffb743');
        }
        this.tag(a,u,v-2.08*k);
      }
      g.restore();
    }
  }
  frame(now,dt) {
    this.time+=dt;
    if(!this.g.offline)this.controls(dt,performance.now());
    const k=1-Math.exp(-dt*17);
    for(const a of this.people.values()) {
      a.walk=Math.abs(a.tx-a.x)+Math.abs(a.tz-a.z)>.04;
      a.x+=(a.tx-a.x)*k;a.z+=(a.tz-a.z)*k;
      const cell=this.cell(a.x,a.z);
      const swim=cell.water && !a.air;
      const height=(a.ty??cell.y)-(swim && this.g.X ? .46 : 0);
      a.y+=(height-a.y)*k;
      if(a===this.me) {
        // Kadraj zıplamanın yalnız bir bölümünü izlesin. İnişte zemini koru.
        const focus=a.y-clamp((a.y-cell.y)*.6,0,1.35);
        this.cameraY=lerp(this.cameraY??focus,focus,k);
      }
      if(a.walk)a.ph+=dt*(swim?4:a.pace===PACE.run?9:6);
      const hit=(this.time-a.stroke)*1000/KITS[a.kit].recovery;
      a.slash=hit<1?(this.g.reduced?.45:Math.sin(Math.PI*Math.sqrt(hit))):0;
      a.f=(swim?8:0)|(hit<1?2:0);
    }
    this.stream();
    if(now>=(this.nextHud||0)){
      this.nextHud=now+50;
      this.hud();
    }
    this.cv.hidden=!!this.g.X;
    if(this.g.X)this.drawGL();
    else this.drawCPU();
  }
  destroy() {
    this.clear(false);
    this.radio?.stopVoice();
    this.radio?.snd.silenceEffects();
    this.g.ambientAt=0;
    const X=this.g.X;
    for(const tile of this.terrain.tiles.values())this.releaseTile(tile);
    this.pending.length=this.visible.length=0;
    if(this.landPass)this.landPass.gl.deleteProgram(this.landPass.vox.p);
    if(X)for(const mesh of this.meshes.values())freeMesh(X,mesh);
    this.meshes.clear();
    this.g.shadowDirty=true;
  }
}

class Game {
  constructor(ctx) {
    injectStyle();
    styleBA();
    this.ctx = ctx;
    this.brand = brandInfo(ctx);
    const source=ctx.room?.source;
    if(source==='direkt')this.brand={...this.brand,slug:'nfc'};
    else if(source && this.brand.slug!==source)
      this.brand={...this.brand,slug:source,name:bannerInfo(source)[0]};
    this.dead = false;
    this.view = null;
    this.seed = 0;
    this.wb = null;
    this.chunks = [];
    this.dirty = new Set();
    this.applied = 0;
    this.pend = new Map();
    this.offline = false;
    this.resumedAt = 0;
    this.evSeen = 0;
    this.evFirst = true;
    this.panelKey = '';
    this.R = [];
    this.me = null;
    this.cam = { yaw: Math.PI, pitch: -0.36, fp: true, ex: 0, ey: 10, ez: 0, dist: 5.2 };
    this.keys = new Set();
    this.joy = null;
    this.look = null;
    this.digging = false;
    this.digT = 0;
    this.digI = -1;
    this.sel = 0;
    this.inv = {};
    this.parts = [];
    this.fuses = [];
    this.booms = [];
    this.time = 0;
    this.mats = { V: M.make(), P: M.make(), VP: M.make(), a: M.make(), b: M.make(), c: M.make(), e: M.make() };
    this.build();
    this.snd = new BaSnd();
    this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.opts = readPrefs();
    this.bindMenu();
    try { if (this.snd.fx && !document.hidden && !sfx.isMuted()) this.snd.amb('wind', 0.42*this.snd.fx); } catch { /* yok say */ }
    this.emo = new EmoteUI(this.el.wrap, (e) => { const c = this.ctx; try { c.sendQuiet ? c.sendQuiet('emote', { e }) : c.send('emote', { e }); } catch { /* yok say */ } }, () => this.snd.play('emote'));
    this.X = null;
    try { this.X = makeGL(this.el.cv); } catch (e) { console.warn('[blok] WebGL açılamadı', e); this.X = null; }
    if (this.X) {
      try { this.initGL(); } catch (e) { console.warn('[blok] kaynak', e); this.X = null; }
    }
    if (!this.X) this.software();
    this.el.cv.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      if (!this.dead) this.software();
    });
    this.lastT = performance.now();
    this.uiT = 0;
    this.sendT = 0;
    this.stepT = 0;
    this.frameB = (t) => this.loop(t);
    this.raf = requestAnimationFrame(this.frameB);
  }

  signal(action) {
    const send = this.ctx.sendQuiet || this.ctx.send;
    const payload={seed:this.seed};
    if (action==='sync') payload.from=this.applied;
    send.call(this.ctx, action, payload);
  }
  syncOnReturn() {
    const v=this.view;
    if (!v) return;
    // Dönüşteki istek, süresi bitmiş turun ilk sonuç isteği sayılır.
    const now=this.ctx.serverNow();
    this.resultSync=v.phase==='play' && now>=v.endsAt ? {sent:1,at:now+1500} : null;
    this.signal('sync');
  }
  showProgress() {
    const meter = this.el.panel.querySelector('progress');
    if (meter) meter.value = this.progress;
  }
  // WebGL olmayan veya bağlamını kaybeden cihazlar için aynı dünyanın DDA çizicisi.
  software() {
    if (this.cpu) return;
    this.onBlur();
    this.X = null;
    this.chunks = [];
    this.dirty.clear();
    this.atlasCv ||= drawAtlas();
    const cv = document.createElement('canvas');
    cv.className = 'ba-cpu';
    this.el.cv.before(cv);
    this.cpuPixels=34000;
    this.cpuSlow=this.cpuFast=this.cpuAvg=0;
    this.cpu = cv.getContext('2d', {alpha:false});
    if (!this.cpu) { this.failure.hidden = false; return; }
    this.pixels = this.atlasCv.getContext('2d').getImageData(0,0,128,128).data;
    this.cam.fp = true;
    this.el.view.hidden = true;
    this.page=''; this.panelKey='';
    this.el.cv.style.opacity = '0';
    this.prepared = false;
    if (this.view?.phase === 'ready') this.signal('unload');
    if (this.view?.phase === 'play') this.hint('Uyumluluk modu etkin. Birinci kişi kamerası açık.', 4000);
  }
  // İki çizim modunda da güncel tavana bak. Kazılan veya örülen tavan
  // ışığı değiştirir. Geçiş hızı saniye cinsindendir.
  stepLight(dt) {
    let cover=0;
    if (this.me && this.view.phase==='play') {
      const x=Math.floor(this.me.x), z=Math.floor(this.me.z);
      for (let y=Math.floor(this.me.y+1.6)+1;y<H && cover<3;y++) {
        const t=this.blk(x,y,z);
        if (isSolid(t) && t!==6) cover++;
      }
    }
    this.dark=damp(this.dark||0,cover/3,3,dt);
  }
  drawCPU(reuse=false) {
    const g = this.cpu, cv = g.canvas, c = this.cam;
    const aspect = this.vw / this.vh, f = Math.tan(this.fov / 2);
    const h = Math.min(250, Math.round(Math.sqrt((this.cpuPixels||34000) / aspect))), w = Math.round(h * aspect);
    if (cv.width !== w || cv.height !== h || !this.image) {
      cv.width = w; cv.height = h;
      this.image = g.createImageData(w,h);
      this.depth = new Float32Array(w*h);
      this.cpuFrame=null;
    }
    const cave=this.dark>.005 ? this.dark : 0;
    const target=this.hit ? I(this.hit.x,this.hit.y,this.hit.z) : -1;
    const crack=this.hit && this.digT>.02 && target===this.digI
      ? T.crack0+crackStage(this.hit.b,this.digT) : -1;
    const menu=this.view.phase==='ready', pixels=this.cpuPixels;
    // Yalnız sabit araziyi sakla. Oyuncuları ve yerleştirme önizlemesini
    // mevcut renk ve derinlik tamponları üzerine her karede yeniden çiz.
    const prev=reuse && this.cpuFrame;
    const repaint=!prev || prev.ex!==c.ex || prev.ey!==c.ey || prev.ez!==c.ez ||
      prev.tx!==c.tx || prev.ty!==c.ty || prev.tz!==c.tz || prev.fov!==this.fov ||
      prev.aspect!==aspect || prev.cave!==cave || prev.target!==target ||
      prev.crack!==crack || prev.menu!==menu || prev.pixels!==pixels;
    if (repaint) {
      this.rasterCPU(w,h,aspect,f,cave,crack);
      this.cpuFrame={ex:c.ex,ey:c.ey,ez:c.ez,tx:c.tx,ty:c.ty,tz:c.tz,
        fov:this.fov,aspect,cave,target,crack,menu,pixels};
    }
    const overlay=!!this.preview || (this.view.phase==='play' &&
      ((this.fuses.length && !!this.cpuFuseRows?.size) || this.R.some((r,i)=>i!==this.view.me && r.on)));
    if (repaint || overlay || this.cpuOverlay) g.putImageData(this.image,0,0);
    this.cpuOverlay=overlay;
    if (overlay) this.drawCPUOverlay(w,h,f);
    if (this.fuses.length) this.fuses=this.fuses.filter(x=>this.time-x.t<2.6);
    if (this.booms.length) this.booms=this.booms.filter(x=>this.time-x.t<.45);
    return repaint;
  }
  rasterCPU(w,h,aspect,f,cave,crack) {
    const c=this.cam, m=this.mats, hit=this.hit;
    this.cpuFuseRows?.clear();
    const contactRange=(this.cpuPixels||34000)>=34000 ? 10 : 0;
    M.persp(m.P,this.fov,aspect,0.06,220);
    M.look(m.V,c.ex,c.ey,c.ez,c.tx,c.ty,c.tz);
    M.mul(m.VP,m.P,m.V);
    const data = this.image.data, atlas = this.pixels, env = ENV[this.map];
    const [dx,dy,dz] = norm3([c.tx-c.ex,c.ty-c.ey,c.tz-c.ez]);
    const inv = 1 / (Math.hypot(dx,dz) || 1), rx = -dz*inv, rz = dx*inv;
    const max = this.view.phase === 'ready' ? 92 : 32;
    for (let j=0, i=0; j<h; j++) {
      const v = (1-(2*j+1)/h)*f;
      const b = dy+v/inv, sy = b>0?1:-1, iy = 1/Math.max(1e-6,Math.abs(b));
      const mix = clamp(b,0,1);
      const skyR=255*lerp(env.hor[0],env.top[0],mix);
      const skyG=255*lerp(env.hor[1],env.top[1],mix);
      const skyB=255*lerp(env.hor[2],env.top[2],mix);
      const fogR=lerp(skyR,8,cave), fogG=lerp(skyG,8,cave), fogB=lerp(skyB,13,cave);
      for (let l=0; l<w; l++,i++) {
        const u = ((2*l+1)-w)*f/h;
        const a = dx + u*rx - v*dy*rz, d = dz + u*rz + v*dy*rx;
        const sx=a>0?1:-1, sz=d>0?1:-1, ix=1/Math.max(1e-6,Math.abs(a)), iz=1/Math.max(1e-6,Math.abs(d));
        let x=Math.floor(c.ex), y=Math.floor(c.ey), z=Math.floor(c.ez);
        let tx=(sx>0?x+1-c.ex:c.ex-x)*ix, ty=(sy>0?y+1-c.ey:c.ey-y)*iy, tz=(sz>0?z+1-c.ez:c.ez-z)*iz;
        let t=0, face=2, water=Infinity, target=false, red=skyR, green=skyG, blue=skyB;
        while (t<max) {
          if (y<0 || (y>=H && sy>0)) break;
          const block = x>=0 && z>=0 && x<W && z<D && y<H ? this.wb[I(x,y,z)] : y<=SEA ? 10 : 0;
          if (block === 10) water = Math.min(water,t);
          else if (block) {
            const tile = FACE_T(block,face,this.map);
            const U = ((Math.floor(16*(face<2?c.ez+d*t:c.ex+a*t)))&15);
            const V = ((Math.floor(16*(face===2||face===3?c.ez+d*t:-c.ey-b*t)))&15);
            const k = 4*((tile&7)*16+U+((tile>>3)*16+V)*128);
            if (atlas[k+3]>120) {
              // Görünen dinamit piksellerini satır satır sakla. Yanıp sönerken araziyi tekrar tarama.
              if (block===33) {
                const index=I(x,y,z), visible=this.cpuFuseRows ??= new Map();
                let rows=visible.get(index);
                if (!rows) visible.set(index,rows=[]);
                const n=rows.length;
                if (n && rows[n-2]===j && rows[n-3]+rows[n-1]===l) rows[n-1]++;
                else rows.push(l,j,1);
              }
              target=hit && hit.x===x && hit.y===y && hit.z===z;
              const edge=target && (U===0||U===15||V===0||V===15);
              let light = edge ? 1.8 : FACES[face].k * (block===38 ? 1.6 : 1);
              if (!edge && t<contactRange && block!==38 && isCube(block)) {
                light*=lerp(contactShade(this.wb,x,y,z,face,U,V),1,clamp((t-7)/3,0,1));
              }
              const haze = clamp(t/max,0,1)**3;
              let r=atlas[k]*light, gr=atlas[k+1]*light, bl=atlas[k+2]*light;
              if (cave && block!==38) {
                // Baş lambası merkezde daha güçlü, uzak duvarlar serin gölgede.
                const d=clamp((t-.5)/8.5,0,1);
                const lamp=.83*cave*(1-d*d*(3-2*d))/(1+2*(u*u+v*v));
                const shade=1-cave*.78;
                r=r*shade+atlas[k]*lamp;
                gr=gr*shade+atlas[k+1]*lamp*.86;
                bl=bl*shade+atlas[k+2]*lamp*.68;
                if (PTS[block] && block!==14) {
                  const peak=Math.max(atlas[k],atlas[k+1],atlas[k+2]);
                  const spread=peak-Math.min(atlas[k],atlas[k+1],atlas[k+2]);
                  if (spread>8) {
                    const t=Math.max(0,peak*(2/255)-1);
                    const glow=cave*(1.18-.23*t*t*(3-2*t));
                    r=Math.max(r,atlas[k]*glow);
                    gr=Math.max(gr,atlas[k+1]*glow);
                    bl=Math.max(bl,atlas[k+2]*glow);
                  }
                }
              }
              red=lerp(r,fogR,haze);
              green=lerp(gr,fogG,haze);
              blue=lerp(bl,fogB,haze);
              if (target && crack>=0) {
                const q=4*((crack&7)*16+U+((crack>>3)*16+V)*128);
                const opacity=atlas[q+3]/255;
                red=lerp(red,atlas[q],opacity); green=lerp(green,atlas[q+1],opacity); blue=lerp(blue,atlas[q+2],opacity);
              }
              break;
            }
          }
          if (tx<ty && tx<tz) { t=tx; tx+=ix; x+=sx; face=sx>0?1:0; }
          else if (ty<tz) { t=ty; ty+=iy; y+=sy; face=sy>0?3:2; }
          else { t=tz; tz+=iz; z+=sz; face=sz>0?5:4; }
        }
        if (water<t) {
          // CPU suyu tek geçişte karıştırır. Aradaki boşluk hedefi örtmesin.
          const q = Math.min(target ? 1-AIM_TRANSMISSION : .9, .38+(t-water)*.09);
          const depth=Math.min(1,.16+(t-water)*.12), a=env.shallow, b=env.deep;
          red=lerp(red,255*lerp(a[0],b[0],depth),q);
          green=lerp(green,255*lerp(a[1],b[1],depth),q);
          blue=lerp(blue,255*lerp(a[2],b[2],depth),q);
        }
        this.depth[i]=t;
        data[4*i]=red; data[4*i+1]=green; data[4*i+2]=blue; data[4*i+3]=255;
      }
    }
  }
  drawCPUOverlay(w,h,f) {
    const g=this.cpu, m=this.mats;
    for (const fuse of this.fuses) {
      const rows=this.cpuFuseRows?.get(fuse.i);
      if (!rows || !fuseBright((this.time-fuse.t)/1.7)) continue;
      g.fillStyle='#fff3bb88';
      for (let k=0;k<rows.length;k+=3) g.fillRect(rows[k],rows[k+1],rows[k+2],1);
    }
    if (this.preview && this.inv[this.slotT(this.sel)]) {
      const {tx,ty,tz}=this.preview;
      const p=m.VP,x=tx+.5,y=ty+.5,z=tz+.5,t=p[3]*x+p[7]*y+p[11]*z+p[15];
      if (t>.2) {
        const X=(1+(p[0]*x+p[4]*y+p[8]*z+p[12])/t)*w/2;
        const Y=(1-(p[1]*x+p[5]*y+p[9]*z+p[13])/t)*h/2;
        const size=h/(2*f*t);
        g.fillStyle='#69ffcc55';g.strokeStyle='#d7fff6';
        g.fillRect(X-size/2,Y-size/2,size,size);
        g.strokeRect(X-size/2,Y-size/2,size,size);
      }
    }
    if (this.view.phase!=='play') return;
    this.R.forEach((r,i)=>{
      if (i===this.view.me || !r.on) return;
      const p=m.VP, x=r.x, y=r.y+1, z=r.z, t=p[3]*x+p[7]*y+p[11]*z+p[15];
      if (t<0.1) return;
      const X=Math.floor((1+(p[0]*x+p[4]*y+p[8]*z+p[12])/t)*w/2);
      const Y=Math.floor((1-(p[1]*x+p[5]*y+p[9]*z+p[13])/t)*h/2);
      if (X<0 || X>=w || Y<0 || Y>=h || t>this.depth[Y*w+X]) return;
      const size=h/(2*f*t);
      g.fillStyle=pcol(r.c); g.fillRect(X-size*.3,Y-size*.32,size*.6,size*1.25);
      g.fillStyle='#ffd395'; g.fillRect(X-size*.25,Y-size*.82,size*.5,size*.5);
    });
  }

  initGL() {
    const X = this.X, gl = X.gl;
    voxProg(X);
    this.atlasCv = this.atlasCv || drawAtlas();
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.atlasCv);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.generateMipmap(gl.TEXTURE_2D);
    this.tex = tex;
    this.cubes = {};
    this.chars = {};
    this.pickLevel=0; this.pick = pickaxeMB().build(X);
    const cl = new MB('lit');
    CLOUDS.forEach(([x, y, z, w, d], k) => cloudMB(cl, x, y, z, w, d, k));
    this.clouds = cl.build(X);
    this.cloudTex=cloudMask(gl);
    // adanın dışındaki deniz (dünyanın sınırından ufka)
    const sea = [], uv = UV(T.water), cu = (uv[0] + uv[2]) / 2, cvv = (uv[1] + uv[3]) / 2, Y = SEA + 0.86, F = 140;
    const q = (x0, z0, x1, z1) => { const V = [[x0, Y, z0], [x1, Y, z0], [x1, Y, z1], [x0, Y, z1]]; for (const k of [0, 2, 1, 0, 3, 2]) sea.push(V[k][0], V[k][1], V[k][2], cu, cvv, 0.95, 1); };
    q(-F, -F, W + F, 0); q(-F, D, W + F, D + F); q(-F, 0, 0, D); q(W, 0, W + F, D);
    this.sea = voxBuf(X, sea);
    // deniz tabanı (koyu kum): suyun altı boş görünmesin
    const fl = [], u2 = UV(T.sand), c2u = (u2[0] + u2[2]) / 2, c2v = (u2[1] + u2[3]) / 2, Y2 = 1.5;
    const q2 = (x0, z0, x1, z1) => { const V = [[x0, Y2, z0], [x1, Y2, z0], [x1, Y2, z1], [x0, Y2, z1]]; for (const k of [0, 2, 1, 0, 3, 2]) fl.push(V[k][0], V[k][1], V[k][2], c2u, c2v, 0.45, 0); };
    q2(-F, -F, W + F, 0); q2(-F, D, W + F, D + F); q2(-F, 0, 0, D); q2(W, 0, W + F, D);
    this.floor = voxBuf(X, fl);
    this.crack = [];
    for (let k = 0; k < 10; k++) this.crack.push(voxBuf(X, cubeArr(() => T.crack0 + k, 1)));
    // seçili blok çerçevesi: 12 ince kenar
    const ol = [], ou = UV(T.white), ocu = (ou[0] + ou[2]) / 2, ocv = (ou[1] + ou[3]) / 2;
    const bar = (a, b) => {
      const th = 0.022;
      const mn = [Math.min(a[0], b[0]) - th, Math.min(a[1], b[1]) - th, Math.min(a[2], b[2]) - th], mx = [Math.max(a[0], b[0]) + th, Math.max(a[1], b[1]) + th, Math.max(a[2], b[2]) + th];
      for (let f = 0; f < 6; f++) { const F2 = FACES[f]; const V = F2.c.map((c) => [c[0] ? mx[0] : mn[0], c[1] ? mx[1] : mn[1], c[2] ? mx[2] : mn[2]]); for (const k of [0, 1, 2, 0, 2, 3]) ol.push(V[k][0] - 0.5, V[k][1] - 0.5, V[k][2] - 0.5, ocu, ocv, 0.12, 0); }
    };
    for (const a of [0, 1]) for (const b of [0, 1]) { bar([0, a, b], [1, a, b]); bar([a, 0, b], [a, 1, b]); bar([a, b, 0], [a, b, 1]); }
    this.outline = voxBuf(X, ol);
    if (this.wb) this.remeshAll();
  }
  cube(t) {
    const key = t === 6 ? 'leaves' + this.map : t;
    if (!this.cubes[key]) this.cubes[key] = voxBuf(this.X, cubeArr((f) => FACE_T(t, f, this.map), 1));
    return this.cubes[key];
  }
  char(ci) {
    if (!this.chars[ci]) {
      const p = charParts(ci);
      this.chars[ci] = { body: p.body.build(this.X), head: p.head.build(this.X), arm: p.arm.build(this.X), leg: p.leg.build(this.X) };
    }
    return this.chars[ci];
  }

  build() {
    const w = document.createElement('div');
    w.id = 'ky';
    w.className = 'ba';
    w.innerHTML = `
      <canvas class="ba-cv" aria-label="Blok Adası 3D dünyası"><\/canvas>
      <div class="ba-tags"><\/div>
      <div class="ba-x"><i class="ba-progress"></i><\/div>
      <div class="ba-tgt"><\/div>
      <div class="ba-lb"><\/div>
      <div class="ba-feed"><\/div>
      <div class="ba-hint"><\/div>
      <div class="ba-det" aria-label="Maden yönü"><i aria-hidden="true"></i><b></b><span></span></div>
      <div class="ba-tool"><\/div>
      <div class="ba-got"><\/div>
      <div class="ba-flash"><\/div>
      <div class="ba-joyhint">Yürümek için<br>sürükle<\/div>
      <div class="ba-joy"><i><\/i><\/div>
      <button class="ba-view" aria-label="Kamera: birinci / üçüncü kişi">${icon("eye")}<\/button>
      <div class="ba-btns">
        <button class="ba-b" data-b="put" aria-label="Blok koy">${icon("put")}<\/button>
        <button class="ba-b big" data-b="dig" aria-label="Kaz (basılı tut)">${icon("dig")}<\/button>
        <button class="ba-b" data-b="tnt" aria-label="Dinamit koy">${icon("tnt")}<u>0<\/u><\/button>
        <button class="ba-b" data-b="jump" aria-label="Zıpla">${icon("jump")}<\/button>
      <\/div>
      <div class="ba-bar"><\/div>
      <div class="hud"><div class="r1">
        <div class="pos"><b>0<\/b><small> puan<\/small><\/div>
        <div class="sp"><\/div>
        <button class="ba-gear" aria-label="Ayarlar">${icon("gear")}</button>
        <div class="tm">${icon("dig")}<\/div>
        <button class="ib mu ${sfx.isMusicOn && sfx.isMusicOn() ? '' : 'opacity-50'}" data-act="music" aria-label="Müziği aç/kapat">🎵<\/button>
        <button class="ib so" data-act="sound" aria-label="Efektleri aç/kapat">${sfx.isMuted && sfx.isMuted() ? '🔇' : '🔊'}<\/button>
        <button class="ib ex" aria-label="Oyunlardan çık" style="display:none">✕<\/button>
      <\/div><\/div>
      <div class="vig"><\/div>
      <div class="panel"><\/div>`;
    document.body.appendChild(w);
    const q = (s) => w.querySelector(s);
    this.el = { wrap: w, cv: q('canvas'), tags: q('.ba-tags'), x: q('.ba-x'), tgt: q('.ba-tgt'), lb: q('.ba-lb'), feed: q('.ba-feed'), hint: q('.ba-hint'), det: q('.ba-det'), bearing:q('.ba-det i'), ore:q('.ba-det b'), depth:q('.ba-det span'), got: q('.ba-got'), tool: q('.ba-tool'), flashEl: q('.ba-flash'), tntB: q('[data-b="tnt"]'), joyhint: q('.ba-joyhint'), joy: q('.ba-joy'), knob: q('.ba-joy i'), view: q('.ba-view'), btns: q('.ba-btns'), bar: q('.ba-bar'), posB: q('.pos b'), tm: q('.tm'), ex: q('.ex'), panel: q('.panel') };
    document.documentElement.classList.add('ba-active');
    const prevent = e => { if (e.cancelable) e.preventDefault(); };
    for (const type of ['contextmenu','selectstart','dragstart','gesturestart','gesturechange','gestureend','dblclick'])
      w.addEventListener(type, prevent, {passive:false});
    w.addEventListener('touchmove', e => {
      if (e.touches.length > 1 || !e.target.closest('.ba-scroll,.panel .card')) prevent(e);
    }, {passive:false});
    w.addEventListener('wheel', e => { if (e.ctrlKey || !e.target.closest('.ba-scroll,.panel .card')) prevent(e); }, {passive:false});
    this.failure = document.createElement('div');
    this.failure.className = 'ba-fail';
    this.failure.hidden = true;
    this.failure.innerHTML = '<span role="alert">Ada görüntülenemedi. Bağlantını kontrol edip tekrar dene.</span><button>Yeniden bağlan</button>';
    this.failure.querySelector('button').onclick = () => location.reload();
    w.append(this.failure);
    let armT = 0;
    this.el.ex.addEventListener('click', () => {
      const b = this.el.ex;
      if (b.dataset.act) return;
      b.classList.add('arm');
      b.textContent = 'Çık?';
      setTimeout(() => { if (!this.dead) b.dataset.act = 'exit-game'; }, 0);
      clearTimeout(armT);
      armT = setTimeout(() => { if (this.dead) return; delete b.dataset.act; b.classList.remove('arm'); b.textContent = '✕'; }, 2600);
    });
    // Dönüşte aynı parmak kimliği yeniden kullanılabilir. Önceki dokunuşun
    // gecikmiş hareketi veya bırakışı yeni basışı kesmesin.
    const currentInput=e=>!document.hidden && (!e.timeStamp || e.timeStamp>=this.resumedAt);
    const canPress=e=>currentInput(e) && this.playing();
    // Çoklu dokunmada tarayıcı click göndermeyebilir. Klavye için click'i koru.
    this.el.view.addEventListener('click',e=>{if (!e.detail && currentInput(e)) this.toggleView(e);});
    // Her parmak yalnızca başladığı düğmeyi yönetir. Sürükleyip bırakarak iptal et.
    const actionButtons=[...this.el.btns.querySelectorAll('[data-b]'),this.el.view];
    actionButtons.forEach(b=>{
      const k=b===this.el.view ? 'view' : b.dataset.b;
      const owns=e=>b.dataset.pointer===String(e.pointerId) && currentInput(e);
      const inside=e=>{
        const r=b.getBoundingClientRect();
        return e.clientX>=r.left-10 && e.clientX<=r.right+10 && e.clientY>=r.top-10 && e.clientY<=r.bottom+10;
      };
      const release=e=>{
        if (!owns(e)) return;
        delete b.dataset.pointer;
        b.classList.remove('on');
        if (k==='jump') {
          this.jumpHeld=false;
          if (e.type!=='pointerup' || !inside(e)) this.jumpBuffer=0;
        }
        if (k==='dig') this.endDig(e);
        if (k==='put') { this.placing=false;this.preview=null; }
        if (e.type==='pointerup' && inside(e) && this.playing()) {
          if (k==='view') this.toggleView(e);
          if (k==='put') this.tryPut();
          if (k==='tnt') this.tryTnt();
        }
      };
      b.addEventListener('pointerdown',e=>{
        if (k==='view' && e.button!==0) return;
        e.preventDefault();
        if (b.dataset.pointer || !canPress(e)) return;
        b.dataset.pointer=String(e.pointerId);
        try { b.setPointerCapture(e.pointerId); } catch {}
        b.classList.add('on');
        if (k==='jump') {this.jumpHeld=true; this.jumpBuffer=.14;}
        if (k==='dig') this.beginDig(e);
        if (k==='put') this.placing=true;
      });
      b.addEventListener('pointermove',e=>{if (owns(e) && !inside(e)) release(e);});
      for (const type of ['pointerup','pointercancel','lostpointercapture']) b.addEventListener(type,release);
      b.addEventListener('contextmenu',e=>e.preventDefault());
    });
    const selectSlot = e => {
      const s = e.target.closest('.ba-slot');
      if (!s || !canPress(e)) return;
      e.preventDefault();
      this.sel = +s.dataset.k;
      this.renderBar(true);
      this.snd.play('tick','wood',.32);
    };
    this.el.bar.addEventListener('pointerdown',selectSlot);
    this.el.bar.addEventListener('click',e=>{if (!e.detail) selectSlot(e);});
    // dokunma: sol alt yarım = yürüme kolu, gerisi = bakış
    const cv = this.el.cv;
    const lookTouches = new Map();
    cv.addEventListener('contextmenu', (e) => e.preventDefault());
    cv.addEventListener('pointerdown', (e) => {
      if (!canPress(e)) return;
      const r = this.el.wrap.getBoundingClientRect();
      const lx = e.clientX - r.left, ly = e.clientY - r.top;
      try { cv.setPointerCapture(e.pointerId); } catch { /* yok */ }
      if (e.pointerType !== 'mouse' && lx < r.width * 0.42 && ly > r.height * 0.35) {
        // Yürüyüş alanındaki ikinci dokunuş sağ elin bakış kontrolünü almasın.
        if (this.joy) return;
        this.joy = { id: e.pointerId, bx: e.clientX, by: e.clientY, x: 0, y: 0 };
        this.el.joy.classList.remove('run');
        this.el.joy.style.display = 'block';
        this.el.joy.style.transform = `translate(${lx}px, ${ly}px)`;
        this.el.knob.style.transform = '';
        this.el.joyhint.style.display = 'none';
        this.joyOrg = [lx, ly];
        return;
      }
      if (e.pointerType === 'mouse' && e.button === 2) { this.tryPut(); return; }
      // Yalnız bakış alanında başlayan temasları say. Kol ve kazma ayrı çalışır.
      const look = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, mouse: e.pointerType === 'mouse' };
      if (e.pointerType==='touch') {
        lookTouches.set(e.pointerId,look);
        if (lookTouches.size>1) {
          look.multi=true;
          if (this.look) this.look.multi=true;
          return;
        }
      }
      if (!this.look) {
        this.look = look;
        if (e.pointerType === 'mouse' && e.button === 0) this.beginDig(e,true);
      }
    });
    const turn = (L,e) => {
      const dx=e.clientX-L.x, dy=e.clientY-L.y;
      if (lookTouches.size>1 && !L.mouse) {
        // Sıkıştırma hareketini bakışa ekleme. Tek parmağa dönünce buradan devam et.
        L.x=e.clientX; L.y=e.clientY; L.moved=false;
        return;
      }
      L.multi=false;
      if (!L.mouse && !L.moved && dx*dx+dy*dy<=4) return;
      L.moved=true;
      L.x=e.clientX; L.y=e.clientY;
      if (L.mouse && this.mouseDig && Math.hypot(L.x-L.sx,L.y-L.sy)>7) this.endDig(e,true);
      const k=(L.mouse ? .0055 : .0062)*this.opts.sense/100;
      const pitch=clamp(this.cam.pitch-dy*k*.85,-1.569,1.569);
      if ((this.digging || this.mouseDig || this.digPausedAt!=null) && (dx || pitch!==this.cam.pitch)) this.noteDigTurn(e);
      this.cam.yaw-=dx*k;
      this.cam.pitch=pitch;
    };
    cv.addEventListener('pointermove', (e) => {
      if (!currentInput(e)) return;
      const j = this.joy;
      if (j && j.id === e.pointerId) {
        moveStick(j,e.clientX-j.bx,e.clientY-j.by);
        this.el.joy.classList.toggle('run',j.run);
        this.el.knob.style.transform = `translate(${j.knobX}px, ${j.knobY}px)`;
        return;
      }
      if (this.look?.id===e.pointerId) turn(this.look,e);
      else {
        const other=lookTouches.get(e.pointerId);
        if (other) { other.x=e.clientX; other.y=e.clientY; }
      }
    });
    const end = e => {
      if (!currentInput(e)) return;
      const wasLookTouch=lookTouches.delete(e.pointerId);
      if (this.joy?.id===e.pointerId) { this.joy=null; this.el.joy.style.display='none'; }
      if (this.look?.id===e.pointerId) {
        // Hızlı kaydırmada son konum yalnızca pointerup ile gelebilir.
        if (e.type==='pointerup' && e.pointerType==='touch' && !this.look.multi) turn(this.look,e);
        // Sistem ilk teması iptal ederse kalan parmağın son konumundan devam et.
        // Normal bırakışta sıkıştırma hareketini diğer parmağa aktarma.
        this.look=wasLookTouch && e.type!=='pointerup' && lookTouches.size
          ? lookTouches.values().next().value : null;
        if (this.mouseDig) this.endDig(e,true);
      }
    };
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);
    cv.addEventListener('lostpointercapture', end);
    this.onKey = (e) => {
      if (this.dead || !currentInput(e)) return;
      if(this.front)return this.front.key(e);
      if (this.page && e.key==='Escape') { this.page='';this.panel();return; }
      if (!this.playing()) return;
      const tg = e.target;
      if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || (tg.classList?.contains('ba-slot') && e.key===' '))) return;
      const k = e.key.toLowerCase();
      if (e.type === 'keydown') {
        if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
        if (e.repeat) return;
        this.keys.add(k);
        if (k===' ') this.jumpBuffer=.14;
        if (k >= '1' && k <= '6') { this.sel = +k - 1; this.renderBar(true); }
        if (k === 'v' && !this.cpu) this.el.view.click();
        if (k === 'f' || k === 'e') this.tryPut();
        if (k === 'g' || k === 'q') this.tryTnt();
      } else this.keys.delete(k);
    };
    window.addEventListener('keydown', this.onKey);
    window.addEventListener('keyup', this.onKey);
    this.onBlur = () => {
      this.front?.clear();
      // Kontroller sıfırlanmadan önce başlayan bir basış sonradan iletilebilir.
      this.resumedAt=performance.now();
      this.keys.clear();
      this.jumpHeld = this.mouseDig = this.digging = false;
      this.digStart=null;
      this.digPausedAt=null;
      this.digTurn=null;
      this.digPlacements?.clear();
      this.placing=false; this.preview=null;
      this.digI=-1; this.stroke=0;
      this.digT = this.jumpBuffer = 0;
      this.joy = this.look = null;
      lookTouches.clear();
      this.el.joy.style.display = 'none';
      for (const b of actionButtons) { b.classList.remove('on'); delete b.dataset.pointer; }
      // Menüde ve arka planda normal konum bildirimleri durur. Rakip de
      // son yürüyüş, kazma veya yerleştirme hareketinin bittiğini görsün.
      if (this.me) {
        this.me.walk=this.me.run=false;
        this.me.placeT=-Infinity;
        this.me.f &= ~7;
        if ((this.lastPos?.f & 7) && this.playing() && this.view.seed===this.seed) this.sendPosition();
      }
    };
    this.visibility = () => {
      this.onBlur();
      this.cpuFrame=null;
      this.lastT = this.resumedAt;
      cancelAnimationFrame(this.raf);
      if (!document.hidden && !this.dead) this.raf=requestAnimationFrame(this.frameB);
      if (document.hidden) { this.front?.radio.stopVoice(); this.stopIntro(); this.snd.music(null); this.snd.silenceEffects(); }
      else { this.snd.music(this.view?.phase==='play'?'race':'idle'); this.ambientAt=0; }
      if (this.view?.phase === 'ready') {
        this.ackAt = 0;
        // Dünya Fethi de ready durumunda. unload oyuncuyu cepheden çıkarır.
        if (document.hidden && !this.front) this.signal('unload');
      }
      // Arka plandayken ev sahibi yeni bir ada açmış olabilir.
      if (!document.hidden) this.syncOnReturn();
    };
    document.addEventListener('visibilitychange', this.visibility);
    // 180° dönüşte boyutlar değişmez. Adres çubuğu ise yalnızca yüksekliği değiştirebilir.
    const orientation=window.screen?.orientation;
    const angle=()=>orientation?.angle ?? window.orientation;
    let width=window.innerWidth, landscape=width>window.innerHeight, rotation=angle();
    this.onResize=()=>{
      const next=window.innerWidth, wide=next>window.innerHeight, turn=angle();
      if (next!==width || wide!==landscape || turn!==rotation) this.onBlur();
      width=next; landscape=wide; rotation=turn;
    };
    window.addEventListener('resize', this.onResize);
    if (orientation?.addEventListener) orientation.addEventListener('change', this.onResize);
    else window.addEventListener('orientationchange', this.onResize);
    this.onOffline=()=>{this.offline=true; this.onBlur();};
    this.onOnline=()=>{this.ackAt=0; this.syncOnReturn();};
    window.addEventListener('offline', this.onOffline);
    window.addEventListener('online', this.onOnline);
    // Oda bağlantısı tek başına koparsa tarayıcı offline olayı göndermiyor.
    // Oyun bağlamı soketi paylaşmadığı için yalnız yeni kopma bildirimlerini izle.
    const notices=document.getElementById('toasts');
    if (notices) {
      this.disconnectObserver=new MutationObserver(records=>{
        for (const record of records) for (const node of record.addedNodes) {
          if (node.textContent==='Bağlantı koptu, tekrar bağlanıyor…') {
            this.onOffline();
            return;
          }
        }
      });
      this.disconnectObserver.observe(notices,{childList:true});
    }
    this.net=document.createElement('div');
    this.net.className='ba-net';
    this.net.setAttribute('role','status');
    w.append(this.net);
    window.addEventListener('blur', this.onBlur);
    this.onWheel = (e) => { if (e.ctrlKey || !e.deltaY || !canPress(e)) return; this.sel = (this.sel + (e.deltaY > 0 ? 1 : 5)) % 6; this.renderBar(true); };
    cv.addEventListener('wheel', this.onWheel, { passive: true });
  }
  playing() {
    return !!(this.view?.phase==='play' && this.me && this.prepared && !this.offline &&
      !this.syncing() && !this.page && this.failure.hidden && this.ctx.serverNow()<this.view.endsAt);
  }
  syncing() {
    return this.view?.phase==='play' && this.applied<this.view.en;
  }

  /* ---------- sunucudan gelen görünüm ---------- */
  update(root, ctx) {
    this.ctx = ctx;
    if (root && root.dataset.ba !== '1') { root.dataset.ba = '1'; root.innerHTML = '<p class="py-16 text-center">Blok Adası<\/p>'; }
    const v = ctx.view;
    const prev = this.view;
    const interrupted = this.offline || this.syncing();
    this.view = v;
    if (!ctx.isHost || v?.phase!=='ready' || v.seed!==prev?.seed) {
      this.menuRequest=null;
      this.autoStart=null;
    } else if (this.menuRequest) {
      const {action,params}=this.menuRequest;
      if (action==='go' || action==='cancel') {
        if (v.startVersion!==params.startVersion || v.requested===(action==='go') && params.startVersion==null) {
          this.menuRequest=null;
          if (action==='go' && v.requested && v.startVersion===params.startVersion+1) this.autoStart=v.startVersion;
        }
      } else if (action==='map' ? v.mapOpt===params.m : v.dur===params.m &&
                 (params.durVersion==null || v.durVersion>params.durVersion)) {
        this.menuRequest=null;
      }
    }
    if (prev?.phase !== v?.phase) { this.page = ''; this.fort=false; this.onBlur(); }
    if (v?.phase === 'ready' && prev?.loaded && !v.loaded) this.ackAt = 0;
    if (!v) return;
    // Aynı paketteki eşzamanlı patlamalar, efektler işlenirken ayrı ayrı eskimesin.
    const receivedAt = ctx.serverNow();
    if (this.emo) this.emo.sync(v.emo, receivedAt);
    this.el.ex.style.display = ctx.isHost ? '' : 'none';
    this.el.wrap.classList.toggle('play', v.phase === 'play');
    const changedWorld = v.seed && v.phase !== 'final' && (v.seed !== this.seed || (v.map | 0) !== this.map);
    if (changedWorld) this.newWorld(v);
    if (v.es && this.wb) this.applyEdits(v);
    const synced=!this.syncing();
    // Eksik dünyada hareket etme veya bağlantı dönünce eski vuruşu tamamlama.
    if (!synced) this.onBlur();
    if (v.inv) this.inv = v.inv;
    if (this.X && v.tool!=null && this.pickLevel!==v.tool) {
      freeMesh(this.X,this.pick);
      this.pickLevel=v.tool;
      this.pick=pickaxeMB(v.tool).build(this.X);
    }
    if (v.players) this.syncPlayers(v);
    if (v.leaders?.some((i,k)=>i!==prev?.leaders?.[k])) this.scoreDirty=true;
    if (v.me!==prev?.me) this.finds=null;
    if (v.ev) this.onEvents(v, receivedAt, !synced);
    if (v.phase!=='play') this.finds=null;
    // Önce kesinti sırasında biriken olayları işle. Önbellekteki görünüm bağlantıyı açmaz.
    if (v!==prev) {
      this.lastPacket=performance.now();
      if (v.phase==='play' && synced && (interrupted || prev?.phase!=='play')) this.resumedAt=this.lastPacket;
      // Yolda kaybolan paketlerde de son düzenleme sayfasını bekle.
      if (this.fuses.length && (v.es?.length || this.offline) && synced) {
        this.fuses = this.fuses.filter(f => this.wb[f.i] === 33);
      }
      if (this.offline && synced) {
        // Tüm sayfalar geldi. applyEdits onaylananları zaten bekleyenlerden çıkardı.
        this.offline=false;
        if (v.phase==='play') this.stepPending(true);
      }
    }
    if (synced && this.tntWarnings?.size) this.syncTntHint();
    if (!prev || prev.phase !== v.phase) this.onPhase(prev, v);
    // İlk karede yeni turu göster. Sonuç veya hazırlık ekranı açılırken bekleme yazısını kaldır.
    const enteringPlay = v.phase === 'play' && (changedWorld || prev?.phase !== 'play');
    if (enteringPlay || (this.waitingResult && v.phase !== 'play')) this.ui();
    this.panel();
    this.renderBar();
  }
  newWorld(v) {
    this.prepared = false;
    this.ackAt = this.progress = 0;
    this.onBlur();
    // Bağlantı iki tur arasında koparsa arada final veya hazırlık paketi gelmeyebilir.
    if (v.phase === 'play') this.page = '';
    this.warned = false;
    this.lastS = null;
    this.resultSync = null;
    this.restartSyncAt = null;
    this.waitingSyncAt = null;
    this.hint('', 0);
    this.el.feed.replaceChildren();
    this.el.wrap.querySelectorAll('.ba-pop').forEach(node => node.remove());
    this.finds=null;
    this.rewardSnapshot=null;
    this.flash = 0;
    this.el.flashEl.style.opacity = '0';
    this.parts = []; this.booms = []; this.fuses = [];
    this.dugOnce=false;this.swimHint=false;this.sel=0;
    this.shake=0; this.roll=0; this.landK=0; this.fovK=0;
    this.eyeY = null; this.dark = 0; this.evFirstEdits = true;
    this.seed = v.seed;
    this.map = v.map | 0;
    const g = baGen(v.seed, this.map);
    MAGL = magLight(g.b);
    this.magTop = [];
    if (MAGL) for (let i = 0; i < g.b.length; i++) if (g.b[i] === 38 && i + W * D < g.b.length && g.b[i + W * D] === 0) this.magTop.push(i);
    this.amb = [];
    this.wb = g.b;
    this.cpuFrame=null;
    this.sites=oreIndex(g.b);
    this.signalTarget=null;
    this.detLv=0;
    this.lastBearing=null;
    this.detT=1;
    this.hgt = g.hgt;
    this.applied = 0;
    this.syncAt = null;
    this.pend.clear();
    this.tntWarnings?.clear();
    this.tntHintUntil=0;
    this.evSeen = 0;
    this.evFirst = true;
    this.me = null;
    this.R = [];
    if (this.X) this.remeshAll();
  }
  remeshAll() {
    this.chunks.forEach((c) => c && ['op', 'wa', 'pl'].forEach((k) => voxFree(this.X, c[k])));
    this.chunks = [];
    for (let cz = 0; cz < NCZ; cz++) for (let cx = 0; cx < NCX; cx++) this.dirty.add(cz * NCX + cx);
    this.prepared = false;
  }
  markDirty(i) {
    if (!this.X) return;
    const x = i % W, z = Math.floor(i / W) % D;
    const cx = Math.floor(x / CH), cz = Math.floor(z / CH);
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      const ax = Math.floor((x + dx) / CH), az = Math.floor((z + dz) / CH);
      if (ax < 0 || az < 0 || ax >= NCX || az >= NCZ) continue;
      if (ax !== cx || az !== cz || (dx === 0 && dz === 0)) this.dirty.add(az * NCX + ax);
    }
  }
  flushMesh(max = 3, previousHit) {
    if (!this.X || !this.wb || !this.dirty.size) return;
    const until=performance.now()+(this.prepared?4:10);
    // Uzak kazılar birikse de önce kaldırılan hedefi, sonra açılan yüzü yenile.
    // Kalan bölgeler aynı süre sınırı içinde sırayla işlenir.
    const prior = this.prepared ? hitChunk(previousHit) : -1;
    const current = this.prepared ? hitChunk(this.hit) : -1;
    const queue = this.dirty.values();
    for (let n = 0; n < max && this.dirty.size; n++) {
      if (n && performance.now()>until) break;
      const k = this.dirty.has(prior) ? prior : this.dirty.has(current) ? current : queue.next().value;
      this.dirty.delete(k);
      const cx = k % NCX, cz = Math.floor(k / NCX);
      this.shadowDirty=true;
      const m = meshChunk(this.wb, cx, cz, this.map);
      const old = this.chunks[k];
      if (old) ['op', 'wa', 'pl'].forEach((q) => voxFree(this.X, old[q]));
      this.chunks[k] = { x:(cx+.5)*CH,z:(cz+.5)*CH, op: voxBuf(this.X, m.op), wa: voxBuf(this.X, m.wa), pl: voxBuf(this.X, m.pl) };
    }
  }
  setLocal(i, t) {
    if (!this.wb || this.wb[i] === t) return;
    if (this.digI===i) { this.digI=-1; this.digT=0; }
    if (PTS[this.wb[i]] || PTS[t]) {
      if (PTS[t]) this.sites.add(i); else this.sites.delete(i);
      this.detT=1;
    }
    this.wb[i] = t;
    this.cpuFrame=null;
    this.markDirty(i);
  }
  predictBlock(i, t, through) {
    // Art arda tahminlerde ilk blok değerini ve varsa pusula hedefini koru.
    const pd=this.pend.get(i) ?? {old:this.wb[i],target:this.signalTarget?.i===i ? this.signalTarget : null};
    pd.t=performance.now();
    pd.through=through;
    this.pend.set(i,pd);
    this.setLocal(i,t);
  }
  reconcileBlock(i,t) {
    if (this.wb[i]===t) return;
    // Sunucu bloğu değiştirdiğinde veya tahmin geri alındığında
    // önceki yüzeyde geçen süreyi yeni hedefe yazma.
    // Tuş bırakıldığında da kalan ilerlemeyi kesen düzenlemeleri izle.
    if (this.digging || this.mouseDig || this.digPausedAt!=null) {
      const h=this.hit;
      if (h && i===I(h.x,h.y,h.z)) this.digStart=performance.now();
      // İki kare arasında araya girip kaldırılan bloğun son açılma anını da tut.
      else if (t && t!==10) (this.digPlacements ??= new Map()).set(i,performance.now());
      else if (this.wb[i] && this.wb[i]!==10 && this.digPlacements?.has(i))
        this.digPlacements.set(i,performance.now());
    }
    this.setLocal(i,t);
  }
  applyEdits(v) {
    const e0 = v.e0 | 0, es = v.es;
    if (e0 > this.applied) {
      const now = performance.now();
      if (this.syncAt==null || now-this.syncAt>=1500) {
        this.syncAt=now;
        try { this.signal('sync'); } catch { /* sonraki pakette yeniden dene */ }
      }
      return;
    }
    const n = es.length / 2;
    const effects = n > 0 && n <= 130 && !this.offline && !this.evFirstEdits && !globalThis.document?.hidden;
    // Dinamitte aynı pakette onlarca blok değişebilir. Her işlem için en yakını duyulsun.
    let broken=0, breakVol=0, placed=0, placeVol=0;
    for (let k = this.applied - e0; k < n; k++) {
      const i = es[k * 2], t = es[k * 2 + 1];
      const old = this.wb[i];
      const pd = this.pend.get(i);
      if (pd) {
        this.pend.delete(i);
        // Kazı ve rakibin yerleştirmesi ayrı sayfalarda gelebilir.
        if (old===33 || (old!==t && isSolid(old))) {
          (this.tntWarnings ??= new Map()).set(i,{own:old===33});
        }
      }
      if (old !== t) {
        this.reconcileBlock(i,t);
        // başkasının kazdığı/koyduğu blok: parçacık + ses (uzaklığa göre)
        if (!pd && effects) {
          const x = i % W, z = Math.floor(i / W) % D, y = Math.floor(i / (W * D));
          const dist = this.me ? Math.hypot(x + 0.5 - this.me.x, y + 0.5 - this.me.y, z + 0.5 - this.me.z) : 99;
          const vol = clamp(1 - dist / 22, 0, 1) * 0.7;
          if ((t === 0 || t === 10) && old) {
            this.burst(x, y, z, old, 8);
            if (vol>breakVol) { broken=old; breakVol=vol; }
          }
          else if (t === 10 && !old && dist < 9 && performance.now() - (this.flowSnd || 0) > 650) { this.flowSnd = performance.now(); this.snd.play('splash', 'dirt', 0.25 + vol * 0.3); }
          else if (t && t !== 10 && vol>placeVol) { placed=t; placeVol=vol; }
        }
      }
    }
    if (breakVol) this.snd.play('break', digMaterial(broken), breakVol);
    if (placeVol) this.snd.play('place', mat(placed), placeVol);
    if (e0+n>this.applied) {
      this.applied=e0+n;
      this.syncAt=null;
    }
    // Geç katılımda geçmiş değişiklikler birden fazla sayfaya sığabilir.
    this.evFirstEdits = this.evFirstEdits && this.applied < v.en;
  }
  syncTntHint(announce=false) {
    const now=performance.now(), previous=this.tntHintUntil || 0;
    let until=0;
    for (const [i,warning] of this.tntWarnings) {
      if (warning.until==null && this.wb[i]===33) {
        const fuse=this.fuses.find(f=>f.i===i);
        if (fuse) {
          // Komut gecikebilir. Kendi uyarımızı bir kez gerçek ateşleme anına bağla.
          // Rakip blok yerine dinamit koyduysa kalan fitil süresince uyar.
          warning.until=warning.own ? fuse.startedAt+1500 : Math.min(now+1500,fuse.startedAt+1700);
          if (!warning.own && warning.until>now) announce=true;
        }
      }
      if (this.wb[i]!==33 || !(warning.until>now) || this.view.phase!=='play') {
        this.tntWarnings.delete(i);
        continue;
      }
      until=Math.max(until,warning.until);
    }
    if (until===previous) return;
    // Bir tahmin reddedildiğinde diğer dinamiti veya daha yeni bir mesajı silme.
    if ((announce && until>previous) || this.hintT===this.tntHintTimer) {
      this.hint(until?'Uzaklaş! 🧨':'',until ? until-now : 0);
      this.tntHintTimer=this.hintT;
    }
    this.tntHintUntil=until;
  }
  syncPlayers(v) {
    const ps = v.ps || [];
    v.players.forEach((p, i) => {
      const s = ps[i] || [0, 0, 0, 0, 0];
      let r = this.R[i];
      if (!r || r.id !== p.id) {
        r = this.R[i] = { id: p.id, c: p.c, n: p.n, x: s[0], y: s[1], z: s[2], r: s[3], tx: s[0], ty: s[1], tz: s[2], tr: s[3], f: s[4], ph: 0, sw: 0, tag: null };
      }
      r.c = p.c; r.n = p.n; r.on = p.on;
      r.tx = s[0]; r.ty = s[1]; r.tz = s[2]; r.tr = s[3]; r.f = s[4];
    });
    this.R.length = v.players.length;
    if (v.me >= 0 && !this.me && this.wb && ps[v.me]) {
      const s = ps[v.me];
      const ground=this.hitsAt(s[0],s[1]-.001,s[2]) && !this.hitsAt(s[0],s[1],s[2]);
      this.me = { x: s[0], y: s[1], z: s[2], vx: 0, vy: 0, vz: 0, ground, water: false, ph: 0, sw: 0, placeT: 0 };
      this.cam.cur=null;
      this.cam.yaw=this.spawnYaw(s[3]);
      this.cam.pitch = -0.42;
    }
  }
  // Yalnız doğuşta, ilk pusula yönüne yakın bir yürüyüş ve koşu alanı ara.
  spawnYaw(fallback) {
    const p=this.me, target=compassTarget(this,null);
    const aim=target && !target.aligned;
    const start=aim ? Math.atan2(target.dx,target.dz) : fallback;
    const headings=[];
    for (let n=0;n<32;n++) {
      const yaw=start+n*Math.PI/16, dx=Math.sin(yaw), dz=Math.cos(yaw);
      let score=aim ? 3*Math.cos(yaw-start) : 0;
      let feet=Math.floor(p.y);
      for(let d=.5;d<=4.5;d+=.5){
        const px=p.x+dx*d, pz=p.z+dz*d, x=Math.floor(px), z=Math.floor(pz);
        const level=feet;
        if (this.hitsAt(px,feet,pz)) {
          // Art arda iki sıçrama isteyen yamaçta ilk adım yavaşlar.
          if (this.hitsAt(px,feet+1,pz) || (d<=2.5 && feet>=p.y+1)) break;
          feet++;
        } else if (!this.hitsAt(px,feet-1,pz)) feet--;
        // Kenarda gövde hâlâ yukarıdaki bloğa basabilir.
        const floor=isSolid(this.blk(x,feet-1,z)) ? feet-1 : feet-2;
        const base=this.blk(x,floor,z);
        if (!isSolid(base) || base===38 || this.blk(x,floor+1,z)===10) break;
        if (feet>level) score--;
        score+=d<=2 ? 2 : 1;
      }
      headings.push({yaw,score});
    }
    // Tam ileri itilen kol ilk saniyede taranan 4,5 bloğu aşabiliyor.
    // En iyi yönleri gerçek çarpışma ve otomatik sıçramayla ayrı bir gövdede dene.
    headings.sort((a,b)=>b.score-a.score);
    const probe=Object.assign(Object.create(Object.getPrototypeOf(this)),{
      wb:this.wb,keys:new Set(),cam:{},joy:{x:0,y:-1,run:true}
    });
    let edge=false;
    const hazard=(x,z)=>this.blk(x,SEA,z)===10 ||
      (this.map===3 && this.blk(x,this.hgt[z*W+x],z)===38);
    const distance=(yaw,run,strength=1)=>{
      probe.joy.y=-strength;
      probe.me={...p};
      probe.cam.yaw=yaw;
      probe.joy.run=run;
      let moved=0;
      // İlk saniyedeki ilerlemeyi ölç. Kıyıdan düşüş için 100 ms pay bırak.
      // Su kontrolü adımın başında yapıldığından son konumu da yokla.
      let lastX=Math.floor(p.x), lastZ=Math.floor(p.z);
      for (let n=0;n<=MOVE_HZ+MOVE_HZ/10;n++) {
        if (!edge) {
          const x=Math.floor(probe.me.x), z=Math.floor(probe.me.z);
          if (x!==lastX || z!==lastZ) {
            // Çapraz geçişte daha yavaş oyuncu köşedeki iki hücreden birine basabilir.
            edge=hazard(x,z) || (x!==lastX && z!==lastZ && (hazard(x,lastZ) || hazard(lastX,z)));
            lastX=x;
            lastZ=z;
          }
        }
        if (n===MOVE_HZ) moved=Math.hypot(probe.me.x-p.x,probe.me.z-p.z);
        if (!probe.stepMe(1/MOVE_HZ,true)) return 0;
      }
      return moved;
    };
    // Koşuda 2,5 ve yürüyüşte 2 blok açık yol ara.
    let best=0, heading=headings[0].yaw, reserve=0;
    // Ek hızları yalnız su veya magma üzerinden geçen adaylarda dene.
    const safeRun=yaw=>{
      // Koşu eşiğinden sonra kol hafifçe geri çekilse de koşu sürer.
      const stick={run:true};
      for (let r=STICK_RADIUS-.5;r>0;r-=.5) {
        moveStick(stick,0,-r);
        if (!stick.run) break;
        if (!distance(yaw,true,-stick.y)) return false;
      }
      return true;
    };
    // İlk taramada yeterli yol bulunmazsa aradaki dar geçitlere bak.
    for (const offset of [0,Math.PI/32]) {
      for (const candidate of headings) {
        const yaw=candidate.yaw+offset;
        edge=false;
        const sprint=distance(yaw,true);
        if (sprint<=best) continue;
        const walk=distance(yaw,false), progress=Math.min(sprint,walk);
        const clear=sprint>=2.5 && walk>=2;
        if (!clear && progress<=best) continue;
        // Dar bir adada tüm ara hızlar elenirse iki ana hızda güvenli kalan yönü koru.
        if (!best && progress>reserve) { reserve=progress; heading=yaw; }
        if (edge && !safeRun(yaw)) continue;
        // Dar çıkışta kısmen itilen kol da basamağı aşabilsin.
        if ((!clear || edge) && distance(yaw,false,.6)<1) continue;
        if (clear) return yaw;
        if (sprint>=2) { best=progress; heading=yaw; }
      }
    }
    return heading;
  }
  onEvents(v, receivedAt = this.ctx.serverNow(), syncing = false) {
    let reward=0, remoteGem=false, upgrade=0, blastAt, blastPulse=false;
    const previous=this.finds;
    // Onay, blok güncellemesinden önce veya ayarlar açıkken gelebilir.
    // Puanı hemen işle, bildirimi ilk oynanabilir kareye sakla.
    const defer=syncing || this.page==='settings' || this.finds?.pending || (typeof document!=='undefined' && document.hidden);
    const prev=this.rewardSnapshot;
    const eventGap=!this.evFirst && v.ev[0]?.[0]>this.evSeen+1;
    const gap=eventGap && v.got && prev && prev.me===v.me;
    // Geçmişten düşen bir buluntu da sıralamayı değiştirebilir.
    if (eventGap) this.scoreDirty=true;
    let foundChest=false;
    const record=(t,count,added)=>{
      // Zincir patlamaları 220 ms arayla ayrı paketlerde de gelebilir.
      if (!reward && !this.finds?.pending) {
        const now=performance.now();
        if (defer || !this.finds || now-this.finds.start>BLAST_WINDOW_MS) {
          this.finds={start:now,points:0,counts:{},total:0,pending:defer,upgrade:0,tntAdded:0};
        }
      }
      const f=this.finds;
      if (t===14) {
        foundChest=true;
        // Eksik veya ertelenmiş sandık varsa zincir boyunca güncel stoku göster.
        f.tntAdded=defer || added==null || f.tntAdded==null ? null : f.tntAdded+added;
      }
      f.points+=PTS[t]*count;
      f.counts[t]=(f.counts[t]||0)+count;
      f.total+=count;
      if (!reward || PTS[t]>PTS[reward]) reward=t;
    };
    // Eşzamanlı patlamalar 30 olaylık geçmişi aşabilir. Sayaç farkı, pakette
    // hâlâ görünen ödülleri de kapsar. Konum efektleri için gerçek olayları kullan.
    if (gap) {
      for (let k=0;k<GOT_TYPES.length;k++) {
        const count=v.got[k]-prev.got[k];
        if (count>0) record(GOT_TYPES[k],count);
      }
      if (v.tool>prev.tool) upgrade=v.tool;
    }
    if (this.evFirst || v.ev[v.ev.length-1]?.[0]>this.evSeen) {
      this.rewardSnapshot=v.got ? {me:v.me,got:v.got,tool:v.tool} : null;
    }
    // Yalnız son 30 olayın öncesindeki yeni patlamaları, sırayı ilerletmeden işle.
    if (eventGap && v.impacts) {
      for (const [seq,i,time] of v.impacts) {
        if (seq>this.evSeen && seq<v.ev[0][0] && receivedAt-time<BLAST_WINDOW_MS) {
          blastPulse=this.explode(i,true) || blastPulse;
        }
      }
    }
    for (const e of v.ev) {
      if (e[0] <= this.evSeen) continue;
      this.evSeen = e[0];
      if (this.evFirst) continue;
      if (e[1] === 'o') {
        this.scoreDirty=true;
        const who = v.players[e[2]], t = e[3], L = ORE_LBL[t] || ['', ''];
        const x = e[4] % W, z = Math.floor(e[4] / W) % D, y = Math.floor(e[4] / (W * D));
        if (e[2] === v.me) {
          if (!gap) record(t,1,e[5]);
          if (defer) continue;
          this.sparkle(x, y, z, t);
        } else if (who) {
          if (PTS[t] >= 4) this.feed(`<b style="color:${pcol(who.c)}">${esc(who.n)}<\/b> ${L[0]} ${L[1].toLowerCase()} buldu (+${PTS[t]})`);
          if (t === 8) remoteGem=true;
        }
      } else if (e[1] === 't') {
        const who = v.players[e[2]];
        if (e[2] === v.me) upgrade=e[3];
        else if (who) this.feed(`<b style="color:${pcol(who.c)}">${esc(who.n)}<\/b> ${e[3] === 2 ? 'elmas' : 'demir'} kazmaya geçti`);
      } else if (e[1] === 'f' || e[1] === 'x') {
        // Olay geçmişi bağlantı dönünce tekrar gelir. Sönmüş dinamit oyuncuyu savurmasın.
        const i = e[3], age = e[4] == null ? 0 : Math.max(0, receivedAt - e[4]);
        if (e[1] === 'x') {
          if (e[2]===v.me) blastAt=e[4];
          this.fuses = this.fuses.filter(f => f.i !== i);
          if (age < BLAST_WINDOW_MS) blastPulse=this.explode(i) || blastPulse;
          continue;
        }
        // Zincirleme patlama 1,7 saniyelik fitil süresinden önce de gerçekleşebilir.
        if (age >= 1700 || v.ev.some(a => a[0] > e[0] && a[1] === 'x' && a[3] === i)) continue;
        const {x,y,z} = this.addFuse(i, age);
        this.snd.play('fuse', 'stone', this.volAt(x, y, z));
      }
    }
    if (reward) {
      const group=this.finds;
      // Ayarlar iki patlama arasında açıldıysa ilk özeti sakla. Önceki kazıyı
      // veya geç ulaşan eski bir patlamayı yeni ödüle katma.
      if (defer && group!==previous && previous?.blastAt!=null &&
          group.start-previous.start<=BLAST_WINDOW_MS &&
          blastAt>previous.blastAt && blastAt-previous.blastAt<=BLAST_WINDOW_MS) {
        group.previousBlast=previous;
      }
      group.blastAt=blastAt;
    }
    if (upgrade && (reward || this.finds?.pending)) this.finds.upgrade=upgrade;
    if (!defer) {
      // Her titreşim öncekini keser. Paketteki kişisel elmas, kaydı geçmişten
      // düşse bile yakın patlamadan ve diğer buluntulardan öncelikli.
      if (reward===8) {
        if (!this.reduced) this.flash=Math.max(this.flash || 0,.25);
        this.pulse([20,40,30]);
      } else if (blastPulse) this.pulse([30,30,60]);
      else if (reward) this.pulse(18);
      // Önceki paketin ipucunu koru, sesini tekrar çalma.
      if (upgrade || foundChest) this.findHint(reward ? this.finds : {upgrade},v.tnt,upgrade && reward!==14);
      if (reward) this.showFinds(reward);
      else if (remoteGem) this.snd.play('gem', 'stone', 0.3);
    }
    // İlk görünüm ve telafi paketlerinde güncel fitilleri sessizce eşitle.
    // Eski bir paket daha sonra doğrulanan patlamanın fitilini geri getirmesin.
    if (v.lit && v.ev[v.ev.length-1]?.[0]===this.evSeen) {
      this.fuses = [];
      for (const [i, start] of v.lit) {
        const age = Math.max(0, receivedAt - start);
        if (age < 1700) this.addFuse(i, age);
      }
    }
    this.evFirst = false;
  }
  findHint({upgrade,counts,tntAdded},tnt,playUpgrade) {
    let note='';
    if (counts?.[14] && tnt!=null) {
      note=tntAdded==null ? `${tnt} dinamitin var` :
        tntAdded ? `${tntAdded} dinamit eklendi` : 'Dinamit çantası dolu';
    }
    if (upgrade) {
      const tool=upgrade===2 ? '💎 Elmas kazma' : '⚒️ Demir kazma';
      this.hint(tool+(note ? ' · '+note : '! Daha hızlısın.'),3600);
      // Sandık en değerli buluntuysa aynı sesi showFinds çalacak.
      if (playUpgrade) this.snd.play('chest');
    } else if (note) this.hint('🧨 '+note,2600);
  }
  showFinds(reward) {
    const group=this.finds, order=[8,19,14,7,18,17];
    if (group.pending) {
      group.pending=false;
      // Ses ve titreşim yalnızca henüz gösterilmeyen ödüllere ait.
      reward=order.find(t=>group.counts[t]);
      const {upgrade,previousBlast:prev}=group;
      if (prev) {
        group.previousBlast=null;
        group.start=prev.start;
        group.points+=prev.points;
        group.total+=prev.total;
        group.upgrade ||= prev.upgrade;
        if (prev.counts[14]) group.tntAdded=null;
        for (const t of order) if (prev.counts[t]) group.counts[t]=(group.counts[t]||0)+prev.counts[t];
      }
      this.pulse(reward===8 ? [20,40,30] : 18);
      this.findHint(group,this.view.tnt,upgrade && reward!==14);
    }
    const {points,counts,total}=group;
    const types=order.filter(t=>counts[t]);
    const top=types[0], style=top===8?'gem':top===19?'emer':'';
    if (total>1) {
      const items=types.map(t=>ORE_LBL[t][0]+'×'+counts[t]).join(' ');
      this.pop('+'+points+'  '+items,(style+' batch').trim());
    } else {
      this.pop('+'+points+' '+ORE_LBL[top].join(' ')+'!',top===17||top===18?'sm':style);
    }
    // Görünürken yalnız yeni paketi, dönüşte biriken en değerli buluntuyu seslendir.
    this.snd.play(reward === 8 || reward === 19 ? 'gem' : reward === 14 ? 'chest' : 'gold', 'stone', reward === 17 ? 0.45 : reward === 18 ? 0.7 : 1);
  }
  addFuse(i, age) {
    let fuse=this.fuses.find(f=>f.i===i);
    if (!fuse) {
      fuse={i,x:i%W,y:Math.floor(i/(W*D)),z:Math.floor(i/W)%D};
      this.fuses.push(fuse);
    }
    fuse.t=this.time-age/1000;
    // Çizim saati sekme gizliyken veya sayfalar beklenirken yavaşlayabilir.
    fuse.startedAt=performance.now()-age;
    return fuse;
  }
  onPhase(prev, v) {
    try { this.snd.music(document.hidden?null:v.phase === 'play' ? 'race' : v.phase === 'ready' || v.phase === 'final' ? 'idle' : null); } catch { /* yok */ }
    if (v.phase === 'play' && prev && prev.phase === 'ready') {
      this.snd.play('go');
      this.detT=1;
      this.hint('Oku takip et. Kazma düğmesini basılı tut.',4200);
    }
    if (v.phase === 'final') { this.snd.play('end'); this.digging = false; }
    if (v.phase === 'ready') this.hint('', 0);
  }
  hint(t, ms) {
    this.el.hint.textContent = t;
    clearTimeout(this.hintT);
    if (ms) this.hintT = setTimeout(() => { if (!this.dead) this.el.hint.textContent = ''; }, ms);
  }
  volAt(x, y, z) { return this.me ? clamp(1.15 - Math.hypot(x + 0.5 - this.me.x, y + 0.5 - this.me.y, z + 0.5 - this.me.z) / 26, 0, 1) : 0.5; }
  // maden toplandı: parlak kıvılcımlar yukarı saçılır
  sparkle(x, y, z, t) {
    if (!this.X || this.reduced) return;
    const n = t === 8 ? 26 : t === 19 ? 20 : t === 17 ? 8 : 14;
    for (let k = 0; k < n && this.parts.length < this.level * 45; k++) {
      const a = Math.random() * TAU, sp = 1 + Math.random() * 2.6;
      this.parts.push({ x: x + 0.5, y: y + 0.5, z: z + 0.5, vx: Math.cos(a) * sp, vy: 2.5 + Math.random() * 4, vz: Math.sin(a) * sp, t, life: 0.7 + Math.random() * 0.6, s: 0.05 + Math.random() * 0.05, r: Math.random() * 6, glow: 1 });
    }
  }
  explode(i, nearbyOnly=false) {
    const x = i % W, z = Math.floor(i / W) % D, y = Math.floor(i / (W * D));
    const p=this.me;
    if (p) {
      const dx=p.x-x-.5, dy=p.y+.9-y-.5, dz=p.z-z-.5, d=Math.hypot(dx,dy,dz);
      if (d<5) {
        const k=(5-d)*2.2/Math.max(.4,d);
        p.vx=(p.vx||0)+dx*k;
        p.vz=(p.vz||0)+dz*k;
        p.vy=Math.max(p.vy||0,4+(5-d)*1.4);
        p.ground=false;
        p.kb=.5;
      } else if (nearbyOnly) return;
    } else if (nearbyOnly) return;
    const vol = this.volAt(x, y, z);
    this.snd.play('boom', 'stone', vol);
    for (let k = 0; k < 46 && this.parts.length < 300; k++) {
      const a = Math.random() * TAU, e = (Math.random() - 0.3) * 1.5, sp = 3 + Math.random() * 7;
      this.parts.push({ x: x + 0.5, y: y + 0.5, z: z + 0.5, vx: Math.cos(a) * Math.cos(e) * sp, vy: Math.sin(e) * sp + 3, vz: Math.sin(a) * Math.cos(e) * sp, t: k % 5 === 0 ? 33 : k % 3 === 0 ? 2 : 3, life: 0.8 + Math.random() * 0.8, s: 0.08 + Math.random() * 0.12, r: Math.random() * 6 });
    }
    this.booms.push({ x: x + 0.5, y: y + 0.5, z: z + 0.5, t: this.time });
    if (vol > 0.25) {
      this.shake = Math.max(this.shake || 0, vol * 0.55);
      this.flash = Math.max(this.flash || 0, vol * 0.4);
      return true;
    }
  }
  tryTnt() {
    if (!this.playing()) return;
    if (!(this.view.tnt > 0)) { this.snd.play('deny'); this.hint('Dinamitin yok — sandıklardan çıkar 🎁', 2000); return; }
    if (performance.now() - (this.tntAt || 0) < 600) return;
    const place=this.placement(this.hit,'tnt');
    if (!place) return;
    const {tx,ty,tz}=place;
    this.tntAt = performance.now();
    this.sendPosition();
    const i = I(tx, ty, tz);
    this.predictBlock(i, 33);
    this.snd.play('place', 'wood', 1);
    this.pulse(12);
    (this.tntWarnings ??= new Map()).set(i,{until:this.tntAt+1500});
    this.syncTntHint(true);
    try { this.ctx.send('tnt', { i, seed:this.seed }); } catch { /* yok */ }
  }
  detect() {
    const el=this.el.det;
    if (!this.me || !this.sites || this.view?.phase!=='play') {
      this.signalTarget=null;
      el.className='ba-det';
      return;
    }
    const edge=this.signalEdge ??= [];
    edge.length=0;
    this.detX=this.me.x; this.detY=this.me.y; this.detZ=this.me.z;
    const target=compassTarget(this,this.signalTarget?.i,edge);
    this.signalTarget=target;
    if (!target) {
      el.className='ba-det on quiet';
      this.el.ore.textContent='Sinyal yok';
      this.el.depth.textContent=this.me.water?'Kıyıya dön':'Mağara ara';
      this.detLv=0;
      return;
    }
    const {type,dx,dz,distance}=target;
    const level=distance<2.8?3:distance<5?2:1;
    const aligned=target.aligned;
    // Mesafe gözden ölçülür. Blok sayısı ve yön için ayak seviyesini kullan.
    const offset=Math.floor(target.i/(W*D))-Math.floor(this.me.y+.001);
    const vertical=Math.abs(offset);
    const height=vertical<1?'Aynı seviye':vertical+' '+(offset<0?'aşağı':'yukarı');
    const name=NAME[type]+' +'+PTS[type];
    const steps=Math.max(1,Math.round(Math.hypot(dx,dz)));
    const label=aligned ? (offset<0?'Altında':'Üstünde')+' · '+vertical+' blok' : steps+' blok · '+height;
    el.className='ba-det on l'+level+(aligned?' vertical':'');
    el.style.setProperty('--ore',ORE_RGB[type]);
    if (this.el.ore.textContent!==name) this.el.ore.textContent=name;
    if (this.el.depth.textContent!==label) this.el.depth.textContent=label;
    this.el.bearing.textContent=aligned ? (offset<0?'↓':'↑') : '➤';
    if (level===3 && this.detLv!==3) this.snd.play('tick','stone',.6);
    this.detLv=level;
    this.turnSignal();
  }
  stepCompass(dt) {
    // Eksik dünyada eski oku gösterme. Geçerli hedef tercihini dönüşe kadar koru.
    const det=this.el.det;
    if (this.offline || this.waitingResult || this.syncing()) {
      if (!det.hidden) det.hidden=true;
      return;
    }
    if (det.hidden) {
      det.hidden=false;
      this.detT=1;
    }
    // Dikey kazıda da yeni bloğa girilen karede derinliği güncelle.
    const p=this.me;
    const cell=p && this.view?.phase==='play'
      ? I(Math.floor(p.x),Math.floor(p.y+.001),Math.floor(p.z)) : -1;
    this.detT=(this.detT||0)+dt;
    if (this.detT>.2 || cell!==this.detCell || (cell>=0 && this.signalRangeChanged())) {
      this.detCell=cell;
      this.detT=0;
      this.detect();
    } else if (cell>=0) this.turnSignal();
  }
  signalRangeChanged() {
    const spot=this.signalTarget, p=this.me;
    if (!this.signalEdge || (p.x===this.detX && p.y===this.detY && p.z===this.detZ)) return false;
    if (spot && spot.distance>SIGNAL_RADIUS-CELL_MARGIN && !inSignalRange(spot.i,p)) return true;
    if (spot && spot.type!==14) return false;
    for (const i of this.signalEdge) {
      if (spot && this.wb[i]===14) continue;
      if (inSignalRange(i,p)) return true;
    }
    return false;
  }
  turnSignal() {
    const spot=this.signalTarget;
    if (!spot) return;
    const dx=spot.i%W+.5-this.me.x, dz=Math.floor(spot.i/W)%D+.5-this.me.z;
    const angle=spot.aligned ? 0 : Math.round(bearing(dx,dz,this.cam.yaw)*180/Math.PI)-90;
    if (angle!==this.lastBearing) {
      this.el.bearing.style.transform='rotate('+angle+'deg)';
      this.lastBearing=angle;
    }
  }
  pop(text, gem) {
    this.el.wrap.querySelector('.ba-pop')?.remove();
    const d = document.createElement('div');
    d.className = 'ba-pop' + (gem ? ' ' + gem : '');
    d.textContent = text;
    this.el.wrap.appendChild(d);
    setTimeout(() => d.remove(), 1500);
  }
  feed(html) {
    const d = document.createElement('div');
    d.innerHTML = html;
    this.el.feed.appendChild(d);
    while (this.el.feed.children.length > 4) this.el.feed.firstChild.remove();
    setTimeout(() => d.remove(), 4600);
  }

  /* ---------- envanter çubuğu ---------- */
  myColor() { const v = this.view; return v && v.me >= 0 && v.players[v.me] ? v.players[v.me].c : 0; }
  slotT(k) { const hb = HOTS[this.map | 0] || HOT; return hb[k] < 0 ? 20 + this.myColor() : hb[k]; }
  renderBar(force) {
    const inv = this.inv || {};
    const key = HOT.map((_, k) => inv[this.slotT(k)] || 0).join(',') + '|' + this.sel + '|' + this.myColor() + '|' + (this.map | 0);
    if (!force && key === this.barKey) return;
    this.barKey = key;
    if (!this.atlasUrl) { try { this.atlasUrl = (this.atlasCv || (this.atlasCv = drawAtlas())).toDataURL(); } catch { this.atlasUrl = ''; } }
    this.el.bar.innerHTML = HOT.map((_, k) => {
      const t = this.slotT(k), n = inv[t] || 0, tl = FACE_T(t, 4, this.map);
      const px = (tl % 8) * (100 / 7), py = Math.floor(tl / 8) * (100 / 7);
      const label=esc(t>=20 && t<=31 ? 'Renkli blok' : NAME[t] || '');
      return `<button class="ba-slot ${k===this.sel?'on':''} ${n?'':'no'}" data-k="${k}" title="${label}" aria-label="${label}, ${n} adet" aria-pressed="${k===this.sel}"><span class="ic" style="background-image:url(${this.atlasUrl});background-position:${px}% ${py}%"></span><b>${n}</b></button>`;
    }).join('');
  }

  /* ---------- fizik ---------- */
  blk(x, y, z) { if (x < 0 || z < 0 || x >= W || z >= D) return 0; if (y < 0) return 9; if (y >= H) return 0; return this.wb[I(x, y, z)]; }
  // gövde bloğun içinde kaldıysa (biri dibime blok koydu vb.) en yakın boş yere çık: önce bir blok yukarı, sonra yanlar
  unstick() {
    const p = this.me;
    if (!this.hitsAt(p.x, p.y, p.z)) return true;
    const fx = Math.floor(p.x) + 0.5, fz = Math.floor(p.z) + 0.5, fy = Math.floor(p.y + 0.001);
    const C = [[0, 1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [1, 1, 0], [-1, 1, 0], [0, 1, 1], [0, 1, -1], [1, 0, 1], [1, 0, -1], [-1, 0, 1], [-1, 0, -1], [0, 2, 0], [0, -1, 0]];
    for (let k = 0; k < C.length; k++) {
      const x = C[k][0] ? fx + C[k][0] : p.x, z = C[k][2] ? fz + C[k][2] : p.z, y = fy + C[k][1];
      if (y < 1 || y > H - 2 || x < PW || z < PW || x > W - PW || z > D - PW) continue;
      if (!this.hitsAt(x, y, z)) { p.x = x; p.y = y; p.z = z; if (p.vy < 0) p.vy = 0; return true; }
    }
    return false;
  }
  hitsAt(x, y, z) {
    const x0 = Math.floor(x - PW), x1 = Math.floor(x + PW), y0 = Math.floor(y), y1 = Math.floor(y + PH - 0.01), z0 = Math.floor(z - PW), z1 = Math.floor(z + PW);
    for (let yy = y0; yy <= y1; yy++) for (let zz = z0; zz <= z1; zz++) for (let xx = x0; xx <= x1; xx++) if (isSolid(this.blk(xx, yy, zz))) return true;
    return false;
  }
  // Çarpışma ve otomatik sıçrama, açılış yönü denemesiyle aynı sabit adımda işlenir.
  advancePlayer(dt) {
    const p=this.me;
    if (!p) return;
    const ticks=(p.moveFraction||0)+dt*MOVE_HZ;
    const steps=Math.floor(ticks+1e-9);
    p.moveFraction=Math.max(0,ticks-steps);
    for (let i=0;i<steps;i++) {
      if (i===steps-1) {
        p.prevX=p.x; p.prevY=p.y; p.prevZ=p.z;
      }
      this.stepMe(1/MOVE_HZ);
    }
    // Kesirli karelerde kamerayı ve modeli son iki konum arasında çiz.
    // Sıkışmadan kurtarma gibi ani yer değişikliklerini yumuşatma.
    if (p.prevX==null) return;
    const dx=p.x-p.prevX, dy=p.y-p.prevY, dz=p.z-p.prevZ;
    const lag=Math.max(Math.abs(dx),Math.abs(dy),Math.abs(dz))>.3 ? 0 : 1-p.moveFraction;
    p.drawX=p.x-dx*lag; p.drawY=p.y-dy*lag; p.drawZ=p.z-dz*lag;
  }
  stepMe(dt,probe=false) {
    const p = this.me;
    if (!p) return;
    const k = this.keys;
    let fx = 0, fz = 0;
    if (this.joy) { fx = this.joy.x; fz = -this.joy.y; }
    if (k.has('w') || k.has('arrowup')) fz += 1;
    if (k.has('s') || k.has('arrowdown')) fz -= 1;
    if (k.has('a') || k.has('arrowleft')) fx -= 1;
    if (k.has('d') || k.has('arrowright')) fx += 1;
    const ln = Math.hypot(fx, fz);
    if (ln > 1) { fx /= ln; fz /= ln; }
    const yaw = this.cam.yaw, sy = Math.sin(yaw), cy = Math.cos(yaw);
    const wx = sy * fz - cy * fx, wz = cy * fz + sy * fx;
    const bx = Math.floor(p.x), bz = Math.floor(p.z);
    const inW = this.blk(bx, Math.floor(p.y + 0.15), bz) === 10 || this.blk(bx, Math.floor(p.y + 0.95), bz) === 10;
    // Yön denemesinde su ve magma etkilerini tetiklemeden dur.
    if (probe && inW) return false;
    if (inW && !p.water && p.vy < -4) this.snd.play('splash', 'dirt', 0.8);
    if (inW && !p.water && !this.swimHint && this.view && this.view.phase === 'play') { this.swimHint = true; this.hint('↑ ile yüksel. Dalmak için aşağı bakıp ilerle.', 5200); }
    p.water = inW;
    p.jumpCd = Math.max(0, (p.jumpCd || 0) - dt);
    const run = !inW && !this.digging && (this.joy?.run || k.has('shift')) && ln > 0.5;
    const spd = (inW ? 2.6 : run ? 5.7 : 4.3) * (this.digging && p.ground ? 0.55 : 1);
    const onIce = p.ground && this.blk(Math.floor(p.x), Math.floor(p.y - 0.5), Math.floor(p.z)) === 35;
    const fr = onIce ? 2.2 : p.ground && !inW && !ln ? 25 : p.ground || inW ? 14 : 4;
    p.vx = damp(p.vx, wx * spd, fr, dt);
    p.vz = damp(p.vz, wz * spd, fr, dt);
    const jump = this.jumpHeld || k.has(' ') || this.jumpBuffer>0;
    this.jumpBuffer=Math.max(0,(this.jumpBuffer||0)-dt);
    if (p.hopT > 0) {
      // sudan çıkış: kenarın üstüne doğru küçük sıçrayış (su direnci yok)
      p.hopT -= dt;
      p.vy -= 27 * dt;
    } else if (inW) {
      // yüzme: kendiliğinden yüzeye çıkar (göğüs hizasında süzülür); ⤒ yukarı; aşağı bakıp ileri gitmek dalıştır; kazarken olduğu yerde kalır
      let sy = Math.floor(p.y + 0.15);
      while (sy < H && this.blk(bx, sy, bz) === 10) sy++;
      // dalış/çıkış yalnızca kamera belirgin şekilde aşağı (ya da yukarı) bakarken ileri gidince: normal bakışta yüzeyde kalır
      const pit = this.cam.pitch, pk = pit < -0.62 ? (pit + 0.62) / 0.55 : pit > 0.2 ? (pit - 0.2) / 0.55 : 0;
      const dive = clamp(pk, -1, 1) * Math.max(0, fz) * 3.4;
      const floatT = clamp((sy - 1.2 - p.y) * 2.4, -1.6, 2.4);
      const vT = jump ? 3.8 : this.digging ? 0 : Math.abs(dive) > 0.45 ? dive : floatT;
      p.vy = damp(p.vy, vT, 4.5, dt);
    } else {
      p.vy -= 27 * dt;
      if (p.vy < -30) p.vy = -30;
      // kenardan düşerken kısa bir süre daha zıplanabilir (coyote), arka arkaya çift zıplama olmaz
      p.coy = p.ground ? 0.12 : Math.max(0, (p.coy || 0) - dt);
      if (jump && (p.ground || p.coy > 0) && !(p.jumpCd > 0)) { this.jumpBuffer=0; p.vy = 8.6; p.ground = false; p.coy = 0; p.jumpCd = 0.22; this.snd.play('jump', 'dirt', 0.6); }
    }
    // Yalnız oyuncunun yöneldiği basamağa sıçra. Bırakılan kolun ataleti
    // ve duvar boyunca yürürken küçük yan sapmalar sıçrama başlatmasın.
    if (p.ground && !inW && ln>.23 && Math.hypot(p.vx,p.vz)>1) {
      const magnitude=Math.hypot(wx,wz);
      const ahead=(PW+.12)/magnitude;
      const ax=p.x+(Math.abs(wx)>.2*magnitude ? wx*ahead : 0);
      const az=p.z+(Math.abs(wz)>.2*magnitude ? wz*ahead : 0);
      if (this.hitsAt(ax,p.y+.05,az) && !this.hitsAt(ax,p.y+1.05,az) && !this.hitsAt(p.x,p.y+1.05,p.z)) {
        p.vy=8;
        p.ground=false;
        p.coy=0;
        p.jumpCd=.22;
      }
    }
    if (inW && !p.climb && ln > 0.25 && !(p.hopT > 0)) {
      const dl = Math.hypot(wx, wz) || 1, dx = wx / dl, dz = wz / dl;
      const ax = p.x + dx * (PW + 0.22), az = p.z + dz * (PW + 0.22);
      if (this.hitsAt(ax, p.y + 0.05, az) || this.hitsAt(ax, p.y + 0.8, az)) {
        for (let ty = Math.floor(p.y) + 1; ty <= Math.floor(p.y) + 3; ty++) {
          if (ty - p.y > 2.6) break;
          if (!isSolid(this.blk(Math.floor(ax), ty - 1, Math.floor(az)))) continue;
          if (this.hitsAt(ax, ty + 0.02, az)) continue;
          if (this.hitsAt(p.x, Math.min(ty + 0.02, p.y + 2.5), p.z) && ty - p.y > 0.3) break;
          p.climb = { top: ty + 0.02, dx, dz, t: 0 };
          break;
        }
      }
    }
    if (p.climb) {
      const c = p.climb;
      c.t += dt;
      p.vy = 5.4;
      p.vx = c.dx * 0.9; p.vz = c.dz * 0.9;
      if (p.y >= c.top || c.t > 0.85) { p.climb = null; p.vy = 3.2; p.vx = c.dx * 3.4; p.vz = c.dz * 3.4; p.hopT = 0.3; this.snd.play('step', 'dirt', 0.5); }
    }
    const was = p.ground, vyWas = p.vy;
    p.ground = false;
    // içinde kaldıysak önce çık; çıkamadıysak yalnızca yatay yürüyerek kurtul (düşme, yukarı fırlama yok)
    const ghost = !this.unstick();
    if (ghost) { p.vy = 0; p.ground = true; }
    const mv = (ax, d) => {
      if (ghost) { if (ax === 0) p.x += d; else if (ax === 2) p.z += d; return; }
      if (!d) return;
      const n = Math.ceil(Math.abs(d) / 0.3);
      for (let s = 0; s < n; s++) {
        const st = d / n;
        if (ax === 0) { p.x += st; if (this.hitsAt(p.x, p.y, p.z)) { p.x -= st; p.vx = 0; break; } }
        else if (ax === 2) { p.z += st; if (this.hitsAt(p.x, p.y, p.z)) { p.z -= st; p.vz = 0; break; } }
        else {
          p.y += st;
          if (this.hitsAt(p.x, p.y, p.z)) {
            p.y -= st;
            if (st < 0) { p.ground = true; const sy = Math.floor(p.y + 0.001); if (!this.hitsAt(p.x, sy, p.z)) p.y = sy; }
            p.vy = 0;
            break;
          }
        }
      }
    };
    mv(0, p.vx * dt);
    mv(2, p.vz * dt);
    mv(1, p.vy * dt);
    p.x = clamp(p.x, PW + 0.01, W - PW - 0.01);
    p.z = clamp(p.z, PW + 0.01, D - PW - 0.01);
    // magma: basınca yakar ve havaya fırlatır
    const hot=p.ground && this.blk(Math.floor(p.x), Math.floor(p.y - 0.5), Math.floor(p.z)) === 38;
    if (probe) return !hot;
    if (hot) {
      p.vy = 9.8; p.ground = false;
      const a = Math.random() * TAU;
      p.vx += Math.cos(a) * 3; p.vz += Math.sin(a) * 3;
      this.shake = Math.max(this.shake || 0, 0.15);
      this.snd.play('hot', 'stone', 1);
      this.pulse(30);
      if (performance.now() - (this.hotAt || 0) > 4000) { this.hotAt = performance.now(); this.hint('Sıcak! 🔥 Magmaya basma', 1800); }
      for (let k = 0; k < 8 && this.parts.length < 280; k++) this.parts.push({ x: p.x + (Math.random() - 0.5) * 0.6, y: p.y + 0.1, z: p.z + (Math.random() - 0.5) * 0.6, vx: (Math.random() - 0.5) * 2, vy: 2 + Math.random() * 3, vz: (Math.random() - 0.5) * 2, t: 38, life: 0.5 + Math.random() * 0.4, s: 0.05, r: Math.random() * 6, glow: 1 });
    }
    if (!was && p.ground && vyWas < -7) { const bt = this.blk(Math.floor(p.x), Math.floor(p.y - 0.5), Math.floor(p.z)); if (bt && bt !== 10) this.burst(Math.floor(p.x), Math.floor(p.y - 0.5), Math.floor(p.z), bt, vyWas < -13 ? 9 : 5, [0, 1, 0]); this.landK = Math.min(1, -vyWas / 16); if (vyWas < -15) this.shake = Math.max(this.shake || 0, 0.12); }
    if (!was && p.ground && vyWas < -9) this.snd.play('land', mat(this.blk(Math.floor(p.x), Math.floor(p.y - 0.5), Math.floor(p.z))), 0.8);
    // biri ayağımın dibine blok koyduysa: yukarı it
    if (!ghost) this.unstick();
    if (p.y < -4) { p.y = this.hgt ? this.hgt[Math.floor(p.z) * W + Math.floor(p.x)] + 2 : H; p.vy = 0; }
    // yürüme sesi ve animasyonu
    const hs = Math.hypot(p.vx, p.vz);
    p.ph += hs * dt * 2.6;
    if (p.ground && hs > 1.2) {
      this.stepT += dt * hs;
      if (this.stepT > 1.55) { this.stepT = 0; if (run) { const bt = this.blk(Math.floor(p.x), Math.floor(p.y - 0.5), Math.floor(p.z)); if (bt && bt !== 10) this.burst(Math.floor(p.x), Math.floor(p.y - 0.5), Math.floor(p.z), bt, 2, [0, 1, 0]); } this.snd.play('step', mat(this.blk(Math.floor(p.x), Math.floor(p.y - 0.5), Math.floor(p.z))), 0.5); }
    }
    p.walk = hs > 0.6;
    { // karakter yürüdüğü yöne döner; kazarken ve blok koyarken baktığı yöne
      const busy = this.digging || this.mouseDig || performance.now() - p.placeT < 500 || this.cam.fp;
      const tgt = p.walk && !busy ? Math.atan2(p.vx, p.vz) : this.cam.yaw;
      if (p.face == null) p.face = tgt;
      let df = tgt - p.face; df = Math.atan2(Math.sin(df), Math.cos(df));
      p.face += df * Math.min(1, dt * 11);
    }
    p.run = run;
    p.f = (p.walk ? 1 : 0) | (this.digging || this.mouseDig ? 2 : 0) | (performance.now() - p.placeT < 300 ? 4 : 0) | (inW ? 8 : 0);
  }

  /* ---------- kamera + hedef ---------- */
  camDir() { const c = this.cam; return [Math.sin(c.yaw) * Math.cos(c.pitch), Math.sin(c.pitch), Math.cos(c.yaw) * Math.cos(c.pitch)]; }
  toggleView(e) {
    if (!this.playing() || this.cpu) return;
    if (this.digging || this.mouseDig || this.digPausedAt!=null) this.noteDigTurn(e);
    this.cam.fp = !this.cam.fp;
    // Kazma parmağı sonraki kareden önce kalkarsa yeni konumdan nişan al.
    this.stepCam(0);
    this.el.view.setAttribute('aria-pressed',String(this.cam.fp));
  }
  // Dokunma hareketleri arasında da çizimle aynı omuz düzeltmesini kullan.
  aimDir(d, c=this.cam) {
    if (c.fp || !c.aimSide) return d;
    const x=d[0]+Math.cos(c.yaw)*c.aimSide, y=d[1]-c.aimLift, z=d[2]-Math.sin(c.yaw)*c.aimSide;
    const length=Math.hypot(x,y,z);
    return [x/length,y/length,z/length];
  }
  stepCam(dt) {
    this.shake=this.reduced ? 0 : (this.shake||0)*Math.exp(-9*dt);
    this.roll=this.shake>.004 ? Math.sin(this.time*38)*this.shake*.07 : 0;
    const c = this.cam, p = this.me;
    const asp = (this.vw || 1) / (this.vh || 1);
    this.fovK = damp(this.fovK || 0, p && p.run && p.walk ? 1 : 0, 6, dt);
    this.fov = this.opts.fov*Math.PI/180 + (this.reduced ? 0 : this.fovK * 0.04);
    const d = this.camDir();
    if (!p || this.view?.phase === 'ready') {
      const a=(this.reduced ? 0 : this.time*.055)+0.65;
      const radius=asp<1 ? 57 : 45;
      c.ex=32+Math.cos(a)*radius; c.ez=32+Math.sin(a)*radius;
      c.ey=(this.map===2||this.map===3 ? 37 : 27)+Math.sin(a*3)*1.3;
      c.tx=32; c.ty=asp<1?21:(this.map===2||this.map===3 ? 20:18); c.tz=32;
      this.fov=asp<1 ? 1.22 : .86;
      return;
    }
    // göz yüksekliği yumuşar: basamak çıkarken kamera zıplamaz
    const feet=p.drawY??p.y;
    if (this.eyeY == null || Math.abs(this.eyeY - feet) > 2.5) this.eyeY = feet;
    this.eyeY = damp(this.eyeY, feet, p.ground ? 14 : 30, dt);
    this.landK = Math.max(0, (this.landK || 0) - dt * 4.5);
    const fpBob = !this.reduced && c.fp && p.walk && p.ground ? Math.sin(p.ph * 2) * 0.04 : 0;
    c.eye = [p.drawX??p.x, this.eyeY + EYE + fpBob - (this.reduced ? 0 : this.landK * 0.14), p.drawZ??p.z];
    c.viewYaw=c.yaw;
    c.viewPitch=c.pitch;
    this.positionCam(c,d,dt);
    const aim=this.aimDir(d);
    c.tx = c.ex + aim[0]; c.ty = c.ey + aim[1]; c.tz = c.ez + aim[2];
  }
  positionCam(c,d,dt) {
    const eye=c.eye;
    if (c.fp) {
      c.ex = eye[0]; c.ey = eye[1]; c.ez = eye[2];
    } else {
      const want = c.dist;
      // İki görüş de dört blok ötedeki hedefin ön yüzünde buluşur.
      // Duvar uzaklaşırken kamera nişan doğrusu boyunca geri çekilir.
      const focus=3.5, side=.4, lift=.14, rx=-Math.cos(c.yaw)*side, rz=Math.sin(c.yaw)*side;
      const offset=s=>Math.min(1,s/1.7)*(1+s/focus);
      let best = want;
      for (let s = 0.3; s <= want; s += 0.15) {
        const k=offset(s);
        const qx=eye[0]-d[0]*s+rx*k, qy=eye[1]-d[1]*s+lift*k, qz=eye[2]-d[2]*s+rz*k;
        if (isSolid(this.blk(Math.floor(qx), Math.floor(qy), Math.floor(qz))) || isSolid(this.blk(Math.floor(qx), Math.floor(qy - 0.15), Math.floor(qz)))) { best = Math.max(0.3, s - 0.3); break; }
      }
      c.cur = c.cur == null ? best : best < c.cur ? best : damp(c.cur, best, 5, dt);
      const s = c.cur;
      // dar yerde (tünel, kuyu) kamera omuzda sıkışmasın: kendiliğinden göz hizasına geçer
      // Dik bakışta gövde nişanı kapatmasın. Duvarın yumuşatılmış
      // mesafesini koru ki parmak durunca kamera hedefi kaydırmasın.
      const tilt=clamp((1.25-Math.abs(c.pitch))/.6,0,1);
      const back=Math.min(s*clamp((s-1.1)/.6,0,1),want*tilt*tilt*(3-2*tilt));
      const k=offset(back);
      c.ex=eye[0]-d[0]*back+rx*k;
      c.ey=eye[1]-d[1]*back+lift*k;
      c.ez=eye[2]-d[2]*back+rz*k;
      c.aimSide=side*k/(back+focus);
      c.aimLift=lift*k/(back+focus);
      c.back=back;
    }
  }
  // ekran merkezinden ışın: ilk dolu blok + yüz normali (DDA)
  ray() {
    const dir=this.camDir();
    let c=this.cam;
    // İki kare arasındaki kaydırmada ışının başlangıcı da omuzla döner.
    // Çizilen kamerayı değiştirmeden ve geri çekilmeyi ilerletmeden ölç.
    if (!c.fp && c.eye && (c.yaw!==c.viewYaw || c.pitch!==c.viewPitch)) {
      c={...c};
      this.positionCam(c,dir,0);
    }
    const d=this.aimDir(dir,c);
    let x = Math.floor(c.ex), y = Math.floor(c.ey), z = Math.floor(c.ez);
    const sx = Math.sign(d[0]) || 1, sy = Math.sign(d[1]) || 1, sz = Math.sign(d[2]) || 1;
    const tdx = Math.abs(1 / (d[0] || 1e-9)), tdy = Math.abs(1 / (d[1] || 1e-9)), tdz = Math.abs(1 / (d[2] || 1e-9));
    let tx = (sx > 0 ? x + 1 - c.ex : c.ex - x) * tdx, ty = (sy > 0 ? y + 1 - c.ey : c.ey - y) * tdy, tz = (sz > 0 ? z + 1 - c.ez : c.ez - z) * tdz;
    let n = [0, 0, 0], t = 0;
    const back=c.fp ? 0 : (c.back ?? c.cur ?? 0);
    const maxT = back + REACH + 0.5;
    // üçüncü kişide kamera ile karakter arasındaki blokları (ot, yaprak) hedefleme
    const minT = Math.max(0, back - 0.9);
    const placements=this.digPlacements?.size ? this.digPlacements : null;
    let through, openedAt, throughWater=false, previous=0, waterFaces=0;
    while (t < maxT) {
      const b = this.blk(x, y, z);
      // meshRegion suyun altını ve katı bloklara bitişik yüzlerini çizmez.
      // Kameranın içinde olduğu suya giriş yüzeyi de yoktur.
      if (b === 10) {
        throughWater=true;
        if (t>0 && previous!==10 && !hides(previous) && n[1]!==-1) waterFaces++;
      } else {
        if (previous===10 && !hides(b) && n[1]!==1) waterFaces++;
        if (b && t >= minT) return { x, y, z, n, t, b, through, openedAt, throughWater, waterFaces };
      }
      previous=b;
      // Yalnız nişan hattında, hedefin önünde kalan değişiklikler kazıyı etkiler.
      if ((this.pend.size || placements) && t>=minT && x>=0 && x<W && z>=0 && z<D && y>=0 && y<H) {
        const j=I(x,y,z);
        if (this.pend.has(j)) (through ??= []).push(j);
        const at=placements?.get(j);
        if (at!=null) openedAt=Math.max(openedAt ?? 0,at);
      }
      if (tx < ty && tx < tz) { x += sx; t = tx; tx += tdx; n = [-sx, 0, 0]; }
      else if (ty < tz) { y += sy; t = ty; ty += tdy; n = [0, -sy, 0]; }
      else { z += sz; t = tz; tz += tdz; n = [0, 0, -sz]; }
      if (y < -1 || y > H + 2) break;
    }
    return null;
  }
  reachOk(x, y, z) { const p = this.me; if (!p) return false; return Math.hypot(x + 0.5 - p.x, y + 0.5 - (p.y + 1.5), z + 0.5 - p.z) <= REACH; }
  pulse(pattern) {
    const scale=this.opts.haptics/100;
    if (!scale || typeof navigator.vibrate!=='function') return;
    const duration=ms=>Math.max(1,Math.round(ms*scale));
    vibrate(Array.isArray(pattern) ? pattern.map((ms,i)=>i%2 ? ms : duration(ms)) : duration(pattern));
  }
  digInputTime(e) {
    const now=performance.now();
    return e.timeStamp>0 && e.timeStamp<=now ? e.timeStamp : now;
  }
  noteDigTurn(e) {
    const turn=this.digTurn ??= {};
    // İlk harekette son karenin hedefini kullan. Yalnız ara yönlere ışın at.
    if (turn.at==null) {
      const h=this.hit;
      turn.i=h ? I(h.x,h.y,h.z) : -1;
      turn.since=null;
    } else {
      const h=this.ray();
      const i=h ? I(h.x,h.y,h.z) : -1;
      if (turn.i!==i) { turn.i=i; turn.since=turn.at; }
    }
    turn.at=this.digInputTime(e);
  }
  digDuration(b) {
    return (HARD[b]||0.6)/(1+0.4*(this.view.tool||0));
  }
  decayDig(at,dt) {
    // Bırakma ve yeniden basma aynı kareye sığsa da arayı yalnız bir kez say.
    if (this.digPausedAt!=null) {
      dt=Math.max(0,at-this.digPausedAt)/1000;
      if (dt>0) this.digPausedAt=at;
    }
    this.digT=Math.max(0,this.digT-dt*3);
  }
  endDig(e,mouse=false) {
    if (mouse) this.mouseDig=false;
    else this.digging=false;
    if (this.digging || this.mouseDig) return;
    // İlk basış veya dönüş henüz bir karede işlenmediyse hedefi şimdi ölç.
    // Sonraki kare aynı dönüşü ikinci kez işleyip bu süreyi silmesin.
    if (this.digStart!=null || this.digTurn?.at!=null || this.digPlacements?.size) {
      const i=this.updateDigTarget();
      if (this.digI!==i) { this.digI=i; this.digT=0; }
    }
    const h=this.hit;
    if (!h || this.digI!==I(h.x,h.y,h.z)) return;
    const at=this.digInputTime(e);
    this.digPausedAt=at;
    // Son kareden bırakışa kadar aynı hedefte geçen süreyi koru.
    // Bırakma olayı tek başına darbe veya kırma isteği üretmez.
    const held=(at-Math.max(this.lastT,this.digStart ?? 0))/1000;
    if (held<=0) return;
    this.digT=Math.min(1,this.digT+Math.min(held,.1)/this.digDuration(h.b));
  }
  beginDig(e,mouse=false) {
    if (!this.digging && !this.mouseDig) {
      const pressedAt=this.digInputTime(e);
      if (this.digPausedAt!=null) this.decayDig(pressedAt,0);
      // Kuyrukta bekleyen basış, yeni hedefin gelişinden önceye uzanmasın.
      this.digStart=Math.max(pressedAt,this.digStart ?? 0);
      this.digPausedAt=null;
    }
    if (mouse) this.mouseDig=true;
    else this.digging=true;
  }
  updateDigTarget() {
    let h=this.playing() ? this.ray() : null;
    if (h && !this.reachOk(h.x,h.y,h.z)) h=null;
    if (h && (h.b===9 || h.b===38)) h.bed=true;
    this.hit=h;
    const i=h ? I(h.x,h.y,h.z) : -1;
    const turn=this.digTurn;
    if (turn?.at!=null) {
      // Aynı karede başka bloğa bakıp geri dönmek de kazıyı keser.
      // Son hedefte kesintisiz geçirilen süreyi yeniden basışla sınırla.
      if (turn.i!==i || turn.since!=null) {
        this.digT=0;
        this.digStart=Math.max(this.digStart ?? 0,turn.i===i ? turn.since : turn.at);
      }
      turn.at=null;
    }
    if (this.digPlacements?.size) {
      const placedAt=this.digPlacements.get(i);
      // Aradaki kare çizilmese de kapalı geçitten kazı ilerlemesi taşıma.
      if (h?.openedAt!=null) this.digT=0;
      // Yeniden basış, bu kareden sonra işlenirse de açılma anını koru.
      if (h && (placedAt!=null || h.openedAt!=null))
        this.digStart=Math.max(this.digStart ?? 0,placedAt ?? 0,h.openedAt ?? 0);
      this.digPlacements.clear();
    }
    return h && !h.bed && h.b!==33 ? i : -1;
  }
  refreshTarget() {
    const i=this.updateDigTarget(),h=this.hit;
    this.preview = this.placing && h ? this.placement(h) : null;
    this.el.x.classList.toggle('on', !!h);
    const lab = h && (!h.bed || h.b === 38) ? (NAME[h.b] || (h.b >= 20 ? 'Renkli blok' : '')) : '';
    const points=h && PTS[h.b];
    if (lab !== this.lastLab) {
      this.lastLab=lab;
      this.el.tgt.textContent=points ? lab+'  +'+points+' puan' : lab;
      this.el.tgt.classList.toggle('valuable',!!points);
      if (points) this.el.tgt.style.setProperty('--ore',ORE_RGB[h.b]);
    }
    return i;
  }
  stepTarget(dt) {
    const i=this.refreshTarget(),h=this.hit;
    // kazma
    const want=(this.digging || this.mouseDig) && i!==-1;
    if (!want) {
      if (h && i===this.digI) this.decayDig(this.lastT,dt);
      else this.digT=0;
      if (!this.digT) this.digPausedAt=null;
      this.stroke=0;
      this.el.x.style.setProperty('--dig','0deg');
      return;
    }
    if (i!==this.digI) { this.digI=i; this.digT=0; }
    // Kare zamanı basıştan veya hedefi değiştiren güncellemeden önce kalabilir.
    if (this.digStart!=null) {
      const held=(this.lastT-this.digStart)/1000;
      dt=Math.min(dt,Math.max(0,held));
      if (held>=0) this.digStart=null;
    }
    const hard=this.digDuration(h.b);
    // Son darbe bloğu kırar. Diğer darbelerde kol, ses ve kırıntılar aynı anda tepki verir.
    const beats=Math.max(1,Math.round(hard/.32));
    const prev=Math.floor(this.digT*beats);
    const progress=this.digT+dt/hard;
    // Saatlerdir açık sekmede zaman damgalarının farkı yuvarlanabilir.
    // Son darbede en çok 1 nanosaniyelik farkı yok say.
    this.digT=(1-progress)*hard<=1e-9 ? 1 : progress;
    const phase=this.digT*beats;
    const fraction=phase-Math.floor(phase);
    // İlk salınım dinlenme konumundan başlar. Kare darbe sınırını
    // atlasa da ses ve parçacıklarla aynı karede kazma hedefe ulaşır.
    const impact=Math.floor(phase)>prev;
    if (this.reduced) this.stroke=0;
    else if (impact) this.stroke=1;
    else if (fraction<.6) {
      const start=prev===0 ? 0 : 1;
      this.stroke=start-(start+1)*.5*(1-Math.cos(Math.PI*fraction/.6));
    } else this.stroke=-Math.cos(Math.PI*(fraction-.6)/.4);
    this.el.x.style.setProperty('--dig',this.digT===1?'0deg':Math.round(this.digT*360)+'deg');
    if (this.digT<1 && impact) {
      this.snd.play('hit',digMaterial(h.b),.8);
      this.burst(h.x,h.y,h.z,h.b,3,h.n);
      if (!this.reduced && mat(h.b)==='stone') this.pulse(6);
    }
    if (this.digT >= 1 && dt>0) {
      this.digT = 0;
      this.digI = -1;
      const old = h.b;
      const wet = h.y <= SEA && [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]].some(([a, b, c]) => this.blk(h.x + a, h.y + b, h.z + c) === 10);
      this.predictBlock(i, wet ? 10 : 0, h.through);
      if (h.y+1<H && isPlant(this.blk(h.x,h.y+1,h.z))) {
        const above=I(h.x,h.y+1,h.z);
        this.predictBlock(above,0,h.through);
      }
      this.burst(h.x, h.y, h.z, old, 12);
      this.snd.play('break', digMaterial(old), 1);
      if (!PTS[old]) this.pulse(10);
      try { this.ctx.send('dig', { i, expected:old, seed:this.seed, through:h.through }); } catch { /* yok */ }
      if (!this.dugOnce) { this.dugOnce = true; if (!PTS[old]) this.hint('Taş ve toprak puan vermez. Maden damarını bul!', 3400); }
      // Açılan yüzü hemen göster, bu darbenin süresini ona aktarma.
      this.refreshTarget();
      return h;
    }
  }
  placement(h, action) {
    if (!this.playing()) return null;
    const deny=message=>{
      // Önizleme sessiz kalır. Yalnızca düğme bırakılınca nedenini göster.
      if (action) {
        this.snd.play('deny');
        this.hint(message || 'Boş bir yüzeye nişan al.',1600);
      }
      return null;
    };
    if (!h) return deny(action==='tnt' ? 'Dinamiti koymak için bir bloğa bak' : '');
    const [dx,dy,dz]=isPlant(h.b)?[0,0,0]:h.n;
    const tx=h.x+dx, ty=h.y+dy, tz=h.z+dz;
    if (tx<0 || tz<0 || tx>=W || tz>=D || ty<1 || ty>=H-1 || !this.reachOk(tx,ty,tz)) return deny();
    const cur=this.blk(tx,ty,tz);
    if (cur===10 && action==='tnt') return deny('Dinamiti suyun dışına koy.');
    if (cur!==0 && cur!==10 && !isPlant(cur)) return deny();
    const inside=(x,y,z,height)=>Math.abs(x-(tx+.5))<.8 && Math.abs(z-(tz+.5))<.8 && y<ty+.98 && y+height>ty;
    const p=this.me;
    if (inside(p.x,p.y,p.z,PH) || inside(roundPosition(p.x),roundPosition(p.y),roundPosition(p.z),1.75))
      return deny('Çok yakınsın. Bir adım geri çekil.');
    // Sunucu ayrılan oyuncunun yerini de korur. Çizimdeki ara konum gecikebilir.
    for (let i=0;i<this.R.length;i++) {
      const r=this.R[i];
      if (i===this.view.me || !r) continue;
      if (inside(r.tx,r.ty,r.tz,1.75))
        return deny(r.on ? 'Burada bir oyuncu var.' : 'Oyuncunun dönüş yeri. Yanına koy.');
    }
    return {tx,ty,tz,cur};
  }
  tryPut() {
    if (!this.playing() || performance.now()-(this.putAt||0)<170) return;
    const t=this.slotT(this.sel), p=this.me;
    if (!this.inv[t]) { this.snd.play('deny'); this.hint('Önce bu bloktan topla.',1500); return; }
    const place=this.placement(this.hit,'put');
    if (!place) return;
    const {tx,ty,tz}=place;
    this.putAt = performance.now();
    this.sendPosition();
    const i = I(tx, ty, tz);
    this.predictBlock(i, t);
    this.inv = Object.assign({}, this.inv, { [t]: this.inv[t] - 1 });
    this.renderBar();
    p.placeT = performance.now();
    this.snd.play('place', mat(t), 1);
    this.pulse(8);
    try { this.ctx.send('put', { i, b:t, seed:this.seed }); } catch { /* yok */ }
  }
  // sunucu onaylamadıysa tahmini geri al
  stepPending(reconnected=false) {
    // Sonraki sayfa arka kazıyı onaylayabilir veya geçidi yeniden açabilir.
    if (!this.pend.size || this.offline || this.syncing()) return;
    const now = performance.now();
    let target;
    for (const [i,pd] of this.pend) {
      // Rakibin koyduğu blok da zaman aşımıyla geri gelen blok gibi geçidi
      // kapatır. Oyuncunun henüz onaylanmamış yerleştirmesine güvenme.
      const blocked=pd.through?.some(j=>!this.pend.has(j) && this.wb[j] && this.wb[j]!==10);
      if (!reconnected && !blocked && now-pd.t<=3500) continue;
      this.pend.delete(i);
      this.reconcileBlock(i,pd.old);
      // Birlikte geri gelen madenlerden öndekinin pusula önceliğini koru.
      if (pd.target && (!blocked || !target)) target=pd.target;
    }
    if (target) this.signalTarget=target;
  }

  /* ---------- parçacıklar ---------- */
  burst(x, y, z, t, n, nrm) {
    if (!this.X) return;
    const material=mat(t);
    const soft=material==='sand' || material==='dirt' || material==='snow' || material==='leaf';
    if (soft) n=Math.ceil(n*2/3);
    n=Math.min(this.level*45-this.parts.length,this.reduced ? Math.ceil(n/3) : n);
    for (let k = 0; k < n; k++) {
      const o = nrm ? [x + 0.5 + nrm[0] * 0.52 + (nrm[0] ? 0 : Math.random() - 0.5), y + 0.5 + nrm[1] * 0.52 + (nrm[1] ? 0 : Math.random() - 0.5), z + 0.5 + nrm[2] * 0.52 + (nrm[2] ? 0 : Math.random() - 0.5)] : [x + 0.2 + Math.random() * 0.6, y + 0.2 + Math.random() * 0.6, z + 0.2 + Math.random() * 0.6];
      this.parts.push({ x: o[0], y: o[1], z: o[2], vx: (Math.random() - 0.5) * 3 + (nrm?.[0]||0)*1.7, vy: 1.5 + Math.random() * 3 + (nrm?.[1]||0)*1.7, vz: (Math.random() - 0.5) * 3 + (nrm?.[2]||0)*1.7, t: isPlant(t) ? 6 : t, life: (soft ? .28 : .6) + Math.random() * (soft ? .2 : .5), s: (soft ? .045 : .09) + Math.random() * (soft ? .04 : .07), r: Math.random() * TAU });
    }
  }
  // Karlı Dağ'da kar yağar, Volkan Adası'nda magmadan közler yükselir (kameranın çevresinde)
  ambient(dt) {
    const m = this.map | 0, c = this.cam, A = this.amb || (this.amb = []);
    if (!this.X || !this.wb || this.reduced || (m !== 2 && m !== 3)) {
      A.length=0; this.ambT=0; return;
    }
    if (m === 2) {
      // Kamera üzerindeki güncel blokları kontrol et. Kazılan çatılar karı kesmesin.
      const x=Math.floor(c.ex), z=Math.floor(c.ez);
      for(let y=Math.floor(c.ey);y<H;y++){
        const block=this.blk(x,y,z);
        if(block===10 || isSolid(block)){ A.length=0; this.ambT=0; return; }
      }
      this.ambT = (this.ambT || 0) + dt * 34;
      while (this.ambT > 1) {
        this.ambT -= 1;
        if (A.length >= this.level*35) continue;
        A.push({ x: c.ex + (Math.random() - 0.5) * 30, y: c.ey + 5 + Math.random() * 7, z: c.ez + (Math.random() - 0.5) * 30, vx: 0.45, vy: -1.5 - Math.random() * 0.8, life: 12, s: 0.03 + Math.random() * 0.025, t: 34, ph: Math.random() * 6 });
      }
    } else if (this.magTop && this.magTop.length) {
      this.ambT = (this.ambT || 0) + dt * 14;
      for (let k = 0; this.ambT > 1 && k < 30; k++) {
        const i = this.magTop[Math.floor(Math.random() * this.magTop.length)];
        const x = i % W, z = Math.floor(i / W) % D, y = Math.floor(i / (W * D));
        if ((x - c.ex) * (x - c.ex) + (z - c.ez) * (z - c.ez) > 900 || A.length >= 60) continue;
        this.ambT -= 1;
        A.push({ x: x + Math.random(), y: y + 1.05, z: z + Math.random(), vx: (Math.random() - 0.5) * 0.5, vy: 1.1 + Math.random() * 1.4, life: 1.6 + Math.random() * 1.4, s: 0.03 + Math.random() * 0.035, t: 38, ph: Math.random() * 6 });
      }
      if (this.ambT > 3) this.ambT = 3;
    }
    for (const q of A) {
      q.x += (q.vx + Math.sin(this.time * 1.3 + q.ph) * 0.35) * dt;
      q.y += q.vy * dt;
      q.z += Math.cos(this.time * 1.1 + q.ph) * 0.3 * dt;
      q.life -= dt;
      const block=this.blk(Math.floor(q.x),Math.floor(q.y),Math.floor(q.z));
      if (block===10 || isSolid(block)) q.life=0;
    }
    this.amb = A.filter((q) => q.life > 0 && q.y > -2);
  }
  stepParts(dt) {
    for (const q of this.parts) {
      q.vy -= 18 * dt;
      q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
      if (q.vy < 0 && isSolid(this.blk(Math.floor(q.x), Math.floor(q.y - q.s), Math.floor(q.z)))) { q.y = Math.floor(q.y - q.s) + 1 + q.s; q.vy *= -0.25; q.vx *= 0.6; q.vz *= 0.6; }
      q.life -= dt;
    }
    this.parts = this.parts.filter((q) => q.life > 0);
  }

  /* ---------- oyuncular ---------- */
  stepRemote(dt) {
    const v = this.view;
    this.R.forEach((r, i) => {
      if (!r) return;
      if (v && i === v.me && this.me) {
        const p=this.me;
        r.x=p.drawX??p.x; r.y=p.drawY??p.y; r.z=p.drawZ??p.z;
        r.r=p.face??this.cam.yaw; r.f=p.f; r.ph=p.ph; r.walk=p.walk;
        r.air=!p.ground && !p.water;
        return;
      }
      const jump = Math.hypot(r.tx - r.x, r.tz - r.z) > 6;
      const k = jump ? 1 : 1 - Math.exp(-dt * 9);
      const ox = r.x, oz = r.z;
      r.x += (r.tx - r.x) * k; r.y += (r.ty - r.y) * k; r.z += (r.tz - r.z) * k;
      let dr = r.tr - r.r; dr = Math.atan2(Math.sin(dr), Math.cos(dr));
      r.r += dr * Math.min(1, dt * 10);
      const sp = Math.hypot(r.x - ox, r.z - oz) / Math.max(dt, 0.001);
      r.ph += Math.min(sp, 6) * dt * 2.6;
      r.walk = (r.f & 1) || sp > 0.6;
    });
  }
  drawChar(X, r, i, isMe, casting=false, blade=null) {
    const submit = casting ? shadowCast : drawMesh;
    if (!r || !r.on) return;
    if (!blade && !isMe && Math.hypot(r.x - this.cam.ex, r.y + 1.2 - this.cam.ey, r.z - this.cam.ez) < 1.1) return;
    const ch = this.char(r.c);
    const mt = this.mats, base = mt.a, tmp = mt.b, out = mt.c;
    const bob = r.walk ? Math.abs(Math.sin(r.ph * 2)) * 0.05 : 0;
    const swim = r.f & 8 ? Math.sin(this.time * 3 + i) * 0.06 - 0.25 : 0;
    M.set(base, r.x, r.y + bob + swim, r.z, r.r, r.walk && !r.air ? 0.07 : 0);
    submit(X, ch.body, base);
    // baş: bakış yönüne hafif eğilir (yalnızca ben)
    const pitch = !blade && isMe ? clamp(-this.cam.pitch * 0.5, -0.4, 0.4) : 0;
    M.set(tmp, 0, 1.38, 0, 0, pitch);
    M.mul(out, base, tmp);
    M.set(tmp, 0, -1.38, 0);
    M.mul(out, out, tmp);
    submit(X, ch.head, out);
    const wk = r.walk ? Math.sin(r.ph * 2) : 0;
    const dig = r.f & 2, put = r.f & 4;
    for (const s of [-1, 1]) {
      // bacak
      M.set(tmp, s * 0.13, 0.74, 0, 0, r.air ? 0.35 * s : wk * 0.65 * s);
      M.mul(out, base, tmp);
      submit(X, ch.leg, out);
      // kol: kazarken sağ kol iner kalkar
      let ax = -wk * 0.55 * s, az = s * 0.06;
      if (r.air) { ax = -0.5; az = s * 0.55; }
      if (blade && (r.f & 8) && r.walk && s < 0) {
        ax = -.9 + .82 * wk;
        az = -.42 - .26 * Math.cos(r.ph * 2);
      }
      if (blade && s < 0 && r.guard) { ax=-1.08; az=.14; }
      if (s > 0 && blade) { ax=-.86-r.slash*.82; az+=r.slash*.52; }
      else if (s > 0 && dig) ax = -1.25 + (isMe ? (this.stroke||0) : Math.sin(this.time * 15 + i)) * 0.7;
      else if (s > 0 && put) ax = -1.1;
      M.set(tmp, s * 0.37, 1.32, 0, 0, ax, az);
      M.mul(out, base, tmp);
      submit(X, ch.arm, out);
      if (s > 0 && (blade || (dig && this.pick))) {
        M.set(tmp, 0, -0.56, 0.04, 0, blade?1.32+1.64*r.slash:-1.5, blade?-.52:0);
        M.mul(mt.e, out, tmp);
        submit(X, blade || this.pick, mt.e);
      }
    }
    return base;
  }

  /* ---------- çizim ---------- */
  adapt(raw) {
    if (!this.prepared || raw>1 || (!this.front && this.view.phase!=='play')) return;
    const sample=Math.min(raw,.1);
    if (this.cpu) {
      // Menüdeki 80 ms beklemeyi ölçme. Geçici takılmalarda tuvali yeniden ayırma.
      this.cpuAvg=lerp(this.cpuAvg || sample,sample,.12);
      this.cpuSlow=this.cpuAvg>.039 ? this.cpuSlow+sample : 0;
      this.cpuFast=this.cpuAvg<.022 ? this.cpuFast+sample : 0;
      if (this.cpuSlow>1 && this.cpuPixels>19000) {
        this.cpuPixels=this.cpuPixels===34000 ? 26000 : 19000;
        this.cpuSlow=0;
      } else if (this.cpuFast>5 && this.cpuPixels<34000) {
        this.cpuPixels=this.cpuPixels===19000 ? 26000 : 34000;
        this.cpuFast=0;
      }
      return;
    }
    if (this.opts.quality) return;
    this.avg=lerp(this.avg || .02,sample,.1);
    // Yüksek ayarda akıcılık düşünce önce gölge ve son işlemleri bırak.
    // Orta ayarda sabit 30 Hz çalışan ekranlarda gereksiz yere düşme.
    const limit=this.level===3 ? .024 : .039;
    this.slow=this.avg>limit ? this.slow+sample : 0;
    this.fast=this.avg<(this.pixelStep ? .021 : .019) ? this.fast+sample : 0;
    if (this.trial>0) {
      this.trial-=sample;
      if (this.trial<=0) this.upgradeWait=6;
    }
    if (this.slow>1.6 && (this.level>1 || this.pixelStep<2)) {
      // Üst seviye hemen yavaşladıysa aynı geçişi sürekli tekrarlama.
      this.upgradeWait=this.trial>0 ? Math.min(60,this.upgradeWait*2) : 6;
      // Dünya Fethi'nde sürekli 80 ms üzerindeki karelerde ara boyutları
      // atla. Her tuval değişiminde girişlerin tekrar gecikmesini önle.
      if (this.front && this.avg>.08) {
        this.level=1;
        this.pixelStep=2;
      } else if (this.level>1) this.level--;
      else this.pixelStep++;
      this.slow=this.trial=0;
    } else if (this.fast>this.upgradeWait && this.level<3) {
      if (this.pixelStep) this.pixelStep--;
      else this.level++;
      this.trial=5;
      this.fast=0;
    }
  }
  resize() {
    const cv = this.el.cv;
    const w = this.vw || 1, h = this.vh || 1;
    // Yalnız otomatik modda en düşük ayrıntı da yetmezse 3B tuvali küçült.
    // Arayüz ve dokunma koordinatları CSS pikselinde kalır.
    const pixels=this.level===1 && this.pixelStep
      ? (this.pixelStep===1 ? 160000 : 96000)
      : [0,310000,640000,1120000,2050000][this.level];
    const dpr=Math.min(window.devicePixelRatio||1,[0,1,1.35,1.75,2.25][this.level], Math.sqrt(pixels/(w*h)));
    const Wp = Math.max(2, Math.round(w * dpr)), Hp = Math.max(2, Math.round(h * dpr));
    if (cv.width !== Wp || cv.height !== Hp) { cv.width = Wp; cv.height = Hp; }
    return [Wp, Hp, w / h];
  }
  draw() {
    const X = this.X;
    if (!X || !this.wb) return;
    const gl = X.gl;
    const [Wp, Hp, asp] = this.resize();
    const c = this.cam, mt = this.mats;
    M.persp(mt.P, this.fov || 1, asp, 0.06, 220);
    const dk = this.dark;
    M.look(mt.V, c.ex, c.ey, c.ez, c.tx, c.ty, c.tz);
    rollView(mt.V,this.roll);
    M.mul(mt.VP, mt.P, mt.V);
    const E = ENV[this.map | 0] || ENV[0];
    const F = { VP: mt.VP, V: mt.V, fov: this.fov || 1, asp, shift: 0, cx: c.ex, cy: c.ey, cz: c.ez, sun: SUN, fog: E.fog, top: E.top, hor: E.hor, sunVis: SUN, lx: 0, ly: -200, lz: 0, lampC: [0, 0, 0] };
    const cx=Math.floor(c.ex), cy=Math.floor(c.ey), cz=Math.floor(c.ez);
    const inWater=this.blk(cx,cy,cz)===10;
    let under=inWater ? 1 : 0;
    if (inWater && c.ey-cy>.77) {
      // Su yüzeyi 0,88 yüksekliğinde, dalga payıyla 0,777–0,903 arasında.
      // Dalga hareketi tüm ekranın rengini titreştirmesin.
      const above=this.blk(cx,cy+1,cz);
      if (above!==10 && !hides(above)) {
        const t=clamp((.91-(c.ey-cy))/.14,0,1);
        under=t*t*(3-2*t);
      }
    }
    const menu=this.view.phase==='ready';
    const range=menu ? 94 : this.opts.range;
    // Dünyanın ışık haritası menüde ve hareket durduğunda yeniden kullanılır.
    X.shdOff=this.level<3;
    if (!X.shdOff && (this.shadowDirty || !X.shd?.on || (!menu && this.time-this.shadowTime>.08))) {
      if (shadowBegin(X,SUN,32,16,32,47,64)) {
        for (const ch of this.chunks) if (ch) shadowCast(X,ch.op);
        if (!menu) this.R.forEach((r,i)=>this.drawChar(X,r,i,i===this.view.me,true));
        shadowEnd(X,Wp,Hp);
      }
      this.shadowDirty=false;
      this.shadowTime=this.time;
    }
    gl.viewport(0, 0, Wp, Hp);
    const FOGD = [E.fog[0] * (1 - dk) + 0.03 * dk, E.fog[1] * (1 - dk) + 0.03 * dk, E.fog[2] * (1 - dk) + 0.05 * dk];
    gl.clearColor(FOGD[0], FOGD[1], FOGD[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    drawSky(X, F, E.day);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    // bulutlar + karakterler (ışıklı)
    useProg(X, X.lit, F, E.day);
    const drift=cloudOffset(this.time,this.reduced);
    M.set(mt.a,drift,0,0);
    drawMesh(X, this.clouds, mt.a, E.cloudT, 1, 1);
    const v = this.view;
    // Yakın kamerada kendi gövdemiz yerine eldeki aleti çiz. Gölge ve
    // diğer oyuncular bu geçişten etkilenmez.
    const closeView = c.fp || c.back < 1.75;
    if (!menu) this.R.forEach((r, i) => {
      const isMe = i === v.me;
      if (!isMe || !closeView) this.drawChar(X, r, i, isMe);
    });
    // bloklar
    const P = X.vox, u = P.u;
    gl.useProgram(P.p);
    X.cur = P;
    X.lastBuf = null;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.uniform1i(u.uTex, 0);
    gl.uniform1i(u.uShd,1);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D,X.shd?.tex || this.tex);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniformMatrix4fv(u.uLVP,false,X.shd?.VP || IDM);
    shadowSet(X,true);
    gl.uniform3fv(u.uSun,SUN);
    gl.uniform3fv(u.uAim,norm3([c.tx-c.ex,c.ty-c.ey,c.tz-c.ez]));
    gl.uniform3fv(u.uSky,E.top);
    gl.uniform3fv(u.uShallow,E.shallow);
    gl.uniform3fv(u.uDeep,E.deep);
    gl.uniform1f(u.uDetail,this.level>=3?1:0);
    gl.uniform1f(u.uWater,0);
    gl.uniformMatrix4fv(u.uVP, false, mt.VP);
    gl.uniform3f(u.uCam, c.ex, c.ey, c.ez);
    gl.uniform1f(u.uTime, this.time);
    gl.uniform3f(u.uFog,lerp(FOGD[0],.12,under),lerp(FOGD[1],.3,under),lerp(FOGD[2],.55,under));
    gl.uniform2f(u.uFogR,lerp(lerp(range*.52,4,dk),1,under),lerp(lerp(range,20,dk),14,under));
    { const lp = this.me || { x: c.ex, y: c.ey - 1.4, z: c.ez }; gl.uniform4f(u.uLamp, lp.x, lp.y + 1.5, lp.z, 0.35 + 0.48 * dk); }
    const lr=lerp(E.light[0],.7,under), lg=lerp(E.light[1],.85,under), lb=lerp(E.light[2],1.05,under);
    gl.uniform3f(u.uLight,lr,lg,lb);
    gl.uniform3f(u.uTint, 1, 1, 1);
    gl.uniform1f(u.uAlpha, 1);
    gl.uniform1f(u.uCut, 0.5);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    gl.frontFace(gl.CCW);
    const visible=this.visible||(this.visible=[]);
    visible.length=0;
    const far=(range+CH)**2;
    const dx=c.tx-c.ex, dz=c.tz-c.ez, len=Math.hypot(dx,dz);
    for (const ch of this.chunks) {
      if (!ch) continue;
      const x=ch.x-c.ex, z=ch.z-c.ez;
      if (!menu && (x*x+z*z>far || (len>.92 && (x*dx+z*dz)<-CH-14))) continue;
      if (!menu && len<.8 && offscreenChunk(mt.VP,ch.x,ch.z)) continue;
      visible.push(ch);
      voxDraw(X,ch.op);
    }
    // Süre dolduğunda komşu bölge bekleyebilir. Nişandaki tek bloğu
    // normal dokusu ve köşe gölgeleriyle çizerek geçici boşluğu kapat.
    const target = this.hit;
    if (this.dirty.size && target && isCube(target.b) && this.dirty.has(hitChunk(target))) {
      const {x, y, z} = target;
      const block = voxBuf(X, meshRegion(this.wb, this.map, x, z, 1, y, y + 1).op);
      voxDraw(X, block);
      voxFree(X, block);
    }
    gl.disable(gl.CULL_FACE);
    voxDraw(X, this.floor);
    for (const ch of visible) voxDraw(X, ch.pl);
    // parçacıklar
    for (const q of this.parts) {
      if (q.glow) continue;
      M.set(mt.a, q.x, q.y, q.z, q.r, q.r * 0.7, 0, q.s * 2);
      voxDraw(X, this.cube(q.t), mt.a);
    }
    for (const q of this.amb || []) {
      if (q.t !== 34) continue;
      M.set(mt.a, q.x, q.y, q.z, q.ph, q.ph * 0.7, 0, q.s * 2);
      voxDraw(X, this.cube(34), mt.a);
    }
    // parlak kıvılcımlar, yanan fitil ve patlama (ışıktan bağımsız, kendi rengiyle)
    gl.uniform3f(u.uLight, 3, 3, 3);
    for (const q of this.amb || []) {
      if (q.t !== 38) continue;
      M.set(mt.a, q.x, q.y, q.z, q.ph, q.ph * 0.7, 0, q.s * 2 * Math.min(1, q.life * 1.5));
      voxDraw(X, this.cube(38), mt.a);
    }
    for (const q of this.parts) {
      if (!q.glow) continue;
      M.set(mt.a, q.x, q.y, q.z, q.r, q.r * 0.7, 0, q.s * 2 * Math.min(1, q.life * 2.5));
      voxDraw(X, this.cube(q.t), mt.a);
    }
    for (const f of this.fuses) {
      const k = (this.time - f.t) / 1.7, on = fuseBright(k);
      if (on) { gl.uniform3f(u.uTint, 2.2, 2.2, 2.2); M.set(mt.a, f.x + 0.5, f.y + 0.5, f.z + 0.5, 0, 0, 0, 1.03 + k * 0.12); voxDraw(X, this.cube(33), mt.a); gl.uniform3f(u.uTint, 1, 1, 1); }
    }
    this.fuses = this.fuses.filter((f) => this.time - f.t < 2.6);
    if (this.booms.length) {
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); gl.depthMask(false); gl.uniform1f(u.uCut, 0);
      for (const b of this.booms) {
        const k = (this.time - b.t) / 0.45;
        gl.uniform1f(u.uAlpha, Math.max(0, 1 - k) * 0.85);
        gl.uniform3f(u.uTint, 1, 0.75 - k * 0.4, 0.3 - k * 0.25);
        M.set(mt.a, b.x, b.y, b.z, k * 2, k * 3, 0, 1 + k * 6.5);
        voxDraw(X, this.cube(42), mt.a);
      }
      gl.uniform3f(u.uTint, 1, 1, 1); gl.uniform1f(u.uAlpha, 1); gl.uniform1f(u.uCut, 0.5); gl.depthMask(true); gl.disable(gl.BLEND);
      this.booms = this.booms.filter((b) => this.time - b.t < 0.45);
    }
    gl.uniform3f(u.uLight,lr,lg,lb);
    // eldeki blok (üçüncü kişide sağ elde; birinci kişide ekranın sağ altında)
    const me = this.me, hold = this.slotT(this.sel);
    const holdOk = me && v && !menu && (this.inv || {})[hold] > 0 && !(me.f & 2);
    if (holdOk && !closeView) {
      const sw = performance.now() - me.placeT < 300 ? -1.1 : -Math.sin(me.ph * 2) * 0.55 * (me.walk ? 1 : 0);
      M.set(mt.a, me.x, me.y, me.z, this.cam.yaw);
      M.set(mt.b, 0.37, 1.32, 0, 0, sw, 0.06);
      M.mul(mt.c, mt.a, mt.b);
      M.set(mt.b, 0, -0.66, 0.1, 0.5, 0, 0, 0.24);
      M.mul(mt.e, mt.c, mt.b);
      voxDraw(X, this.cube(hold), mt.e);
    }
    // seçili blok: çerçeve + çatlak
    const h = this.hit;
    if (h && v && v.phase === 'play') {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1f(u.uCut, 0.01);
      gl.uniform1f(u.uAlpha, 0.55);
      M.set(mt.a, h.x + 0.5, h.y + 0.5, h.z + 0.5, 0, 0, 0, 1.004);
      voxDraw(X, this.outline, mt.a);
      if (this.digT > 0.02 && I(h.x, h.y, h.z) === this.digI) {
        gl.uniform1f(u.uAlpha, 1);
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(-1, -1);
        M.set(mt.a, h.x + 0.5, h.y + 0.5, h.z + 0.5, 0, 0, 0, 1.002);
        voxDraw(X, this.crack[crackStage(h.b,this.digT)], mt.a);
        gl.disable(gl.POLYGON_OFFSET_FILL);
      }
      gl.disable(gl.BLEND);
    }
    if (this.preview && this.inv[hold]) {
      const {tx,ty,tz}=this.preview;
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.uniform1f(u.uAlpha,.46);
      M.set(mt.a,tx+.5,ty+.5,tz+.5,0,0,0,.98);
      voxDraw(X,this.cube(hold),mt.a);
      gl.depthMask(true);
    }
    // su (saydam, en son)
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.uniform1f(u.uCut, 0);
    gl.uniform1f(u.uAlpha,lerp(.81,.53,under));
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D,this.cloudTex);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(u.uCloudMask,2);
    gl.uniform4f(u.uCloud,E.cloud[0],E.cloud[1],E.cloud[2],drift);
    // 0 kara, 1 normal su. N yüzeyin geçirgenlikleri çarpılarak hedef payını versin.
    // Işın su hücresinin üst boşluğunda başlarsa aşağı bakarken ilk yüzeyi de görür.
    const firstFace=inWater && c.ty<c.ey ? 1-under : 0;
    const transmission=h?.throughWater ? AIM_TRANSMISSION ** (1/Math.max(1,h.waterFaces+firstFace)) : 1;
    gl.uniform1f(u.uWater,transmission);
    voxDraw(X, this.sea);
    for (const ch of visible) voxDraw(X, ch.wa);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.uniform1f(u.uWater,0);
    // birinci kişide el + blok (ayrı yakın izdüşüm)
    if (closeView && me && v && !menu) {
      shadowSet(X,false);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      M.persp(mt.P, 1.0, asp, 0.02, 10);
      gl.uniformMatrix4fv(u.uVP, false, mt.P);
      gl.uniform3f(u.uCam, 0, 0, 0);
      gl.uniform1f(u.uAlpha, 1);
      gl.uniform1f(u.uCut, 0.5);
      gl.uniform2f(u.uFogR, 50, 60);
      gl.uniform4f(u.uLamp, 0, 0, 0, 0);
      const dig = me.f & 2;
      const sw = dig ? (this.stroke||0) : 0;
      const bob = !this.reduced && me.walk ? Math.sin(me.ph * 2) * 0.02 : 0;
      if (dig && this.pick) {
        useProg(X, X.lit, Object.assign({}, F, { VP: mt.P, cx: 0, cy: 0, cz: 0 }), DAY);
        M.set(mt.a, Math.min(.38,.28*asp)-sw*.045, -.42+bob-sw*.055, -.78-sw*.07, -.3, -.56-sw*.48, .2+sw*.12);
        drawMesh(X, this.pick, mt.a);
      } else if (holdOk) {
        M.set(mt.a, Math.min(.44,.28*asp), -0.445 + bob - (performance.now() - me.placeT < 200 ? 0.08 : 0), -0.8, 0.6, 0.2, 0, 0.3);
        voxDraw(X, this.cube(hold), mt.a);
      }
    }
    if (this.level>=3) {
      postFX(X,Wp,Hp,{bloom:this.level===4?.52:.37, th:.78,white:.42,sat:1.09,con:.14,vig:.36,
        tint:[lerp(1.02,.54,under),lerp(1,.92,under),lerp(.98,1.13,under)], tilt:menu && this.level===4 ? [.52,.24,.42] : null});
    }
  }
  placeTags() {
    const v = this.view;
    if (!v || !this.R || v.phase!=='play') return;
    const Wv = this.vw || 1, Hv = this.vh || 1, m = this.mats.VP;
    if (!this.tagEls) this.tagEls = [];
    this.R.forEach((r, i) => {
      let el = this.tagEls[i];
      if (!el) { el = document.createElement('div'); el.className = 'ba-tag'; this.el.tags.appendChild(el); this.tagEls[i] = el; }
      const k = `${r.n}|${r.c}`;
      if (el.dataset.k !== k) { el.dataset.k = k; el.innerHTML = `<i style="background:${pcol(r.c)}"><\/i>${esc(r.n)}`; }
      const isMe = i === v.me;
      const y = r.y + 2.15;
      const cx = m[0] * r.x + m[4] * y + m[8] * r.z + m[12], cy = m[1] * r.x + m[5] * y + m[9] * r.z + m[13], cw = m[3] * r.x + m[7] * y + m[11] * r.z + m[15];
      if ((isMe && (this.cam.fp || this.me)) || cw < 0.3 || cw > 34 || !r.on) { el.style.display = 'none'; return; }
      el.style.display = '';
      el.style.opacity = String(clamp(1.4 - cw / 26, 0.35, 1));
      el.style.transform = `translate(${((cx / cw) * 0.5 + 0.5) * Wv}px, ${(1 - ((cy / cw) * 0.5 + 0.5)) * Hv}px) translate(-50%, -100%)`;
    });
    for (let i = this.R.length; i < this.tagEls.length; i++) this.tagEls[i].style.display = 'none';
  }

  /* ---------- arayüz ---------- */
  requestMenu(action,params) {
    this.autoStart=null;
    this.menuRequest={action,params,retryAt:this.ctx.serverNow()+1500};
    this.sendMenuChoice();
    this.panel();
  }
  requestStart(action) {
    const {seed,durVersion,startVersion}=this.view;
    this.requestMenu(action,{seed,durVersion,startVersion});
  }
  sendMenuChoice() {
    const send=this.ctx.sendQuiet || this.ctx.send;
    send.call(this.ctx,this.menuRequest.action,this.menuRequest.params);
  }
  checkMenuChoice(v,now) {
    const request=this.menuRequest;
    if (request && !request.failed && now>=request.retryAt) {
      if (!request.retried) {
        request.retried=true;
        request.retryAt=now+1500;
        this.sendMenuChoice();
      } else {
        request.failed=true;
        this.panel();
      }
    }
    // Sadece bu sekmenin onaylanmış Oyna isteğini tamamla. İptal'e
    // dokunulduğunda yanıt gelmeden de otomatik başlatma durur.
    if (!request && v.requested && v.loaded && !v.waiting.length &&
        this.autoStart!=null && this.autoStart===v.startVersion && !this.offline && !this.page) {
      this.requestStart('go');
    }
    // Misafir harita değişikliğini kaçırdıysa yeni tohumu öğrenemez.
    // Oda sahibi hazırken bekleyenler için görünümü bir kez tazele.
    if (!v.loaded || !v.waiting.length) this.waitingSyncAt=null;
    else {
      this.waitingSyncAt ??= now+1500;
      if (now>=this.waitingSyncAt) {
        this.waitingSyncAt=Infinity;
        this.signal('sync');
      }
    }
  }
  updateStatus(now) {
    const el = this.settingsStatus || this.net;
    const status = this.offline ? 'Bağlantı bekleniyor…'
      : this.waitingResult && (this.settingsStatus || now - this.view.endsAt >= 500) ? 'Sonuçlar bekleniyor…'
      : this.syncing() ? 'Ada güncelleniyor…'
      : this.settingsStatus ? 'Tur devam ediyor.' : '';
    if (el.textContent !== status) el.textContent = status;
  }
  ui() {
    this.scoreDirty = false;
    this.uiT = 0;
    const v = this.view;
    if (!v) return;
    const now = this.ctx.serverNow();
    if (v.phase==='ready' && this.ctx.isHost) this.checkMenuChoice(v,now);
    if (v.phase==='final' && this.restartSyncAt && now>=this.restartSyncAt) {
      this.restartSyncAt = null;
      this.signal('sync');
    }
    if (v.phase==='play' && performance.now()-this.lastPacket>5500 && !this.offline) this.onOffline();
    // Saat tahmini başlangıcın birkaç ms gerisindeyse sayaç fazladan bir saniye göstermesin.
    const clock = Math.max(now, v.startAt ?? now);
    const s = v.phase === 'play' ? Math.max(0, Math.ceil((v.endsAt - clock) / 1000)) : null;
    // Sonuç paketi gecikse de basılı kontrolleri sayaç sıfıra indiğinde bir kez bırak.
    if (s === 0 && !this.waitingResult) this.onBlur();
    this.waitingResult = s === 0;
    this.updateStatus(now);
    // Kazı bildirimi önce de sonra da gelse süre uyarısı sayaçta dört saniye görünür.
    this.el.tm.classList.toggle('ba-last30', s > 26 && s <= 30);
    if (s !== null) {
      // Ağ dönse bile ilk yeni paket gelene kadar this.offline açık kalır.
      // Sonuç ve ilk yanıt kaybolursa bir kez daha iste.
      if (s === 0 && navigator.onLine !== false) {
        const sync = this.resultSync ??= {sent:0,at:now+1500};
        if (sync.sent < 2 && now >= sync.at) {
          sync.sent++;
          sync.at=now+1500;
          this.signal('sync');
        }
      }
      const t = `⏱ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      if (this.el.tm.textContent !== t) this.el.tm.textContent = t;
      this.el.tm.classList.toggle('warn', s <= 20);
      if (s <= 10 && s > 0 && s !== this.lastS) { this.lastS = s; this.snd.play('tick'); }
      if (s === 30 && !this.warned) {
        this.warned = true;
        if (!this.el.hint.textContent) this.hint('Son 30 saniye! Son madenleri topla ⛏️', 4000);
      }
    } else if (v.phase === 'ready') { if (this.el.tm.textContent !== '⛏️') this.el.tm.textContent = '⛏️'; this.warned = false; }
    { const g = v.got || [], s = v.phase === 'play' ? g.map((n, k) => (n ? ORE_LBL[GOT_TYPES[k]][0] + n : '')).filter(Boolean).join('  ') : ''; if (this.el.got.textContent !== s) this.el.got.textContent = s; }
    { const n = v.tnt || 0, u = this.el.tntB.querySelector('u'); if (u.textContent !== String(n)) { u.textContent = String(n); this.el.tntB.classList.toggle('no', !n); } const tl = v.phase === 'play' ? ['⛏️ Taş kazma', '⚒️ Demir kazma · hızlı', '💎 Elmas kazma · çok hızlı'][v.tool || 0] : ''; if (this.el.tool.textContent !== tl) this.el.tool.textContent = tl; }
    if (v.players) {
      const me = v.players[v.me];
      const sc = me ? String(me.s) : '–';
      if (this.el.posB.textContent !== sc) this.el.posB.textContent = sc;
      const top = v.leaders ? v.leaders.map(i => ({ p: v.players[i], i })) :
        v.players.map((p, i) => ({ p, i })).sort((a, b) => b.p.s - a.p.s).slice(0, 4);
      const behind=me && top.length>1 ? top[0].p.s-me.s : 0;
      const key = v.phase + '|'+behind+'|'+top.map((o) => o.p.id + o.p.s).join(',') + v.me;
      if (key !== this.lbKey) {
        this.lbKey = key;
        this.el.lb.innerHTML = v.phase === 'play' ? (behind>0 ? '<div class="gap">Fark · '+behind+'</div>' : '') + top.map((o) => `<div class="${o.i === v.me ? 'me' : ''}"><i style="background:${pcol(o.p.c)}"><\/i><span>${esc(o.p.n)}</span><b>${o.p.s}</b><\/div>`).join('') : '';
      }
    }
  }
  mountIsland(canvas) {
    if(!canvas) { this.scene=null; return; }
    if(this.scene?.fort===!!this.fort) {
      this.scene.canvas=canvas;
      this.scene.lastYaw=null;
    } else {
      this.scene={canvas,fort:!!this.fort,model:diorama(this.fort),yaw:.34,start:this.seenFort===!!this.fort?null:performance.now()};
      this.seenFort=!!this.fort;
    }
    const scene=this.scene;
    let drag;
    canvas.onpointerdown=e=>{
      if(drag || e.button!==0)return;
      canvas.setPointerCapture(e.pointerId);
      scene.start=null;
      scene.yaw=scene.lastYaw??scene.yaw;
      drag={x:e.clientX,yaw:scene.yaw,id:e.pointerId};
    };
    canvas.onpointermove=e=>{
      if(e.pointerId===drag?.id)scene.yaw=clamp(drag.yaw+(e.clientX-drag.x)*2/canvas.clientWidth,-.68,.68);
    };
    canvas.onlostpointercapture=()=>{drag=null};
    this.drawIsland(performance.now());
  }

  drawIsland(now) {
    const s=this.scene, cv=s.canvas;
    const w=cv.clientWidth,h=cv.clientHeight;
    if(!w || !h)return;
    const k=Math.min(devicePixelRatio||1,2,1080/Math.max(w,h));
    const width=Math.round(w*k),height=Math.round(h*k);
    const t=this.reduced || s.start===null ? 1 : clamp((now-s.start)/1400,0,1);
    const ease=(1-t)**3,yaw=s.yaw-.82*ease;
    if(cv.width!==width || cv.height!==height) { cv.width=width; cv.height=height; }
    else if(s.lastYaw===yaw)return;
    paintIsland(cv,s.model,yaw,1-.23*ease,s.fort);
    s.lastYaw=yaw;
  }

  stopIntro() {
    const active=this.intro;
    if(!active)return;
    this.intro=null;
    clearTimeout(active.timer);
    active.caption.textContent='';
    active.button.setAttribute('aria-pressed','false');
    if(active.source) {
      active.source.onended=null;
      active.source.stop();
      active.source.disconnect();
      this.snd.mus?.g.gain.setTargetAtTime(this.snd.musVol,this.snd.k.ctx.currentTime,.15);
    }
  }

  async introVoice(button) {
    if(this.intro) { this.stopIntro(); return; }
    const caption=this.el.panel.querySelector('.ba-caption');
    const active=this.intro={button,caption,timer:setTimeout(()=>this.stopIntro(),10000)};
    button.setAttribute('aria-pressed','true');
    caption.textContent=this.fort?'Sancağını kaldır! Topraklarını genişlet.':
      'Blok Adası’na hoş geldin! Pusulayı izle, elmasları bul. Süre dolmadan zirveye çık!';
    const snd=this.snd;
    if(document.hidden || !snd.fx || sfx.isMuted() || !snd.on())return;
    try {
      // Yalnızca dokunulan modun kaydını çöz. Menü değiştiyse geç gelen sesi başlatma.
      const ctx=snd.k.ctx;
      const bytes=Uint8Array.from(atob(this.fort?fortVoice:mineVoice),c=>c.charCodeAt(0));
      const buffer=await ctx.decodeAudioData(bytes.buffer);
      if(this.intro!==active || document.hidden || !snd.fx || sfx.isMuted())return;
      const source=ctx.createBufferSource(),gain=ctx.createGain();
      gain.gain.value=snd.fx*.9;
      source.buffer=buffer;
      source.connect(gain).connect(snd.out(0));
      source.onended=()=>{ if(this.intro===active)this.stopIntro(); };
      // Fetih anlatımını yalnızca tatbikata özgü yedi hamle kuralından önce bitir.
      source.start(0,0,this.fort?3.41:buffer.duration);
      active.source=source;
      snd.mus?.g.gain.setTargetAtTime(snd.musVol*.27,ctx.currentTime,.08);
    } catch { /* Ses çözülemeyen tarayıcılarda altyazı kalır. */ }
  }

  hubAction(button) {
    if(this.view.phase!=='ready')return;
    const action=button.dataset.hub;
    if(action==='voice')return this.introVoice(button);
    if(action==='join') {
      this.stopIntro();
      this.ctx.send('frontJoin',{atlas:1,seed:this.seed,code:this.ctx.room.code,choice:this.swapTeam?1:0,kit:this.kit||0});
      return;
    }
    if(button.dataset.region!=null) {
      const b=this.battle;
      if(!b?.move(Number(button.dataset.region)))return;
      this.snd.play(b.done && b.score(1)>b.score(2)?'gold':'place','ore',.62);
    } else if(action==='team') {
      if(this.brand.slug==='nfc')this.swapTeam=!this.swapTeam;
    } else if(action==='train') {
      this.battle=campaign(trainingPair(this.brand,this.swapTeam));
      this.page='train';
      this.snd.play('portal','stone',.8);
    } else {
      this.fort=action==='fort';
      this.snd.play('portal',this.fort?'stone':'ore',.72);
    }
    this.panel();
  }

  bindMenu() {
    const w=this.el.wrap;
    this.el.panel.addEventListener('click', e=>{
      const b=e.target.closest('button');
      if (!b || b.disabled) return;
      this.snd.play('tick','wood',.48);
      if(b.dataset.hub || b.dataset.region!=null)return this.hubAction(b);
      // Yeni ada mesajı kaybolursa adayı tekrar oluşturmadan menüyü iste.
      if (b.dataset.gameAction==='restart') this.restartSyncAt=this.ctx.serverNow()+1500;
      if (b.dataset.ba) this.requestStart(b.dataset.ba);
      if (b.dataset.map || b.dataset.dur) {
        const {seed,mapOpt,durVersion}=this.view;
        const action=b.dataset.map?'map':'dur';
        const params=action==='map'?{m:Number(b.dataset.map),seed,fromMap:mapOpt}:
          {m:Number(b.dataset.dur),seed,durVersion};
        this.requestMenu(action,params);
      }
      if (b.dataset.quality) {
        this.opts.quality=Number(b.dataset.quality);
        this.settings();
        for (const node of w.querySelectorAll('[data-quality]')) node.setAttribute('aria-pressed',String(node===b));
        return;
      }
      if (b.dataset.page!=null) {
        this.onBlur();
        if(b.dataset.kit!=null)this.kit=Number(b.dataset.kit);
        this.page=b.dataset.page;
        this.panel();
      }
    });
    w.querySelector('.ba-gear').onclick=()=>{this.onBlur();this.page='settings';this.panel();};
    this.el.panel.addEventListener('input', e=>{
      const name=e.target.dataset.opt;
      if (!prefs[name]) return;
      this.opts[name]=Number(e.target.value);
      e.target.parentNode.querySelector('output').textContent=this.opts[name]+prefs[name][4];
      this.settings();
    });
    this.settings();
  }
  settings() {
    this.el.wrap.style.setProperty('--size',this.opts.size/100);
    if (this.qualityMode!==this.opts.quality) {
      this.qualityMode=this.opts.quality;
      this.level=this.opts.quality || (navigator.hardwareConcurrency<=4 ? 2 : 3);
      this.pixelStep=0;
      this.slow=this.fast=this.avg=this.trial=0;
      this.upgradeWait=6;
    }
    this.snd.levels(this.opts);
    try { localStorage.setItem('ba:prefs:1', JSON.stringify(this.opts)); } catch {}
  }
  menuHTML(v) {
    if(this.page==='train')return battleHTML(this.battle);
    const host=this.ctx.isHost, opt=this.opts;
    const [,,desc]=BA_MAPS[v.map];
    const selected=v.mapOpt===-1?'Sırayla':BA_MAPS[v.map][1];
    const next='<span class="arrow">'+icon('next')+'</span>';
    if (this.page) {
      const title={gear:'Ekipman seç',maps:'Harita seç',duration:'Tur süresi',settings:'Ayarlar',help:'Nasıl oynanır?'}[this.page];
      let content='';
      if (this.page==='gear') content=gearHTML(this.kit||0);
      if (this.page==='maps') {
        const image=i=>`<img src="${thumbnail(i)}" alt="">`;
        const rotation=`<span class="ba-cycle" aria-hidden="true">${BA_MAPS.map((_,i)=>image(i)).join('')}${icon('cycle')}</span>`;
        const cards=[0,1,2,3,4,-1].map(i=>`<button data-map="${i}" data-page="" aria-pressed="${i===v.mapOpt}">${i<0?rotation:image(i)}${i<0?'Sırayla':BA_MAPS[i][1]}</button>`);
        content=`<div class="maps">${cards.join('')}</div><p><strong>${BA_MAPS[v.map][1]}</strong> · ${desc}</p>`;
      }
      if (this.page==='duration') content=`<div class="mode">${v.durs.map(n=>`<button data-dur="${n}" data-page="" aria-pressed="${n===v.dur}">${n} dk</button>`).join('')}</div><p>Süre dolduğunda en çok maden puanını toplayan kazanır.</p>`;
      if (this.page==='settings') content=
        (this.cpu?'<p>WebGL kullanılamıyor. Düşük çözünürlüklü uyumluluk modu açık.</p>':`<div class="mode">${presets.map((name,i)=>`<button data-quality="${i}" aria-pressed="${i===opt.quality}">${name}</button>`).join('')}</div>`)+
        Object.entries(prefs).filter(([k])=>k!=='quality' && (k!=='haptics' || typeof navigator.vibrate==='function') && !(this.cpu && k==='range')).map(([k,[label,min,max,,unit]])=>`<label class="setting"><span>${label} <output>${opt[k]}${unit}</output></span><input type="range" aria-label="${label}" data-opt="${k}" min="${min}" max="${max}" value="${opt[k]}"></label>`).join('')+
        '<p>Ses düzeyleri, masanın müzik ve efekt düğmeleri açıkken geçerlidir.</p>';
      if (this.page==='help' && this.fort) content='<p><strong>Savaşa gir</strong> · Solda sürükleyerek yürü, daha uzağa sürükleyerek koş. Sağda sürükleyerek etrafına bak. Ok düğmesiyle zıpla. Klavyede Shift ile koş, J ile zıpla. Savaştan önce ekipmanını seç. Rakibe dönüp silah düğmesine bas. Mavi kalkanı veya F tuşunu basılı tutarak önden gelen darbeleri hafiflet. Denizi yüzerek geçebilirsin.</p><p>Haritaya dokun ve bir hedef seç. Bayrağın çevresini 3 saniye koru. Rakip girince ilerleme durur. Çemberden takımının son oyuncusu da çıkarsa ilerleme silinir. Çekişmede önce takımının, sonra rakiplerin sayısını görürsün. Kırmızı halka kendi kalene saldırı olduğunu gösterir. Savunmak için çembere gir.</p><p>Fethettiğin kale takımının rengine döner. Haritada “Bölgeler kaydedildi” yazdığında, sunucu yeniden başlasa da kayıtlı kaleler takımında kalır. Tanımlı olmayan takımların fetihleri geçicidir. Rütbe ve yarım kalan fetihler kaydedilmez.</p><p>Klavyede WASD ile yürü, yön tuşlarıyla dön, boşlukla saldır. M ile haritayı aç.</p><p><strong>Tatbikat</strong> · Haritadaki turkuaz kale senin. Kendi sınırındaki parlak bölgelere dokunarak ilerle. Rakip bot her hamlenden sonra bir bölge alır.</p><p>◆ işaretli madenler 2, diğer bölgeler 1 puan. Yedi hamlede veya takımlardan biri kuşatıldığında en yüksek puan kazanır. Tatbikat yalnızca bu cihazda oynanır.</p>';
      else if (this.page==='help') content=`
        <p><strong>Hedef</strong> · Süre dolmadan en çok maden puanını topla. Taş, toprak ve ağaç puan vermez.</p>
        <p><strong>Maden pusulası</strong> · Ok yukarı bakana kadar dön ve ilerle. “5 blok · 3 aşağı” gördüğünde ok yönünde beş blok ilerle, ardından üç blok aşağı kaz. “Altında” yazınca doğrudan aşağı bak. Pusula, yakında maden kalmazsa sandıkları gösterir.</p>
        <p><strong>${BA_MAPS[v.map][1]}</strong> · ${MAP_HINT[v.map]}</p>
        <p><strong>Hareket</strong> · Sol alanda sürükle, sonuna kadar iterek koş. Sağda sürükleyerek etrafa bak. Ok ile zıpla, suda yükselmek için basılı tut.</p>
        <p><strong>Kaz ve inşa et</strong> · Artıyı bloğa doğrult, kazmaya basılı tut. Alttan bir blok seç ve küp düğmesine dokun. Önizleme için basılı tut, iptal için parmağını düğmeden dışarı kaydır. Dinamit çevresindeki madenleri toplar.</p>
        <p><strong>Puanlar</strong> · Kömür 1 · Demir 2 · Altın 4 · Sandık 5 · Zümrüt 7 · Elmas 12. Puanlar eşitse önce elmas sayısı, sonra kazılan blok sayısı sıralamayı belirler.</p>
        <p><strong>Kazma</strong> · 3 demir veya 2 elmas topladığında otomatik güçlenir.</p>
        <p>Klavyede WASD, boşluk ve 1–6. Fareyle sürükle, sol tuşla kaz, sağ tuşla blok koy. G ile dinamit, V ile kamera.</p>`;
      const status=this.page==='settings' && v.phase==='play' ? '<span class="ba-round-status" role="status"></span>' : '';
      return `<div class="veil"><section class="sheet" role="dialog" aria-label="${title}"><div class="sheet-head">${title}${status}<button class="icon" data-page="" aria-label="Kapat">${icon('close')}</button></div><div class="ba-scroll">${content}</div></section></div>`;
    }
    const {team,linked}=trainingPair(this.brand,this.swapTeam);
    const loading=!this.prepared || !v.loaded;
    const choice=this.menuRequest, duration=choice?.action==='dur';
    const starting=choice?.action==='go', cancelling=choice?.action==='cancel';
    const waiting=v.requested && v.waiting.length;
    const subject=duration?'Süre':'Harita';
    const status=starting?(choice.failed?'Başlatma doğrulanamadı.':'Tur başlatılıyor…'):
      cancelling?(choice.failed?'İptal doğrulanamadı.':'İptal ediliyor…'):
      choice?.failed?subject+' seçimi doğrulanamadı.':choice?subject+' seçiliyor…':
      waiting?'Yüklenmesi bekleniyor · '+v.waiting.map(esc).join(', '):this.cpu?'Uyumluluk modu · WebGL kapalı':v.mapOpt===-1?'Bu tur · '+BA_MAPS[v.map][1]:'Pusulayı izle, en çok maden puanını topla!';
    return `<div class="landing ${this.fort?'fort':''}">
      ${skyline(this.fort)}
      <div class="nav">
        ${host?`<button class="icon" aria-label="Lobiye dön" data-act="exit-game">${icon('back')}</button>`:''}
        <span class="count">${icon('people')} ${v.players.filter(p=>p.on).length} oyuncu</span>
        <button data-hub="voice" aria-label="Anlatım" aria-pressed="false">${icon('voice')}<span>Anlatım</span></button>
        <button class="icon" data-page="help" aria-label="Nasıl oynanır?">${icon('help')}</button>
        <button class="icon" data-page="settings" aria-label="Ayarlar">${icon('gear')}</button>
      </div>
      <div class="ba-hub">
        <h1 class="ba-logo">BLOK<span>ADASI</span></h1>
        <div class="ba-stage"><canvas aria-label="Adayı döndürmek için sürükle"></canvas></div>
        <div class="ba-picks" role="group" aria-label="Oyun seç">
          <button data-hub="mine" aria-pressed="${!this.fort}">${icon('dig')}Maden Avı${icon('next')}</button>
          <button data-hub="fort" aria-pressed="${!!this.fort}" ${choice||v.requested?'disabled':''}>${icon('flag')}Dünya Fethi${icon('next')}</button>
        </div>
      </div>
      ${this.fort?`<div class="ba-status">${centers.length} bölge · Ortak dünya</div>
      <div class="dock wf-launch">
        <p class="ba-caption" role="status"></p>
        <button class="ba-solo" data-hub="team" ${linked?'disabled':''}>
          ${icon('flag')}<span><small>${linked?'TAKIMIN':'TAKIM DEĞİŞTİR'}</small>${esc(team)}</span>${linked?'':icon('cycle')}
        </button>
        <button class="wf-kit" data-page="gear">${weaponGlyph(this.kit)}<span><small>EKİPMAN</small>${KITS[this.kit||0].name}</span></button>
        <button data-hub="train">Tatbikat</button>
        <button class="gold" data-hub="join" ${loading?'disabled':''}>${icon('play')}Savaşa gir</button>
      </div></div>`:`<div class="ba-status" role="status">${status}</div>
      <div class="dock">
        <p class="ba-caption" role="status"></p>
        <button class="chooser" data-page="maps" ${host&&(!choice||choice.failed&&choice.action==='map')?'':'disabled'}><img alt="" src="${thumbnail(v.map)}"><span><small>HARİTA</small>${selected}</span>${host?next:''}</button>
        <button class="duration" data-page="duration" ${host&&(!choice||choice.failed&&duration)?'':'disabled'}>${icon('time')}<span><small>SÜRE</small>${v.dur} dk</span>${host?next:''}</button>
        ${choice?.failed && (starting||cancelling)?`<button class="gold" data-ba="${choice.action}">Tekrar dene</button>`:
          choice?.failed?`<button class="gold" data-page="${duration?'duration':'maps'}">Tekrar seç</button>`:
          choice?`<button class="gold" disabled>${cancelling?'İptal':'Oyna'}</button>`:
          loading?`<button class="gold" disabled><span>Ada yükleniyor<progress max="100" value="${this.progress||0}"></progress></span></button>`:host?
          `<button class="gold" data-ba="${waiting?'cancel':'go'}">${waiting?'İptal':icon('play')+'Oyna'}</button>`:
          '<button disabled>Oda sahibi bekleniyor</button>'}
      </div></div>`}`;
  }

  panel() {
    const v = this.view;
    if (!v) return;
    const ctx = this.ctx;
    let key = v.phase, html = '';
    if(v.phase==='ready' && v.front) {
      if(v.front.atlas && !v.front.sites)v.front.sites=expandAtlas(v.front.atlas);
      key='front|'+v.front.ticket;
      if(this.panelKey===key){this.front.sync(v.front);return;}
      this.page='';this.fort=true;
      html=frontHTML();
    } else if (v.phase === 'loading' || (v.phase === 'play' && !this.prepared)) {
      key='loading';
      html='<div class="ba-loading">Ada yükleniyor<progress max="100" value="0"></progress></div>';
    } else if (v.phase === 'ready' || (v.phase==='play' && this.page)) {
      if(v.requested && this.fort) { this.fort=false; this.page=''; }
      key=[v.phase,this.page,ctx.isHost,!!this.cpu,!!this.fort,!!this.swapTeam,this.page==='train'?this.battle.turn:0].join('|');
      if (v.phase==='ready' && !this.page) key+='|'+JSON.stringify([v.dur,v.map,v.mapOpt,v.seed,v.loaded,v.requested,v.waiting,v.players.map(p=>p.on),this.prepared,this.menuRequest?.action,this.menuRequest?.failed]);
      if (key===this.panelKey) return;
      html=this.menuHTML(v);
    }
    else if (v.phase === 'final') {
      const rs = v.results || [];
      const sb = rs.map((r) => ({ id: r.id, nickname: r.nickname, score: r.total, c: r.c }));
      key = `final|${rs.map((r) => r.id + r.total).join(',')}|${ctx.isHost}`;
      const top = rs[0];
      const mine=rs.find(r=>r.id===ctx.me);
      const ores=[[8,'dia','💎'],[19,'emer','🟢'],[7,'gold','🪙'],[18,'iron','🟠'],[17,'coal','⚫'],[14,'chest','🎁']];
      const tally=mine && ores.filter(([,k])=>mine[k]).map(([t,k])=>NAME[t]+' '+mine[k]+'×'+PTS[t]).join(' + ');
      const title=rs.length===1 ? 'Tur bitti' :
        !top?.total ? 'Kimse puan alamadı' : esc(top.nickname)+' kazandı!';
      html = `<div class="veil"><section class="card sheet ba-results" role="dialog" aria-label="Tur sonuçları">
        <header>
          <div class="tt">${title}</div>
          ${mine ? `<div class="ba-summary"><span>${rs.length>1 ? mine.place+'. sıra / '+rs.length : 'Toplam'}</span><b>${mine.total} puan</b></div>` : ''}
        </header>
        <div class="ba-scroll" tabindex="0" aria-label="Puan dökümü">
          ${rs.length>1 && top?.total ? podiumHTML(sb, ctx.me) : ''}
          ${mine ? `<div class="mine-score">${tally || 'Puan için pusuladaki madeni bulup kaz.'}</div>` : ''}
          <table class="ba-res" aria-label="Oyuncular ve madenler">
            <thead><tr><th aria-label="Sıra">#</th><th class="n">Oyuncu</th>
              ${ores.map(([t,,ic])=>`<th class="ore" aria-label="${NAME[t]}">${ic}</th>`).join('')}
              <th class="t">Puan</th></tr></thead>
            <tbody>${rs.map(r=>`<tr class="${r.id===ctx.me?'me':''}">
              <td>${r.total ? medal(r.place) : '–'}</td><td class="n"><i style="background:${pcol(r.c)}"></i>${esc(r.nickname)}</td>
              ${ores.map(([t,k,ic])=>`<td class="ore" aria-label="${NAME[t]} ${r[k]}"><small aria-hidden="true">${ic}</small>${r[k]}</td>`).join('')}
              <td class="t">${r.total}</td></tr>`).join('')}</tbody>
          </table>
        </div>
        <footer>${ctx.isHost ? `<button data-act="exit-game">Oyunlara dön</button><button class="gold" data-game-action="restart">${icon('cycle')} Yeni ada</button>` :
          `<p>Yeni adayı ${esc(ctx.hostName)} açacak.</p>`}</footer>
      </section></div>`;
    }
    if (key !== this.panelKey) {
      this.front?.destroy();
      this.front=null;
      this.panelKey = key;
      const p = this.el.panel;
      this.stopIntro();
      if(this.page!=='train')this.battle=null;
      p.innerHTML = html;
      this.mountIsland(p.querySelector('.ba-stage canvas'));
      // Durum değişince ayarları yeniden kurma. Kaydırma ve sürüklenen düğme yerinde kalsın.
      if (this.settingsStatus || this.page === 'settings') {
        this.settingsStatus = p.querySelector('.ba-round-status');
        if (this.settingsStatus) this.net.textContent = '';
        this.updateStatus(ctx.serverNow());
      }
      p.classList.toggle('on', !!html);
      p.classList.toggle('island',!!html);
      this.el.wrap.classList.toggle('menu',!!html);
      if(v.front)this.front=new Front(this,v.front);
    }
  }

  emoAnchor(pid) {
    const v = this.view;
    if (!v || !v.players) return null;
    const i = v.players.findIndex((p) => p.id === pid), r = this.R[i];
    if (!r) return null;
    const m = this.mats.VP, y = r.y + 2.5;
    const cx = m[0] * r.x + m[4] * y + m[8] * r.z + m[12], cy = m[1] * r.x + m[5] * y + m[9] * r.z + m[13], cw = m[3] * r.x + m[7] * y + m[11] * r.z + m[15];
    if (cw <= 0.2) return null;
    return [((cx / cw) * 0.5 + 0.5) * (this.vw || 1), (1 - ((cy / cw) * 0.5 + 0.5)) * (this.vh || 1)];
  }
  emoName(pid) { const v = this.view || {}; const p = (v.players || []).find((x) => x.id === pid); return p ? p.n : ''; }

  sendPosition() {
    const p=this.me, last=this.lastPos, now=performance.now();
    const x=roundPosition(p.x), y=roundPosition(p.y), z=roundPosition(p.z), r=roundPosition(p.face ?? this.cam.yaw), f=p.f|0;
    if (last && last.seed===this.seed && last.x===x && last.y===y && last.z===z &&
        last.r===r && last.f===f && now-this.posAt<=1500) return;
    const pl={seed:this.seed,x,y,z,r,f};
    try {
      if (this.ctx.sendQuiet) this.ctx.sendQuiet('pos',pl);
      else this.ctx.send('pos',pl);
      this.lastPos=pl;
      this.posAt=now;
    } catch { /* sonraki konum güncellemesinde tekrar dene */ }
  }

  loop(now) {
    if (this.dead || document.hidden) return;
    this.raf = requestAnimationFrame(this.frameB);
    if (!this.failure.hidden) return;
    if (this.front && now-this.lastT<(this.cpu?32:15)) return;
    if (this.prepared && !this.front && this.view?.phase!=='play' && now-this.lastT<(this.cpu?80:32)) return;
    let dt = (now - this.lastT) / 1000;
    this.lastT = now;
    if (!(dt > 0)) dt = 0.016;
    const raw = dt;
    dt = Math.min(dt, 0.10);
    this.time += dt;
    try {
      this.vw = this.el.wrap.clientWidth;
      this.vh = this.el.wrap.clientHeight;
      this.uiT += dt;
      // Puan ve sıralama, buluntu bildirimiyle aynı karede görünsün.
      if (this.scoreDirty || this.uiT > 0.12) this.ui();
      if (this.finds?.pending && this.playing()) this.showFinds();
      const muted=sfx.isMuted() || !this.snd.fx;
      if (muted!==this.effectsMuted) {
        this.effectsMuted=muted;
        if (muted) { this.front?.radio.stopVoice(); this.snd.silenceEffects(); if(this.intro?.source)this.stopIntro(); }
        else this.ambientAt=0;
      }
      if (!muted && !document.hidden && this.view && this.time>=(this.ambientAt||0)) {
        this.ambientAt=this.time+.55;
        if(this.front)this.front.radio.ambient();
        else this.snd.landscape(this);
      }
      if (this.flash > 0.003) { this.flash *= 0.88; this.el.flashEl.style.opacity = this.flash.toFixed(3); } else if (this.flash) { this.flash = 0; this.el.flashEl.style.opacity = '0'; }
      if (!this.wb || !this.vw || !this.vh) return;
      if(this.front && this.prepared) {
        this.front.frame(now,dt);
        if(this.X && this.front.time>1.5)this.adapt(raw);
        return;
      }
      const v = this.view;
      // Geri gelen bloğun arkasına aynı karede darbe gönderme.
      this.stepPending();
      if (this.playing()) this.advancePlayer(dt);
      this.stepCam(dt);
      this.stepLight(dt);
      const previousHit = this.hit;
      const broken = this.stepTarget(dt);
      // Son darbeyi ve geri alınan kazıları pusulaya bu karede yansıt.
      this.stepCompass(dt);
      this.stepParts(dt);
      this.ambient(dt);
      this.stepRemote(dt);
      this.flushMesh(this.prepared ? 3 : 6, broken || previousHit);
      if (!this.prepared && this.dirty.size) {
        this.progress = Math.floor(100 * (1 - this.dirty.size / (NCX * NCZ)));
        this.showProgress();
        return;
      }
      // raw, bir önceki karenin çizim maliyetini içerir.
      const measure=!this.reusedCPU;
      // Kapalı lobi arkasında dünyayı tekrar çizme. İlk hazırlık ve yükleme onayı sürer.
      if(this.prepared && v.phase==='ready' && (this.scene || this.page==='train')) {
        if(this.scene)this.drawIsland(now);
      } else if (this.cpu) this.reusedCPU=this.drawCPU(true)===false;
      else this.draw();
      if (!this.prepared) {
        if (this.X?.gl.isContextLost()) return;
        this.prepared = true;
        // Devam eden tura katılınca ilk görüntü oyun paketinden sonra hazır olur.
        if (v.phase==='play') this.resumedAt=performance.now();
        this.progress = 100;
        this.panel();
      }
      if (v.phase === 'ready' && !v.loaded && this.me && (!this.ackAt || now - this.ackAt > 1800)) {
        this.ackAt = now;
        this.signal('loaded');
      }
      this.placeTags();
      this.emo.frame((pid) => this.emoAnchor(pid), (pid) => this.emoName(pid));
      // konumu saniyede ~8 kez bildir
      this.sendT += dt;
      if (this.playing() && this.sendT > 0.125) {
        this.sendT = 0;
        this.sendPosition();
      }
      // Bekleyen bir görüntüyü korumanın maliyeti kalite artışı için ölçüt olmasın.
      if (measure) this.adapt(raw);
    } catch (e) {
      console.error('[blok]', e);
      if (this.X) this.software();
      else { this.failure.hidden = false; this.signal('unload'); this.onBlur(); }
    }
  }

  dispose() {
    if (this.dead) return;
    this.dead = true;
    this.front?.destroy();
    this.front=null;
    this.stopIntro();
    this.scene=null;
    try { this.snd && this.snd.stopAll && this.snd.stopAll(); } catch { /* yok say */ }
    try { this.snd && this.snd.music(null); this.snd && this.snd.amb(null); } catch { /* yok say */ }
    try { this.emo && this.emo.dispose(); } catch { /* yok say */ }
    cancelAnimationFrame(this.raf);
    window.removeEventListener('keydown', this.onKey);
    window.removeEventListener('keyup', this.onKey);
    window.removeEventListener('blur', this.onBlur);
    try {
      if (this.X && !this.X.gl.isContextLost()) {
        const X = this.X;
        this.chunks.forEach((c) => c && ['op', 'wa', 'pl'].forEach((k) => voxFree(X, c[k])));
        Object.values(this.cubes || {}).forEach((m) => voxFree(X, m));
        (this.crack || []).forEach((m) => voxFree(X, m));
        [this.sea, this.floor, this.outline].forEach((m) => voxFree(X, m));
        Object.values(this.chars || {}).forEach((o) => Object.values(o).forEach((m) => freeMesh(X, m)));
        [this.pick, this.clouds].forEach((m) => m && freeMesh(X, m));
        if (this.tex) X.gl.deleteTexture(this.tex);
        if(this.cloudTex) X.gl.deleteTexture(this.cloudTex);
        X.gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    } catch { /* yok say */ }
    this.el.wrap.remove();
    document.documentElement.classList.remove('ba-active');
    document.removeEventListener('visibilitychange', this.visibility);
    window.removeEventListener('resize', this.onResize);
    window.screen?.orientation?.removeEventListener?.('change', this.onResize);
    window.removeEventListener('orientationchange', this.onResize);
    window.removeEventListener('offline', this.onOffline);
    window.removeEventListener('online', this.onOnline);
    this.disconnectObserver?.disconnect();
    clearTimeout(this.hintT);
  }
}

// Türkçe lobi kayıtları. MP3, mono, 24 kHz. İstemci tek dosya olarak sunuluyor.
const frontAudioMP3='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jJ9C3Yt5nsg8oQXlipTbfPwDQJRqHB8TImrCye2ABekk7ZLy7pyCJ6V+UyGEq4c8Jzce2692yO9fOHbTuLeoXyJevfPPTPxicKl3zq/v+vr/83TEMx/aKsmeekcSXQjylvddqXSkHTTq2yMgZGDGX4dqPz93hxQapr9L//Lyt5epXQmQGAkqMWKWXLpejw64DHVnBGADz/LPV9CnzyY4ClRh6eBrBXW7xEpAgFgApJMAN1rcslaMWMpGISajIRohKkuw1rUPbyxsKSaJ4Uzx6WykXDuNX+va52PoeTb68619pjHs0TfXC/7/JNtUXbtylRf///HXNWr/83TETiJTdr2ewlBXSOF3FSRCID4kRxlyYtXE08DLRRbQyIn/aUsdcyOPoB6uKgqSFE46HFOFja7YFI8h/ff0it00ErZYImwqCAPnDAgmkXiKjZExRoqBggqUeZsSBkSXmi0qmjvmRCdNqreR6D4FSuokX1g+WNrGN13ZvtesK29Kq0FE0eMrQHpHYOhyy9bnhQevLNFQagidYKREv///9rhViaNpWVL/83TEXyGC6pC029Cca4/+/+L66bm3kmTqWVal64lf7/X7v/qL5rUlLkarkjmHpb0lv/SVCAfWBYCP4jIEPgWb0jHgsYalQOPSH4kGBINND40hUUntsKgymZir1ak611I4YEhk4TpaFIlkXZkDpkfY4W0KpdNUpsbmg9AzoFpDUvVWlY0NjYlSSday7f6Dftb0jKtnUqp6lff66aLrUgXE1HFLMnTai7b/83TEdCLK6nw1XGgAy1dLU66LUkkWRSqRRTMWZZNIi3kl//VVAAAqFhZDZZDIrMajQjgdfzzqYK3FCS576AwDfjyxVaWzMw7C6yOTgwhIufAYFNVBIbW60t34VAjqLKMRlWw7EEIIbsy9/LGfs6d1d9BSvY+0alc52ki1/me4nbaxB33YIhtYVj8pt/ne1K7syzuf+pLMnppojFO77MSuxYsX6T97hyf/83TEgz68ErpfmMACKZ+J/OxnZklHOXct/nrmGHM8Mfw/7m+Y28432B89SS53vfyr509nKg33dvP6n9xy7/2dSGH4y78oiEfuS/OWT+t7ryekqV6lLTcpe4/vWuf/////////////+78Fz1JR2KeznL7NvuG+//f5nX7Vw//z/O1aha40hACQNAGxy8HyUkzJskCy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VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TE/ykzucgAm9GlVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=';
const mineVoice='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VVVVVVVVVVVVVVVVVVVVVVVVVVX/83TE8CRr+WAMewZJVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUyAgBRj2eTJ6YAwGmxAghlkCEffEeM/aIywQgg55MmmYAwtPxEZ4iIz//vemGEIcgQIZZMBpsAwtPfd6YAwvYIECGHgAIQe7vxd7/////d3sEyafggQhyBCP/GPEe+0Q8RHsmT/83TEZAAAA0gAAAAA02Jk09aIj/tERGHgAIQc8mnsEyd///3vz3dsTT3xEfxGf////////97vWPTvxEQ5BCP50AZD1YBAABBI+FMSwGkLdTBwPQlAaGrwoA54PM+2sM9v3/M89zd/5e/7IpCyfuHcOa+nv/IpO+9+X2OfhzOWV5+kgCBG3arG4SSAhKF454W6ljCLrklo8DGDBQsAAYAAx0DRwzYoMw7/83TE/iZT/aizRjABIrWjEgEGgfM99///NoE+09368sjE5SDxouYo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VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=';
const fortVoice='SUQzBAAAAAAAIlRTU0UAAAAOAAADTGF2ZjYxLjcuMTAzAAAAAAAAAAAAAAD/84TAAAAAAAAAAAAASW5mbwAAAA8AAAFOAADb8AADBgkLDRATFRgaHSAiJCcqLC8xNDc5Oz5BQ0ZISk5QUlVXWl1fYWRnaWxucXR2eHt+gYOFiIuNkJKVmJqcn6Kkp6mrr7Gztri7vsDCxcjKzc/S1dfZ3N/h5Obp7O7w8/b4+/0AAAAATGF2YzYxLjE5AAAAAAAAAAAAAAAAJAKnAAAAAAAA2/CUMmP9AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/83TEAAAAA0gAAAAATEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVQMGC4XFciAUOIBQKCTCMLk5QAYbkgiIwBgbaEMnvzLa984BuW0gkHicG4jtA3Ec/fmlKLDNfixzV75wDcn2WOQmZ/AJZPP/YODAwMDONgwcbJZ+kBuI5/ZYYHjnUWUpSlKLD9f/83TEZAAAA0gAAAAA/RYsWc2YOHZnGSAQHQvgAAMRHZ/AYGFTA8cnb3venT+MLKksDg6Onb8BIPE4EBEUNr1/ztKTe973XmB5Vt/6cvEgmOavMz9/F6/5m69/7yw5CSxLJ8Alk9+lNXv4vfynNr30glk+yzjsSy2kBuI5/ixZScv9Kddf5wDcnxsLEZYAka/ik4HEK59BJQ61o4bF0SFGqSxEo1S1dWL/83TE/zkEKaQBSWABH7fZXNSNlTKZVvdE/9/VJYdKntbhl2WfNaaC/Ussczz/KxRSq5cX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teVJTbLa+JGloJSVaJI0vPpE4SYeWzs8WzycWYmjVGmmLROtSRpaqfGuTirjZa8bKNMTROLjN81akjS1JS2+TjizFon/83TE1B2ymiwAWkdoz5TbLWjRpUbPp8SNLQSNa8/o2FonPlNs0+VLQka2y1GlwsiVaqfZq5q0SR1xstsnQka2o1eS2yVaiRpaiqKYKiJaVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TE+CgD+cQAMExhVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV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8CLsFfQMeYZ9VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/83TEZAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=';

let G = null;

function render(root, ctx) {
  try {
    if (!G || G.dead) G = new Game(ctx);
    G.update(root, ctx);
  } catch (e) {
    console.error('[blok]', e);
    if (root) root.innerHTML = '<p class="py-16 text-center">Oyun açılırken bir sorun oldu. Sayfayı yenile.<\/p>';
  }
}

function destroy() {
  if (G) { G.dispose(); G = null; }
}

const _dbg = () => ({ G });

window.__BA = { render, destroy, _dbg };
})();
