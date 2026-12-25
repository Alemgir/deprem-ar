// Kart 5'in sahnesi: sarsma masası, kule vinç ve cevaplara göre sağlam ya da zayıf kurulan sekiz katlı bina.
import * as THREE from 'three';
import { M, p, kutu, silindir, krom, doku, RENK } from './modeller.js';
import { grup } from './oda.js';
import { kisiYap } from './kisi.js';
export const KATH = 0.05, KATSAY = 8, MASAY = 0.062, KG = 0.2, KD = 0.155;
const DEPO = 0.36, KANCA = MASAY + KATSAY * KATH + 0.09;
export const KONURENK = { canta: '#ff6a2e', tatbikat: '#ffcf3f', tehlike: '#3f9fae', alan: '#2f9a6b' };

const cephe = (renk, zayif, n) => doku(n * 96, 160, (x, w, h) => {
  x.fillStyle = zayif ? '#a59b8c' : renk; x.fillRect(0, 0, w, h); if (zayif) { x.globalAlpha = 0.3; x.fillStyle = renk; x.fillRect(0, 0, w, h); x.globalAlpha = 1; }
  for (let i = 0; i < n; i++) { x.fillStyle = '#fffdf6'; x.fillRect(i * 96 + 16, 30, 64, 92); x.fillStyle = zayif ? '#4c5a5e' : i % 3 === 1 ? '#fff0ab' : '#9bd4de'; x.fillRect(i * 96 + 22, 36, 52, 80); x.fillStyle = '#fffdf6'; x.fillRect(i * 96 + 45, 36, 6, 80); }
  if (zayif) { x.strokeStyle = '#2a2320'; x.lineCap = 'round'; for (let i = 0; i < n; i++) { x.lineWidth = 6; x.beginPath(); [[8, 4], [30, 46], [18, 78], [52, 112], [40, 156]].forEach(([a, b], k) => (k ? x.lineTo(i * 96 + a, b) : x.moveTo(i * 96 + a, b))); x.stroke(); x.lineWidth = 3; x.beginPath(); x.moveTo(i * 96 + 30, 46); x.lineTo(i * 96 + 74, 20); x.stroke(); } }
});

