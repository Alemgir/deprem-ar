// Kart 4'ün mahallesi: 4x3 kavşaklı yol ağı, binalar, üç engel, otopark ve toplanma alanı.
import * as THREE from 'three';
import { M, p, kutu, silindir, krom, doku, RENK } from './modeller.js';
import { grup } from './oda.js';
import { kisiYap } from './kisi.js';
export const KX = [-0.42, -0.14, 0.14, 0.42], KZ = [0.32, 0, -0.32], EN4 = 1.1, BOY4 = 0.86;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
/* Düğümler: "sütun+sıra". P: toplanma alanı, O: otopark */
export const DUGUM = {}; KX.forEach((x, c) => KZ.forEach((z, r) => { DUGUM[`${c}${r}`] = V(x, 0, z); })); DUGUM.P = V(0.28, 0, -0.15); DUGUM.O = V(-0.265, 0, -0.13);
export const kenar = (a, b) => [a, b].sort().join('|');
export const KOMSU = {}; const bagla = (a, b) => { (KOMSU[a] ??= []).push(b); (KOMSU[b] ??= []).push(a); };
for (let c = 0; c < 4; c++) for (let r = 0; r < 3; r++) { if (c < 3) bagla(`${c}${r}`, `${c + 1}${r}`); if (r < 2) bagla(`${c}${r}`, `${c}${r + 1}`); } bagla('22', 'P'); bagla('31', 'P'); bagla('11', 'O'); bagla('01', 'O');
export const ENGEL = { [kenar('10', '20')]: 'hasar', [kenar('11', '21')]: 'kablo', [kenar('01', '02')]: 'gaz' };

function cephe(w, h, sut, kat, duv, camR, kapi) { return doku(w, h, x => { x.fillStyle = duv; x.fillRect(0, 0, w, h); const a = w / sut, b = h / kat; for (let i = 0; i < sut; i++) for (let j = 0; j < kat; j++) { if (kapi && j === kat - 1 && i === (sut >> 1)) { x.fillStyle = '#5d3f29'; x.fillRect(i * a + a * 0.22, j * b + b * 0.2, a * 0.56, b * 0.8); continue; } x.fillStyle = '#ffffffcc'; x.fillRect(i * a + a * 0.17, j * b + b * 0.2, a * 0.66, b * 0.6); x.fillStyle = (i * 7 + j * 5) % 4 ? camR : '#ffe08a'; x.fillRect(i * a + a * 0.23, j * b + b * 0.26, a * 0.54, b * 0.48); } }); }

