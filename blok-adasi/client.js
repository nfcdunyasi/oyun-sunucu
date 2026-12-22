window.__BA = (() => {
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
#ky.ba .landing{position:absolute;inset:0;display:flex;flex-direction:column;align-items:flex-start;padding:var(--t) var(--r) var(--bt) var(--l);background:linear-gradient(0deg,#06192fe0,transparent 46%),linear-gradient(90deg,#051d39a3,transparent 64%)}
#ky.ba .dock,#ky.ba .nav,#ky.ba .sheet-head,#ky.ba .chooser,#ky.ba .setting,#ky.ba .mode{display:flex;align-items:center;gap:10px}
#ky.ba .nav{width:100%;gap:8px}
#ky.ba .nav .count{margin-right:auto;display:flex;align-items:center;gap:7px;font-size:14px;font-weight:800;text-shadow:0 2px 5px #143455;background:#081e38a8;padding:9px 13px;border-radius:22px}
#ky.ba .island button,#ky.ba .ba-gear{font-family:inherit;font-weight:800;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;color:white;border-radius:14px;border:1.5px solid #ffffff52;background:var(--glass);box-shadow:0 3px 0 #04192abb;min-height:44px;padding:0 14px;font-size:15px;line-height:1.12}
#ky.ba .island button:active{transform:translateY(2px);box-shadow:none}
#ky.ba .island button:focus-visible{outline:3px solid #ffda74;outline-offset:3px}
#ky.ba .island button:disabled{cursor:default}
#ky.ba .island .icon,#ky.ba .ba-gear{width:44px;padding:0;flex-shrink:0}
#ky.ba svg.ba-icon{display:block;width:21px;height:21px;flex-shrink:0}
#ky.ba .hero{margin:auto 0;padding:10px 0;position:relative;transform:rotate(-3deg);color:#fff7df;text-align:center}
#ky.ba .hero h1{padding:0;margin:0;font:1000 clamp(48px,min(12.5vw,18dvh),132px)/.9 Impact,'Arial Black',system-ui,sans-serif;letter-spacing:-.065em;-webkit-text-stroke:.085em #102a3e;paint-order:stroke fill;text-shadow:0 .056em #b8c5b8,0 .12em #0d2536,.04em .13em #0d2536,0 .16em .14em #07191e80}
#ky.ba .hero h1 span{display:block;color:#ffc34d;font-size:.9em;text-shadow:0 .065em #d6712a,0 .13em #0d2536,.04em .135em #0d2536,0 .16em .14em #07191e80}
#ky.ba .hero p{font-size:clamp(12px,1.45vw,18px);font-weight:900;color:#fff;margin:1.45em 0 0;letter-spacing:.06em;text-shadow:0 2px 5px #041725}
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
#ky.ba .ba-status{font-size:13px;font-weight:750;align-self:center;padding:5px 12px;background:#0b2239cd;border-radius:10px;margin:0 0 10px;max-width:96%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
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
 #ky.ba .landing{align-items:center;background:linear-gradient(#132d5544,transparent 52%,#031d3fd9)}
 #ky.ba .hero{margin:6dvh 0 auto}
 #ky.ba .hero h1{font-size:min(20vw,11dvh)}
 #ky.ba .dock{flex-wrap:wrap;gap:12px 8px}
 #ky.ba .dock .gold{flex-basis:100%;font-size:23px}
 #ky.ba .dock button{height:60px}
 #ky.ba .setting input{width:100%}
}
@media(max-height:360px){
 #ky.ba .hero h1{font-size:14dvh}
 #ky.ba .hero p{display:none}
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
#ky.ba .hero p{letter-spacing:.01em;font-size:clamp(12px,1.4vw,17px);max-width:21em}
@media(max-height:360px){#ky.ba .hero p{display:block;margin:10px 0 0;font-size:11px}}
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
const T = { grassTop: 0, grassSide: 1, dirt: 2, stone: 3, sand: 4, logSide: 5, logTop: 6, leaves: 7, gold: 8, gem: 9, bedrock: 10, water: 11, rose: 12, daisy: 13, tall: 14, chestSide: 15, chestTop: 16, chestFront: 17, brick: 18, planks: 19, color0: 20, crack0: 32, white: 42, coal: 43, iron: 44, emer: 45, tnt: 46, tntTop: 47, snowTop: 48, snowSide: 49, ice: 50, sandstone: 51, sandstoneTop: 52, cactus: 53, cactusTop: 54, magma: 55, obsidian: 56, basalt: 57, basaltTop: 58, palm: 59, pine: 60, ashLeaves: 61, tropical: 62 };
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

class Game {
  constructor(ctx) {
    injectStyle();
    styleBA();
    this.ctx = ctx;
    this.brand = brandInfo(ctx);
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
      if (document.hidden) { this.snd.music(null); this.snd.silenceEffects(); }
      else { this.snd.music(this.view?.phase==='play'?'race':'idle'); this.ambientAt=0; }
      if (this.view?.phase === 'ready') {
        this.ackAt = 0;
        if (document.hidden) this.signal('unload');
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
    if (prev?.phase !== v?.phase) { this.page = ''; this.onBlur(); }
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
  drawChar(X, r, i, isMe, casting=false) {
    const submit = casting ? shadowCast : drawMesh;
    if (!r || !r.on) return;
    if (!isMe && Math.hypot(r.x - this.cam.ex, r.y + 1.2 - this.cam.ey, r.z - this.cam.ez) < 1.1) return;
    const ch = this.char(r.c);
    const mt = this.mats, base = mt.a, tmp = mt.b, out = mt.c;
    const bob = r.walk ? Math.abs(Math.sin(r.ph * 2)) * 0.05 : 0;
    const swim = r.f & 8 ? Math.sin(this.time * 3 + i) * 0.06 - 0.25 : 0;
    M.set(base, r.x, r.y + bob + swim, r.z, r.r, r.walk && !r.air ? 0.07 : 0);
    submit(X, ch.body, base);
    // baş: bakış yönüne hafif eğilir (yalnızca ben)
    const pitch = isMe ? clamp(-this.cam.pitch * 0.5, -0.4, 0.4) : 0;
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
      if (s > 0 && dig) ax = -1.25 + (isMe ? (this.stroke||0) : Math.sin(this.time * 15 + i)) * 0.7;
      else if (s > 0 && put) ax = -1.1;
      M.set(tmp, s * 0.37, 1.32, 0, 0, ax, az);
      M.mul(out, base, tmp);
      submit(X, ch.arm, out);
      if (s > 0 && dig && this.pick) {
        M.set(tmp, 0, -0.56, 0.04, 0, -1.5);
        M.mul(mt.e, out, tmp);
        submit(X, this.pick, mt.e);
      }
    }
  }

  /* ---------- çizim ---------- */
  adapt(raw) {
    if (!this.prepared || raw>1 || this.view.phase!=='play') return;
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
      if (this.level>1) this.level--;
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
  bindMenu() {
    const w=this.el.wrap;
    this.el.panel.addEventListener('click', e=>{
      const b=e.target.closest('button');
      if (!b || b.disabled) return;
      this.snd.play('tick','wood',.48);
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
    const host=this.ctx.isHost, opt=this.opts;
    const [,,desc]=BA_MAPS[v.map];
    const selected=v.mapOpt===-1?'Sırayla':BA_MAPS[v.map][1];
    const next='<span class="arrow">'+icon('next')+'</span>';
    if (this.page) {
      const title={maps:'Harita seç',duration:'Tur süresi',settings:'Ayarlar',help:'Nasıl oynanır?'}[this.page];
      let content='';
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
      if (this.page==='help') content=`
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
    const loading=!this.prepared || !v.loaded;
    const choice=this.menuRequest, duration=choice?.action==='dur';
    const starting=choice?.action==='go', cancelling=choice?.action==='cancel';
    const waiting=v.requested && v.waiting.length;
    const subject=duration?'Süre':'Harita';
    const status=starting?(choice.failed?'Başlatma doğrulanamadı.':'Tur başlatılıyor…'):
      cancelling?(choice.failed?'İptal doğrulanamadı.':'İptal ediliyor…'):
      choice?.failed?subject+' seçimi doğrulanamadı.':choice?subject+' seçiliyor…':
      waiting?'Yüklenmesi bekleniyor · '+v.waiting.map(esc).join(', '):this.cpu?'Uyumluluk modu · WebGL kapalı':v.mapOpt===-1?'Bu tur · '+BA_MAPS[v.map][1]:'';
    return `<div class="landing">
      <div class="nav">
        ${host?`<button class="icon" aria-label="Lobiye dön" data-act="exit-game">${icon('back')}</button>`:''}
        <span class="count">${icon('people')} ${v.players.filter(p=>p.on).length} oyuncu</span>
        <button class="icon" data-page="help" aria-label="Nasıl oynanır?">${icon('help')}</button>
        <button class="icon" data-page="settings" aria-label="Ayarlar">${icon('gear')}</button>
      </div>
      <div class="hero"><h1>BLOK<span>ADASI</span></h1><p>Maden kaz, en çok puanı topla!</p></div>
      <div class="ba-status" role="status">${status}</div>
      <div class="dock">
        <button class="chooser" data-page="maps" ${host&&(!choice||choice.failed&&choice.action==='map')?'':'disabled'}><img alt="" src="${thumbnail(v.map)}"><span><small>HARİTA</small>${selected}</span>${host?next:''}</button>
        <button class="duration" data-page="duration" ${host&&(!choice||choice.failed&&duration)?'':'disabled'}>${icon('time')}<span><small>SÜRE</small>${v.dur} dk</span>${host?next:''}</button>
        ${choice?.failed && (starting||cancelling)?`<button class="gold" data-ba="${choice.action}">Tekrar dene</button>`:
          choice?.failed?`<button class="gold" data-page="${duration?'duration':'maps'}">Tekrar seç</button>`:
          choice?`<button class="gold" disabled>${cancelling?'İptal':'Oyna'}</button>`:
          loading?`<button class="gold" disabled><span>Ada yükleniyor<progress max="100" value="${this.progress||0}"></progress></span></button>`:host?
          `<button class="gold" data-ba="${waiting?'cancel':'go'}">${waiting?'İptal':icon('play')+'Oyna'}</button>`:
          '<button disabled>Oda sahibi bekleniyor</button>'}
      </div></div>`;
  }

  panel() {
    const v = this.view;
    if (!v) return;
    const ctx = this.ctx;
    let key = v.phase, html = '';
    if (v.phase === 'loading' || (v.phase === 'play' && !this.prepared)) {
      key='loading';
      html='<div class="ba-loading">Ada yükleniyor<progress max="100" value="0"></progress></div>';
    } else if (v.phase === 'ready' || (v.phase==='play' && this.page)) {
      key=[v.phase,this.page,ctx.isHost,!!this.cpu].join('|');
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
      this.panelKey = key;
      const p = this.el.panel;
      p.innerHTML = html;
      // Durum değişince ayarları yeniden kurma. Kaydırma ve sürüklenen düğme yerinde kalsın.
      if (this.settingsStatus || this.page === 'settings') {
        this.settingsStatus = p.querySelector('.ba-round-status');
        if (this.settingsStatus) this.net.textContent = '';
        this.updateStatus(ctx.serverNow());
      }
      p.classList.toggle('on', !!html);
      p.classList.toggle('island',!!html);
      this.el.wrap.classList.toggle('menu',!!html);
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
    if (this.prepared && this.view?.phase!=='play' && now-this.lastT<(this.cpu?80:32)) return;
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
        if (muted) this.snd.silenceEffects();
        else this.ambientAt=0;
      }
      if (!muted && !document.hidden && this.view && this.time>=(this.ambientAt||0)) {
        this.ambientAt=this.time+.55;
        this.snd.landscape(this);
      }
      if (this.flash > 0.003) { this.flash *= 0.88; this.el.flashEl.style.opacity = this.flash.toFixed(3); } else if (this.flash) { this.flash = 0; this.el.flashEl.style.opacity = '0'; }
      if (!this.wb || !this.vw || !this.vh) return;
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
      if (this.cpu) this.reusedCPU=this.drawCPU(true)===false;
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

return { render, destroy, _dbg };
})();