export function kuleYap() {
  const g = new THREE.Group(), celik = M(0x51626a, 0.35, 0.7), koyu = M(0x22343a, 0.6), beton = M(0xd9d3c4, 0.85), eskiBeton = M(0x8f8678, 0.95), capraz = M(RENK.krem, 0.4);
  /* Sarsma masası: ray üstünde kayan tabla, yanda piston */
  const tabla = new THREE.Group(); g.add(tabla); tabla.add(p(kutu(0.36, 0.022, 0.26, 0.006), M(RENK.turuncu, 0.45), 0, 0.045, 0), p(kutu(0.31, 0.007, 0.22, 0.003), koyu, 0, 0.0585, 0));
  for (const z of [-0.09, 0.09]) g.add(p(kutu(0.5, 0.012, 0.018, 0.003), celik, 0, 0.008, z)); const teker = [-0.13, 0.13].flatMap(x => [-0.09, 0.09].map(z => { const t = p(silindir(0.0105, 0.0105, 0.024, 24), krom(), x, 0.024, z, Math.PI / 2); g.add(t); return t; }));
  const piston = p(silindir(0.007, 0.007, 1, 16), krom(), 0, 0.045, 0, 0, 0, Math.PI / 2); g.add(p(kutu(0.07, 0.07, 0.1, 0.008), koyu, -0.31, 0.035, 0), p(silindir(0.016, 0.016, 0.05, 24), celik, -0.265, 0.045, 0, 0, 0, Math.PI / 2), piston);

  /* Katlar */
  const doku_ = {}; for (const k in KONURENK) doku_[k] = [0, 1].map(z => [3, 2].map(n => M(0xffffff, z ? 0.95 : 0.6, 0, { map: cephe(KONURENK[k], !!z, n) })));
  const cubuk = (x1, y1, x2, y2, z, yan) => { const L = Math.hypot(x2 - x1, y2 - y1), m = p(kutu(L, 0.0045, 0.004, 0.001), capraz, (x1 + x2) / 2, (y1 + y2) / 2, z, 0, 0, Math.atan2(y2 - y1, x2 - x1)); if (yan) { const s = new THREE.Group(); s.add(m); s.rotation.y = Math.PI / 2; return s; } return m; };
  const katlar = Array.from({ length: KATSAY }, () => {
    const k = new THREE.Group(), dik = new THREE.Group(), h = KATH - 0.008; k.add(dik);
    const govde = p(new THREE.BoxGeometry(KG - 0.03, h, KD - 0.03), beton, 0, h / 2, 0), doseme = p(kutu(KG, 0.008, KD, 0.002), beton, 0, h + 0.004, 0); dik.add(govde); k.add(doseme);
    const kolon = [-1, 1].flatMap(a => [-1, 1].map(b => { const m = p(new THREE.BoxGeometry(0.013, h, 0.013), beton, a * (KG / 2 - 0.009), h / 2, b * (KD / 2 - 0.009)); m.userData = { a, b }; dik.add(m); return m; }));
    const cap = new THREE.Group(); dik.add(cap); const u = KG / 2 - 0.016, v = KD / 2 - 0.016; for (const s of [-1, 1]) for (const y of [-1, 1]) cap.add(cubuk(-u, y > 0 ? 0.002 : h - 0.002, u, y > 0 ? h - 0.002 : 0.002, s * (KD / 2 - 0.0055)), cubuk(-v, y > 0 ? 0.002 : h - 0.002, v, y > 0 ? h - 0.002 : 0.002, s * (KG / 2 - 0.0055), true));
    k.visible = false; g.add(k);
    const kat = { k, dik, doseme, cap, cok: 0, egX: 0, egZ: 0, zayif: false, yerinde: false,
      kur(konu, zayif) { kat.konu = konu; kat.zayif = zayif; const [on, yan] = doku_[konu][+zayif]; govde.material = [yan, yan, beton, beton, on, on]; doseme.material = zayif ? eskiBeton : beton; cap.visible = !zayif; cap.scale.setScalar(1); for (const c of kolon) { c.material = zayif ? eskiBeton : beton; c.scale.x = c.scale.z = zayif ? 0.6 : 1; c.rotation.z = zayif ? c.userData.a * c.userData.b * 0.07 : 0; } },
      ezil(t) { kat.cok = t; dik.scale.set(1 + t * 0.07, 1 - t * 0.72, 1 + t * 0.07); doseme.position.y = (h * (1 - t * 0.72)) + 0.004; }, yuk: () => h * (1 - kat.cok * 0.72) + 0.008 };
    return kat;
  });
  /* Çatı bayrağı: bina sınavı geçince çıkar */
  const bs = doku(256, 160, x => { x.fillStyle = '#167a4c'; x.fillRect(0, 0, 256, 160); x.strokeStyle = '#fff'; x.lineWidth = 24; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(82, 84); x.lineTo(116, 116); x.lineTo(178, 46); x.stroke(); });
  const bez = p(new THREE.PlaneGeometry(0.1, 0.062, 12, 1), M(0xffffff, 0.8, 0, { map: bs, side: THREE.DoubleSide }), 0.052, 0.095, 0), bayrak = grup(p(silindir(0.003, 0.003, 0.13, 12), krom(), 0, 0.065, 0), bez); bayrak.visible = false; g.add(bayrak);

  /* Kule vinç */
  const sari = M(RENK.sari, 0.5), vinc = new THREE.Group(), mx = 0.36, mz = -0.2, ust = KANCA + 0.09; vinc.position.set(mx, 0, mz); g.add(vinc);
  const kafes = (L, n) => { const c = new THREE.Group(); for (const a of [-1, 1]) for (const b of [-1, 1]) c.add(p(new THREE.BoxGeometry(0.004, L, 0.004), sari, a * 0.013, L / 2, b * 0.013)); for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const y = (i + 0.5) * L / n, e = Math.atan2(L / n, 0.026) * (i % 2 ? 1 : -1), l = Math.hypot(L / n, 0.026); c.add(p(new THREE.BoxGeometry(l, 0.0025, 0.0025), sari, 0, y, s * 0.013, 0, 0, e)); const y2 = p(new THREE.BoxGeometry(0.0025, 0.0025, l), sari, s * 0.013, y, 0, e); c.add(y2); } return c; };
  vinc.add(p(kutu(0.09, 0.02, 0.09, 0.004), beton, 0, 0.01, 0), kafes(ust, 16)); const kol = new THREE.Group(); kol.position.y = ust; vinc.add(kol);
  const ok = kafes(0.5, 14); ok.rotation.z = Math.PI / 2; kol.add(ok); const arka = kafes(0.12, 4); arka.rotation.z = -Math.PI / 2; kol.add(arka, p(kutu(0.05, 0.045, 0.04, 0.004), beton, 0.1, -0.02, 0), p(kutu(0.04, 0.045, 0.036, 0.006), sari, 0, -0.03, 0.03), p(kutu(0.03, 0.022, 0.004, 0.002), M(0x9bd4de, 0.15), 0, -0.024, 0.049), p(new THREE.BoxGeometry(0.004, 0.07, 0.004), sari, 0, 0.045, 0));
  const araba = p(kutu(0.03, 0.01, 0.034, 0.003), koyu), kablo = p(new THREE.CylinderGeometry(0.0016, 0.0016, 1, 8), koyu), kancaM = grup(p(kutu(0.014, 0.014, 0.01, 0.003), M(RENK.turuncu, 0.5)), p(new THREE.TorusGeometry(0.006, 0.0018, 8, 16, 4.6), celik, 0, -0.011, 0)); g.add(araba, kablo, kancaM);
  const aski = Array.from({ length: 4 }, () => { const m = p(new THREE.CylinderGeometry(0.0011, 0.0011, 1, 6), koyu); g.add(m); return m; });
  // Kancayı (x, y, z) noktasına götür. Kol, kancanın üstüne döner. yuk: askı halatları görünsün mü
  const V = (x, y, z) => new THREE.Vector3(x, y, z), YK = V(0, 1, 0), fark = V(0, 0, 0), u1 = V(0, 0, 0), u2 = V(0, 0, 0);
  const kancaYer = V(0.16, KANCA, 0.1); const gerdir = (m, a, b) => { fark.subVectors(b, a); const L = fark.length(); m.position.copy(a).addScaledVector(fark, 0.5); m.scale.y = L; m.quaternion.setFromUnitVectors(YK, fark.divideScalar(L)); };
  function kancaGit(x, y, z, yuk) { kancaYer.set(x, y, z); const a = Math.atan2(z - mz, x - mx); kol.rotation.y = Math.PI - a; araba.position.set(x, ust - 0.018, z); araba.rotation.y = -a; gerdir(kablo, u1.set(x, y, z), u2.set(x, ust - 0.02, z)); kancaM.position.set(x, y, z); aski.forEach((m, i) => { m.visible = yuk; if (yuk) gerdir(m, u1.set(x, y - 0.012, z), u2.set(x + (i % 2 ? 1 : -1) * 0.08, y - 0.05, z + (i < 2 ? 1 : -1) * 0.06)); }); }
  kancaGit(0.16, KANCA, 0.1, false);

  /* Mühendis, malzeme ve küçük parçalar */
  const kisi = kisiYap({ ust: 0xff6a2e, pant: 0x23506b }); kisi.bas.children[2].visible = false; const bm = M(RENK.sari, 0.35); kisi.bas.add(p(new THREE.SphereGeometry(0.0495, 28, 16, 0, 7, 0, 1.45), bm, 0, 0.047, -0.001), p(silindir(0.056, 0.056, 0.005, 32), bm, 0, 0.05, 0.007), p(kutu(0.012, 0.012, 0.08, 0.005), bm, 0, 0.093, 0)); kisi.kok.scale.setScalar(0.72); kisi.kok.position.set(-0.3, 0, 0.21); kisi.kok.rotation.y = 0.7; g.add(kisi.kok);
  const pano = grup(p(kutu(0.05, 0.036, 0.004, 0.002), M(RENK.krem, 0.6), 0, 0.09, 0), p(silindir(0.0025, 0.0025, 0.08, 10), celik, 0, 0.04, -0.003)); const koni = (x, z) => { const k = grup(p(new THREE.ConeGeometry(0.013, 0.036, 20), M(RENK.turuncu, 0.6), 0, 0.02, 0), p(new THREE.CylinderGeometry(0.0062, 0.0085, 0.008, 20), M(RENK.krem, 0.6), 0, 0.021, 0), p(kutu(0.032, 0.003, 0.032, 0.001), M(RENK.turuncu, 0.6), 0, 0.0015, 0)); k.position.set(x, 0, z); g.add(k); }; koni(-0.2, 0.3); koni(0.02, 0.33); koni(0.24, 0.29);
  const mol = [eskiBeton, M(0xb7ab98, 0.95), M(0xd9c7ab, 0.95)], moloz = Array.from({ length: 36 }, (_, i) => { const m = p(new THREE.DodecahedronGeometry(0.005 + (i * 7 % 5) * 0.0017, 0), mol[i % 3]); m.visible = false; g.add(m); return { m, v: V(0, 0, 0), w: V(0, 0, 0), dur: true }; });
  const tozM = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 10), new THREE.MeshStandardMaterial({ color: 0xcfc4b2, transparent: true, opacity: 0, depthWrite: false, roughness: 1 })); m.visible = false; g.add(m); return { m, t: 1, v: V(0, 0, 0) }; }); let mi = 0, ti = 0;
  const dagit = (y, n, toz) => { for (let i = 0; i < n; i++) { const q = moloz[mi++ % moloz.length], a = Math.random() * 6.28; q.dur = false; q.m.visible = true; q.m.position.set(Math.cos(a) * KG * 0.5, y, Math.sin(a) * KD * 0.5); q.v.set(Math.cos(a) * (0.1 + Math.random() * 0.22), Math.random() * 0.25, Math.sin(a) * (0.1 + Math.random() * 0.22)); q.w.set(Math.random() * 12 - 6, Math.random() * 12 - 6, 0); } for (let i = 0; i < toz; i++) { const q = tozM[ti++ % tozM.length], a = i / toz * 6.28; q.t = 0; q.m.visible = true; q.m.position.set(Math.cos(a) * KG * 0.5, y, Math.sin(a) * KD * 0.5); q.v.set(Math.cos(a) * 0.1, 0.03, Math.sin(a) * 0.1); } };
  const temizle = () => { moloz.forEach(q => { q.m.visible = false; q.dur = true; }); tozM.forEach(q => { q.t = 1; q.m.visible = false; }); };
  function canli(dt, saat) {
    for (const q of moloz) if (!q.dur) { q.v.y -= 2.3 * dt; q.m.position.addScaledVector(q.v, dt); q.m.rotation.x += q.w.x * dt; q.m.rotation.y += q.w.y * dt; const P = q.m.position, yer = Math.abs(P.x) < 0.18 && Math.abs(P.z) < 0.13 ? 0.067 : 0.006; if (P.y < yer) { P.y = yer; if (q.v.y > -0.25) q.dur = true; q.v.y *= -0.3; q.v.x *= 0.6; q.v.z *= 0.6; q.w.multiplyScalar(0.5); } }
    for (const q of tozM) if (q.t < 1) { q.t = Math.min(1, q.t + dt * 0.8); q.m.position.addScaledVector(q.v, dt); q.m.scale.setScalar(0.5 + q.t * 1.4); q.m.material.opacity = 0.55 * (1 - q.t); q.m.visible = q.t < 1; }
    if (bayrak.visible) { const a = bez.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i) + 0.05; a.setZ(i, Math.sin(saat * 5 - x * 60) * 0.09 * x); } a.needsUpdate = true; }
  }
  const masaKay = x => { tabla.position.x = x; teker.forEach(t => { t.rotation.y = -x * 60; }); const L = 0.065 + x; piston.scale.y = Math.max(0.01, L); piston.position.x = -0.24 + L / 2; };
  masaKay(0);
  return { g, katlar, bayrak, kisi, kancaGit, kancaYer, masaKay, dagit, temizle, canli, DEPO, KANCA };
}