export function mahalleYap() {
  const g = new THREE.Group(), sallanan = [];
  /* Zemin: yollar, kaldırımlar, park, otopark tek dokuda */
  const S = 1300 / EN4, X = x => (x + EN4 / 2) * S, Z = z => (z + BOY4 / 2) * S;
  const zd = doku(1300, Math.round(BOY4 * S), (x, w, h) => {
    x.fillStyle = '#7fb069'; x.fillRect(0, 0, w, h); const yol = (a, b, k, r) => { x.strokeStyle = r; x.lineWidth = k * S; x.lineCap = 'square'; x.beginPath(); x.moveTo(X(a[0]), Z(a[1])); x.lineTo(X(b[0]), Z(b[1])); x.stroke(); };
    const hep = f => { KZ.forEach(z => f([KX[0], z], [KX[3], z])); KX.forEach(k => f([k, KZ[0]], [k, KZ[2]])); };
    x.fillStyle = '#dcd3bf'; for (const [c, r] of [[0, 0], [1, 0], [2, 0], [1, 1]]) x.fillRect(X(KX[c]), Z(KZ[r + 1]), 0.28 * S, 0.32 * S);
    hep((a, b) => yol(a, b, 0.106, '#e9e2d2')); hep((a, b) => yol(a, b, 0.07, '#4b575b'));
    x.setLineDash([16, 14]); hep((a, b) => { x.strokeStyle = '#f3efe4aa'; x.lineWidth = 3; x.lineCap = 'butt'; x.beginPath(); x.moveTo(X(a[0]), Z(a[1])); x.lineTo(X(b[0]), Z(b[1])); x.stroke(); }); x.setLineDash([]);
    KX.forEach(a => KZ.forEach(b => { x.fillStyle = '#4b575b'; x.fillRect(X(a - 0.035), Z(b - 0.035), 0.07 * S, 0.07 * S); }));
    x.fillStyle = '#667276'; x.fillRect(X(-0.367), Z(-0.267), 0.174 * S, 0.214 * S); x.fillStyle = '#f3efe4'; for (let i = 0; i < 5; i++) { x.fillRect(X(-0.36 + i * 0.04), Z(-0.262), 4, 0.07 * S); }
    x.fillStyle = '#5fa052'; x.fillRect(X(0.193), Z(-0.267), 0.174 * S, 0.214 * S); x.strokeStyle = '#efe0b8'; x.lineCap = 'round'; x.lineWidth = 0.036 * S; for (const [a, b] of [[[0.14, -0.32], [0.28, -0.15]], [[0.42, 0], [0.28, -0.15]]]) { x.beginPath(); x.moveTo(X(a[0] + (b[0] - a[0]) * 0.32), Z(a[1] + (b[1] - a[1]) * 0.32)); x.lineTo(X(b[0]), Z(b[1])); x.stroke(); } x.fillStyle = '#efe0b8'; x.beginPath(); x.arc(X(0.28), Z(-0.15), 0.046 * S, 0, 7); x.fill();
    x.strokeStyle = '#667276'; x.lineWidth = 0.05 * S; for (const a of [[-0.14, 0], [-0.42, 0]]) { x.beginPath(); x.moveTo(X(a[0]), Z(a[1])); x.lineTo(X(-0.28), Z(-0.12)); x.stroke(); }
  });
  const ust = p(new THREE.PlaneGeometry(EN4, BOY4), M(0xffffff, 0.85, 0, { map: zd, envMapIntensity: 0.4 }), 0, 0.0006, 0, -Math.PI / 2); ust.castShadow = false; g.add(p(kutu(EN4 + 0.02, 0.03, BOY4 + 0.02, 0.008), M(0x6b4a30, 0.85), 0, -0.0155, 0), ust);

  /* Binalar */
  const bina = (x, z, w, h, d, duv, camR, sut, kat, cati, dondur = 0) => { const b = new THREE.Group(), t = M(0xffffff, 0.75, 0, { map: cephe(sut * 64, kat * 64, sut, kat, duv, camR, true) }), y = M(0xffffff, 0.75, 0, { map: cephe(Math.max(1, Math.round(sut * d / w)) * 64, kat * 64, Math.max(1, Math.round(sut * d / w)), kat, duv, camR, false) }), c = M(cati, 0.8); b.add(p(new THREE.BoxGeometry(w, h, d), [y, y, c, c, t, t], 0, h / 2, 0)); b.position.set(x, 0, z); b.rotation.y = dondur; b.userData = { h, w, d }; g.add(b); sallanan.push(b); return b; };
  const ev = (x, z, w, h, d, duv, cati, r) => { const b = bina(x, z, w, h, d, duv, '#7fc4cf', 3, 2, cati, r), s = new THREE.Shape(); s.moveTo(-d / 2 - 0.012, 0); s.lineTo(0, 0.05); s.lineTo(d / 2 + 0.012, 0); s.closePath(); const e = new THREE.ExtrudeGeometry(s, { depth: w + 0.016, bevelEnabled: false }); e.translate(0, 0, -(w + 0.016) / 2); e.rotateY(Math.PI / 2); b.add(p(e, M(cati, 0.75), 0, h, 0), p(kutu(0.014, 0.04, 0.014, 0.002), M(0x8a5a34, 0.8), w * 0.28, h + 0.04, 0.02)); return b; };
  const duzCati = (b, renk) => { const { h, w, d } = b.userData; b.add(p(kutu(w + 0.01, 0.01, d + 0.01, 0.002), M(renk, 0.7), 0, h + 0.004, 0), p(kutu(0.035, 0.024, 0.03, 0.003), M(0xb9c4c4, 0.7), w * 0.2, h + 0.018, 0)); };
  ev(-0.33, 0.21, 0.085, 0.075, 0.075, '#f2d7a6', 0xc93a0a, 0); ev(-0.225, 0.2, 0.08, 0.08, 0.08, '#cfe3dc', 0x2f7d86, 0); ev(-0.28, 0.105, 0.1, 0.07, 0.07, '#f3efe4', 0xb0522d, 0);
  const okul = bina(0.28, 0.155, 0.16, 0.085, 0.13, '#f0b98a', '#6fb3c0', 5, 2, 0xc93a0a); duzCati(okul, 0xc93a0a);
  const apt = bina(-0.045, -0.165, 0.075, 0.3, 0.12, '#e8d9c0', '#6aa9b5', 3, 8, 0x8d8573); duzCati(apt, 0x8d8573); const apt2 = bina(0.05, -0.185, 0.075, 0.235, 0.1, '#b9cfd6', '#4f8fa0', 3, 6, 0x6d7c80); duzCati(apt2, 0x6d7c80); for (let i = 1; i < 8; i++) apt.add(p(kutu(0.02, 0.012, 0.05, 0.002), M(RENK.krem, 0.7), -0.045, i * 0.0375, 0)); // yola bakan balkonlar
  ev(0.06, 0.09, 0.08, 0.07, 0.07, '#f7e3b5', 0x2f7d86, 0); ev(-0.05, 0.09, 0.08, 0.075, 0.07, '#e3c1b0', 0xb0522d, 0);

  /* Engel 1: hasarlı bina ve yola saçılan enkaz */
  const hasarli = bina(0, 0.218, 0.12, 0.15, 0.08, '#d9b48c', '#3c4a4e', 4, 4, 0x8d8573); hasarli.rotation.x = 0.2; hasarli.rotation.z = 0.05; hasarli.position.y = -0.012; hasarli.userData.egik = true;
  const cd = doku(256, 256, x => { x.strokeStyle = '#2a2320'; x.lineCap = 'round'; const c = (n, k) => { x.lineWidth = k; x.beginPath(); n.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); }; c([[20, 10], [80, 70], [66, 110], [140, 150], [128, 200], [210, 250]], 9); c([[80, 70], [150, 56], [190, 90]], 5); c([[140, 150], [220, 130]], 5); }); const cat = new THREE.Mesh(new THREE.PlaneGeometry(0.115, 0.145), new THREE.MeshBasicMaterial({ map: cd, transparent: true, depthWrite: false })); cat.position.set(0, 0.075, 0.0412); hasarli.add(cat);
  let r = 99; const R = () => (r = r * 16807 % 2147483647) / 2147483647; const mol = [M(0xb59472, 0.95), M(0x8f8678, 0.95), M(0xd9c7ab, 0.95)]; for (let i = 0; i < 26; i++) { const s = 0.008 + R() * 0.02, a = R() * 6.3, u = Math.sqrt(R()); g.add(p(new THREE.DodecahedronGeometry(s, 0), mol[i % 3], Math.cos(a) * u * 0.075, s * 0.6, 0.312 + Math.sin(a) * u * 0.042, R() * 3, R() * 3, 0)); }

  /* Engel 2: kopan elektrik kablosu */
  const direk = (x, z, egik) => { const d = grup(p(silindir(0.005, 0.0065, 0.17, 12), M(0x7a5533, 0.85), 0, 0.085, 0), p(kutu(0.006, 0.006, 0.06, 0.001), M(0x7a5533, 0.85), 0, 0.155, 0)); d.position.set(x, 0, z); d.rotation.set(egik ? -0.28 : 0, 0, egik ? 0.12 : 0); g.add(d); return d; }; direk(-0.085, 0.044, false); direk(0.085, 0.044, true);
  const tel = n => { const m = p(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(n.map(a => V(...a))), 40, 0.0028, 8), M(0x12191b, 0.5)); g.add(m); }; tel([[-0.085, 0.155, 0.02], [-0.06, 0.09, 0.012], [-0.03, 0.02, 0.0], [0.0, 0.005, -0.012], [0.02, 0.006, 0.006]]); tel([[0.07, 0.15, 0.0], [0.065, 0.07, -0.004], [0.055, 0.012, 0.0], [0.035, 0.005, 0.014]]);
  const kivil = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.0045, 0), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xfff3a0 : 0x9fe8ff, toneMapped: false })); g.add(m); return m; }), kivilIsik = new THREE.PointLight(0x9fe0ff, 0, 0.35, 1.5); kivilIsik.position.set(0.027, 0.03, 0.008); g.add(kivilIsik);

  /* Engel 3: gaz kaçağı */
  g.add(p(silindir(0.008, 0.008, 0.05, 16), M(RENK.sari, 0.4), -0.42, 0.006, -0.16, 0, 0, Math.PI / 2 - 0.12), p(new THREE.TorusGeometry(0.009, 0.003, 8, 20), M(0xc93a0a, 0.5), -0.4, 0.008, -0.16, 0, Math.PI / 2, 0), p(new THREE.CircleGeometry(0.03, 24), M(0x2b2a26, 1), -0.42, 0.0012, -0.16, -Math.PI / 2));
  const duman = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 12), new THREE.MeshStandardMaterial({ color: 0xe6e08a, transparent: true, opacity: 0.4, depthWrite: false, roughness: 1 })); g.add(m); return m; });

  /* Arabalar */
  const araba = (x, z, c, d) => { const a = grup(p(kutu(0.032, 0.013, 0.064, 0.005), M(c, 0.35), 0, 0.012, 0), p(kutu(0.027, 0.012, 0.034, 0.005), M(0x23343a, 0.2), 0, 0.023, -0.003), p(kutu(0.024, 0.003, 0.028, 0.001), M(c, 0.35), 0, 0.03, -0.003), ...[-1, 1].flatMap(i => [-1, 1].map(j => p(silindir(0.007, 0.007, 0.005, 16), M(0x12191b, 0.8), i * 0.016, 0.007, j * 0.02, 0, 0, Math.PI / 2)))); a.position.set(x, 0, z); a.rotation.y = d; g.add(a); return a; };
  araba(-0.34, -0.225, 0xc93a0a, 0); araba(-0.3, -0.225, 0xf3efe4, 0); araba(-0.22, -0.225, 0x2f7d86, 0); const arabam = araba(-0.462, 0.245, RENK.sari, 0);
  /* Ağaçlar */
  const govM = M(0x7a5533, 0.9), yap = [M(0x3f8a4a, 0.9), M(0x559f4e, 0.9), M(0x2f7440, 0.9)]; const agac = (x, z, s, i) => { const a = grup(p(silindir(0.005, 0.007, 0.04, 10), govM, 0, 0.02, 0), p(new THREE.IcosahedronGeometry(0.028, 1), yap[i % 3], 0, 0.058, 0), p(new THREE.IcosahedronGeometry(0.019, 1), yap[(i + 1) % 3], 0.012, 0.08, 0.004)); a.scale.setScalar(s); a.position.set(x, 0, z); g.add(a); sallanan.push(a); a.userData.agac = true; };
  [[0.21, -0.245, 1], [0.35, -0.25, 1.15], [0.21, -0.075, 0.9], [0.355, -0.185, 0.8], [0.51, 0.16, 1], [0.51, -0.16, 1.1], [0.51, -0.37, 0.9], [-0.51, 0.1, 1], [-0.51, -0.05, 0.85], [-0.51, -0.3, 1], [0.0, -0.4, 0.8], [0.28, -0.4, 0.9], [-0.28, -0.4, 0.8], [0.51, 0.38, 0.85]].forEach(([x, z, s], i) => agac(x, z, s, i));

  /* Toplanma alanı: tabela, çadır, bekleyenler */
  const td = doku(512, 512, x => { x.fillStyle = '#f3efe4'; x.fillRect(0, 0, 512, 512); x.fillStyle = '#0b7a45'; x.fillRect(18, 18, 476, 476); x.fillStyle = '#fff'; for (const a of [45, 135, 225, 315]) { x.save(); x.translate(256, 226); x.rotate(a * Math.PI / 180); x.translate(0, -196); x.beginPath(); [[0, 74], [-40, 24], [-16, 24], [-16, -18], [16, -18], [16, 24], [40, 24]].forEach(([u, v], i) => (i ? x.lineTo(u, v) : x.moveTo(u, v))); x.fill(); x.restore(); } for (const [a, b, k] of [[196, 214, 0.8], [316, 214, 0.8], [256, 226, 1]]) { x.save(); x.translate(a, b); x.scale(k, k); x.beginPath(); x.arc(0, -58, 24, 0, 7); x.fill(); x.fillRect(-32, -30, 64, 62); x.fillRect(-19, 30, 38, 58); x.restore(); } x.font = '800 62px "Barlow Condensed", sans-serif'; x.textAlign = 'center'; x.fillText('TOPLANMA ALANI', 256, 456); });
  const tb = M(0x0b7a45, 0.6), tabela = grup(p(silindir(0.004, 0.004, 0.15, 12), krom(), 0, 0.075, -0.004), p(kutu(0.09, 0.09, 0.005, 0.001), [tb, tb, tb, tb, M(0xffffff, 0.5, 0, { map: td, emissive: 0xffffff, emissiveMap: td, emissiveIntensity: 0.25 }), tb], 0, 0.17, 0)); tabela.position.set(0.315, 0, -0.215); g.add(tabela);
  const cs = new THREE.Shape(); cs.moveTo(-0.04, 0); cs.lineTo(0, 0.052); cs.lineTo(0.04, 0); cs.closePath(); const cg = new THREE.ExtrudeGeometry(cs, { depth: 0.06, bevelEnabled: false }); const cadir = grup(p(cg, M(RENK.krem, 0.85), 0, 0, -0.03), p(new THREE.CircleGeometry(0.018, 3), M(0x4b575b, 1), 0, 0.012, 0.0305, 0, 0, Math.PI / 2)); cadir.position.set(0.245, 0.001, -0.225); cadir.rotation.y = 0.35; g.add(cadir);
  const bekleyen = [[0.235, -0.13, 0.9, 0x2f7d86, 0x23343a, 0xd8d2c4], [0.33, -0.12, -0.8, 0xc93a0a, 0x33434a, 0x1c1410], [0.3, -0.095, 3.0, 0x7a5fa8, 0x23506b, 0x6b3a1d]].map(([x, z, y, a, b, c], i) => { const k = kisiYap({ ust: a, pant: b, sac: c }); k.kok.scale.setScalar(i === 0 ? 0.45 : 0.4); k.kok.position.set(x, 0, z); k.kok.rotation.y = y; k.D.faz = i * 2; g.add(k.kok); return k; });
  const kisi = kisiYap(); kisi.kok.scale.setScalar(0.42); g.add(kisi.kok);

  /* Yol çizgisi, kavşak noktaları, engel işaretleri */
  const cm = new THREE.MeshBasicMaterial({ color: RENK.turuncu, toneMapped: false }), cizgi = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.004, 0.016), cm); m.visible = false; g.add(m); return m; }), nokta = Array.from({ length: 15 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.005, 28), cm); m.visible = false; g.add(m); return m; });
  const hm = new THREE.MeshBasicMaterial({ color: RENK.sari, transparent: true, opacity: 0.95, toneMapped: false, depthWrite: false }), hedefler = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.017, 0.025, 36), hm); m.rotation.x = -Math.PI / 2; m.visible = false; g.add(m); return m; });
  const xd = doku(128, 128, x => { x.fillStyle = '#c2380a'; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 15; x.lineCap = 'round'; x.beginPath(); x.moveTo(42, 42); x.lineTo(86, 86); x.moveTo(86, 42); x.lineTo(42, 86); x.stroke(); }), carpi = {}; for (const [k, q] of Object.entries({ hasar: V(0, 0.1, 0.33), kablo: V(0.02, 0.09, 0.01), gaz: V(-0.42, 0.13, -0.16), O: V(-0.28, 0.08, -0.13) })) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: xd, depthTest: false, toneMapped: false })); s.scale.setScalar(0.055); s.position.copy(q); s.renderOrder = 5; s.visible = false; g.add(s); carpi[k] = s; }
  /* Artçıda apartmandan düşen parçalar */
  const tugla = Array.from({ length: 9 }, (_, i) => { const m = p(kutu(0.014, 0.01, 0.02, 0.001), mol[i % 3]); m.visible = false; g.add(m); return m; });

  const canli = (saat, dt) => {
    const c = Math.sin(saat * 7) * Math.sin(saat * 3.1) > 0.1; kivilIsik.intensity = c ? 0.25 + Math.random() * 0.3 : 0; kivil.forEach((m, i) => { const t = (saat * 2.6 + i * 0.37) % 1; m.visible = c; m.position.set(0.027 + Math.cos(i * 2.4) * t * 0.035, 0.008 + t * 0.055 - t * t * 0.05, 0.01 + Math.sin(i * 2.4) * t * 0.035); m.scale.setScalar(1 - t * 0.8); });
    duman.forEach((m, i) => { const t = (saat * 0.28 + i / 8) % 1; m.position.set(-0.42 + Math.sin(i * 2 + saat * 0.8) * 0.014 * (1 + t), 0.015 + t * 0.12, -0.16 + Math.cos(i * 3 + saat * 0.6) * 0.014 * (1 + t)); m.scale.setScalar(0.35 + t * 1.1); m.material.opacity = 0.5 * Math.sin(t * Math.PI); });
    bekleyen.forEach((k, i) => { k.kok.rotation.z = Math.sin(saat * 1.4 + i * 2) * 0.03; k.guncelle(); });
  };
  return { g, sallanan, hasarli, arabam, bekleyen, kisi, cizgi, nokta, hedefler, carpi, tugla, tabela, canli };
}
