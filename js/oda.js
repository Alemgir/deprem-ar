// Deprem odası: duvarlar, eşyalar ve basit düşme fiziği. y yukarı, z izleyiciye doğru. Birim: kart genişliği = 1.
import * as THREE from 'three';
import { M, p, kutu, silindir, torna, krom, doku, cantaYap, RENK } from './modeller.js';
import { kisiYap } from './kisi.js';
import { cisimYap, fizikYap } from './fizik.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
import { EN, BOY, YUKSEK, SX, AZ_ } from './fizik.js';
export { EN, BOY, YUKSEK, SX, AZ_ };
export const grup = (...c) => { const g = new THREE.Group(); g.add(...c); return g; };

export function duvar(en, delik) { // delikli duvar, iç yüzü z=0'da
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(en, 0); s.lineTo(en, YUKSEK); s.lineTo(0, YUKSEK); s.closePath();
  const h = new THREE.Path(), [x, y, w, b] = delik; h.moveTo(x, y); h.lineTo(x, y + b); h.lineTo(x + w, y + b); h.lineTo(x + w, y); h.closePath(); s.holes.push(h);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: false }); g.translate(0, 0, -0.022); return g;
}
export const catlakDoku = (tohum) => doku(512, 512, x => {
  let r = tohum; const R = () => (r = r * 16807 % 2147483647) / 2147483647; x.lineCap = 'round';
  const dal = (a, b, yon, kalin, n) => { x.beginPath(); x.moveTo(a, b); for (let i = 0; i < n; i++) { yon += (R() - 0.5) * 1.1; a += Math.cos(yon) * 26; b += Math.sin(yon) * 26; x.lineTo(a, b); if (R() < 0.28 && kalin > 2) { x.lineWidth = kalin; x.strokeStyle = '#3d4a48'; x.stroke(); dal(a, b, yon + (R() < 0.5 ? 0.9 : -0.9), kalin * 0.55, 6); x.beginPath(); x.moveTo(a, b); } } x.lineWidth = kalin; x.strokeStyle = '#3d4a48'; x.stroke(); };
  dal(40, 20, 0.9, 8, 17);
});

export function odaYap() {
  const g = new THREE.Group(), cisimler = [];
  const cisim = cisimYap(cisimler);

  /* Zemin ve duvarlar */
  const parke = doku(1024, 800, (x, w, h) => { const t = ['#c99a62', '#c08f57', '#d1a46d', '#b98850', '#cb9c66']; for (let j = 0; j < 10; j++) for (let i = -1; i < 4; i++) { x.fillStyle = t[(i * 3 + j * 7 + 15) % 5]; const k = i * 300 + (j % 3) * 100; x.fillRect(k, j * 80, 298, 78); x.fillStyle = '#7b532522'; for (let q = 0; q < 5; q++) x.fillRect(k + 10, j * 80 + 9 + q * 14, 270, 2); } });
  const alt = M(0x7d5a36, 0.8); const zemin = p(kutu(EN + 0.04, 0.03, BOY + 0.04, 0.008), alt, 0, -0.0155, 0); const ustZ = p(new THREE.PlaneGeometry(EN, BOY), M(0xffffff, 0.62, 0, { map: parke, envMapIntensity: 0.5 }), 0, 0.0006, 0, -Math.PI / 2); ustZ.castShadow = false; g.add(zemin, ustZ);
  const boya = M(0x9fc4bd, 0.9), kesik = M(RENK.krem, 0.8), supurge = M(RENK.krem, 0.6);
  const arka = new THREE.Group(); arka.position.set(SX, 0, AZ_); const KX = 0.86, KW = 0.15, KH = 0.33; // kapı boşluğu
  arka.add(p(duvar(EN, [KX, 0, KW, KH]), [boya, kesik]), p(kutu(KX, 0.024, 0.008, 0.002), supurge, KX / 2, 0.012, 0.004)); g.add(arka);
  const sol = new THREE.Group(); sol.position.set(SX, 0, -AZ_); sol.rotation.y = Math.PI / 2; const PX = 0.24, PY = 0.15, PW = 0.32, PH = 0.25;
  sol.add(p(duvar(BOY, [PX, PY, PW, PH]), [boya, kesik]), p(kutu(BOY, 0.024, 0.008, 0.002), supurge, BOY / 2, 0.012, 0.004)); g.add(sol);
  /* Pencere */
  const dog = M(0xffffff, 0.4); sol.add(p(kutu(PW + 0.03, 0.014, 0.03, 0.003), dog, PX + PW / 2, PY, 0), p(kutu(PW + 0.03, 0.014, 0.03, 0.003), dog, PX + PW / 2, PY + PH, 0), p(kutu(0.014, PH, 0.03, 0.003), dog, PX, PY + PH / 2, 0), p(kutu(0.014, PH, 0.03, 0.003), dog, PX + PW, PY + PH / 2, 0), p(kutu(0.01, PH, 0.02, 0.002), dog, PX + PW / 2, PY + PH / 2, -0.008), p(kutu(PW + 0.07, 0.01, 0.055, 0.003), dog, PX + PW / 2, PY - 0.01, 0.022));
  const cam = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshPhysicalMaterial({ color: 0xa9e2ee, roughness: 0.05, transparent: true, opacity: 0.42, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false })); cam.position.set(PX + PW / 2, PY + PH / 2, -0.008); sol.add(cam);
  const perde = [0, 1].map(i => { const n = new THREE.PlaneGeometry(0.075, PH + 0.09, 14, 1), a = n.attributes.position; for (let k = 0; k < a.count; k++) a.setZ(k, Math.sin(a.getX(k) * 190) * 0.007); n.computeVertexNormals(); const m = p(n, M(RENK.turuncu, 0.9, 0, { side: THREE.DoubleSide })); m.geometry.translate(0, -(PH + 0.09) / 2, 0); m.position.set(PX + (i ? PW + 0.012 : -0.012), PY + PH + 0.05, 0.03); sol.add(m); return m; });
  sol.add(p(silindir(0.005, 0.005, PW + 0.15, 12), krom(), PX + PW / 2, PY + PH + 0.052, 0.03, 0, 0, Math.PI / 2));
  const kirik = []; { let r = 77; const R = () => (r = r * 16807 % 2147483647) / 2147483647; const cm = new THREE.MeshPhysicalMaterial({ color: 0xc9f1f8, roughness: 0.05, transparent: true, opacity: 0.8, clearcoat: 1, side: THREE.DoubleSide });
    for (let i = 0; i < 28; i++) { const s = 0.018 + R() * 0.026, n = new THREE.BufferGeometry(); n.setAttribute('position', new THREE.Float32BufferAttribute([-s, -s * 0.7, 0, s * (0.5 + R()), -s * 0.4, 0, s * (R() - 0.5), s * 1.2, 0], 3)); n.computeVertexNormals(); const m = new THREE.Mesh(n, cm); m.castShadow = true; m.position.set(SX + 0.012, PY + 0.02 + R() * (PH - 0.04), -AZ_ - PX - 0.02 - R() * (PW - 0.04)); m.rotation.y = Math.PI / 2; m.scale.setScalar(0.0001); g.add(m); kirik.push(cisim(m, 0.002 + i * 0.00012, V(0, 0, 1), { cam: true })); } }
  /* Kapı ve merdiven sahanlığı */
  const kx = SX + KX, kapi = new THREE.Group(); kapi.position.set(kx + KW, 0, AZ_ - 0.004); kapi.add(p(kutu(KW - 0.006, KH - 0.006, 0.014, 0.003), M(0x8a5a34, 0.55), -KW / 2, KH / 2, 0), p(kutu(KW - 0.05, 0.1, 0.004, 0.002), M(0x744a29, 0.6), -KW / 2, 0.24, 0.0075), p(kutu(KW - 0.05, 0.12, 0.004, 0.002), M(0x744a29, 0.6), -KW / 2, 0.095, 0.0075), p(new THREE.SphereGeometry(0.0085, 16, 12), krom(), -KW + 0.022, 0.16, 0.014)); kapi.rotation.y = -0.35; g.add(kapi);
  for (const x of [0, KW]) arka.add(p(kutu(0.014, KH + 0.012, 0.034, 0.003), dog, KX + x, KH / 2, -0.008)); arka.add(p(kutu(KW + 0.03, 0.014, 0.034, 0.003), dog, KX + KW / 2, KH + 0.004, -0.008));
  for (let i = 0; i < 4; i++) g.add(p(kutu(KW + 0.02, 0.022, 0.045, 0.003), M(0x71878a, 0.8), kx + KW / 2, -0.012 - i * 0.004 + 0, AZ_ - 0.045 - i * 0.046));
  /* Çatlaklar */
  const catlak = [[arka, 0.5, 0.3, 0.34, 31], [sol, 0.66, 0.27, 0.34, 907]].map(([d, x, y, s, t]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: catlakDoku(t), transparent: true, opacity: 0, depthWrite: false })); m.position.set(x, y, 0.0015); d.add(m); return m; });

  /* Halı */
  const hali = doku(768, 512, (x, w, h) => { x.fillStyle = '#14424a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffcf3f'; x.lineWidth = 10; x.strokeRect(34, 34, w - 68, h - 68); x.strokeStyle = '#f3efe4'; x.lineWidth = 4; x.strokeRect(58, 58, w - 116, h - 116); x.fillStyle = '#ff5a1f'; for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { x.save(); x.translate(144 + i * 120, 146 + j * 110); x.rotate(Math.PI / 4); x.fillRect(-22, -22, 44, 44); x.fillStyle = '#ffcf3f'; x.fillRect(-8, -8, 16, 16); x.fillStyle = '#ff5a1f'; x.restore(); } });
  const hl = p(new THREE.BoxGeometry(0.54, 0.005, 0.36), [M(0x14424a), M(0x14424a), M(0xffffff, 0.95, 0, { map: hali }), M(0x14424a), M(0x14424a), M(0x14424a)], 0.12, 0.003, 0.1); hl.castShadow = false; g.add(hl);

  /* Masa: tabla, altına girilince saydamlaşır */
  const ms = { x: 0.14, z: 0.09, w: 0.38, d: 0.25, y: 0.19 }, mt = M(0xe0a052, 0.5, 0, { transparent: true }), bt = M(0xc4843c, 0.55);
  const masa = new THREE.Group(); masa.position.set(ms.x, 0, ms.z); const tabla = p(kutu(ms.w, 0.02, ms.d, 0.006), mt, 0, ms.y, 0); masa.add(tabla);
  for (const x of [-1, 1]) for (const z of [-1, 1]) masa.add(p(kutu(0.024, ms.y - 0.01, 0.024, 0.004), bt, x * (ms.w / 2 - 0.024), (ms.y - 0.01) / 2, z * (ms.d / 2 - 0.022)));
  g.add(masa);
  const bardak = p(torna([[0, 0], [0.013, 0], [0.016, 0.034], [0.0135, 0.034], [0.011, 0.004], [0, 0.004]]), M(RENK.turuncu, 0.3)); bardak.position.set(ms.x + 0.12, ms.y + 0.01, ms.z + 0.05); g.add(bardak);
  const tabak = p(torna([[0, 0], [0.026, 0], [0.042, 0.01], [0.04, 0.012], [0.025, 0.004], [0, 0.004]]), M(RENK.krem, 0.3)); tabak.position.set(ms.x - 0.08, ms.y + 0.01, ms.z - 0.02); g.add(tabak);

  /* Kitaplık */
  const dolap = new THREE.Group(), DW = 0.21, DH = 0.4, DD = 0.1; dolap.position.set(-0.3, 0, AZ_ + DD + 0.01); // dönme ekseni: ön alt kenar
  const ah = M(0x6d4526, 0.6), ic = M(0x54331a, 0.8); dolap.add(p(kutu(0.012, DH, DD, 0.003), ah, -DW / 2, DH / 2, -DD / 2), p(kutu(0.012, DH, DD, 0.003), ah, DW / 2, DH / 2, -DD / 2), p(kutu(DW, DH, 0.008, 0.002), ic, 0, DH / 2, -DD + 0.004));
  const raf = [0.012, 0.14, 0.265, DH - 0.006]; raf.forEach(y => dolap.add(p(kutu(DW, 0.012, DD, 0.003), ah, 0, y, -DD / 2))); g.add(dolap);
  const renk = [0xc93a0a, 0x1f6f7a, 0xffcf3f, 0xf3efe4, 0x3d5a80, 0x7a9e59, 0xb8536b]; const kitap = [];
  raf.slice(0, 3).forEach((y, k) => { let x = -DW / 2 + 0.018; for (let i = 0; i < (k === 1 ? 5 : 6); i++) { const w = 0.017 + ((i * 7 + k * 3) % 4) * 0.003, h = 0.078 + ((i * 5 + k) % 4) * 0.008; const m = p(kutu(w, h, 0.066, 0.002), M(renk[(i * 2 + k * 3) % 7], 0.65), -0.3 + x + w / 2, y + 0.006 + h / 2, dolap.position.z - DD / 2 + 0.008); m.add(p(kutu(w * 0.72, h - 0.008, 0.064, 0.001), M(0xf5f0df, 0.9), 0, 0, 0.002)); g.add(m); kitap.push(cisim(m, w / 2, V(1, 0, 0), { kitap: true, sira: k })); x += w + 0.003; } });
  const kure = grup(p(new THREE.SphereGeometry(0.026, 28, 20), M(0x2f7d86, 0.35)), p(new THREE.TorusGeometry(0.03, 0.0022, 8, 40), krom(), 0, 0, 0, 0, 0.4, 0), p(silindir(0.017, 0.02, 0.007, 24), ah, 0, -0.034, 0)); kure.position.set(-0.24, DH + 0.038, dolap.position.z - DD / 2); g.add(kure);

  /* Koltuk, tablo, saksı */
  const km = M(0x2f7d86, 0.85), k2 = M(0x276a73, 0.85), koltuk = new THREE.Group(); koltuk.position.set(-0.03, 0, AZ_ + 0.085);
  koltuk.add(p(kutu(0.25, 0.05, 0.13, 0.014), k2, 0, 0.045, 0), p(kutu(0.115, 0.03, 0.12, 0.012), km, -0.056, 0.08, 0.008), p(kutu(0.115, 0.03, 0.12, 0.012), km, 0.056, 0.08, 0.008), p(kutu(0.25, 0.13, 0.04, 0.016), km, 0, 0.115, -0.05), p(kutu(0.034, 0.1, 0.13, 0.014), k2, -0.125, 0.07, 0), p(kutu(0.034, 0.1, 0.13, 0.014), k2, 0.125, 0.07, 0), p(kutu(0.066, 0.058, 0.022, 0.011), M(RENK.sari, 0.9), -0.07, 0.118, -0.012, -0.3, 0, 0.15)); g.add(koltuk);
  const tb = doku(384, 288, x => { x.fillStyle = '#f7d9a8'; x.fillRect(0, 0, 384, 288); x.fillStyle = '#ff8a4a'; x.beginPath(); x.arc(270, 110, 44, 0, 7); x.fill(); x.fillStyle = '#2f7d86'; x.beginPath(); x.moveTo(0, 230); x.lineTo(110, 90); x.lineTo(200, 200); x.lineTo(262, 150); x.lineTo(384, 250); x.lineTo(384, 288); x.lineTo(0, 288); x.fill(); x.fillStyle = '#14424a'; x.fillRect(0, 246, 384, 42); });
  const cer = M(0x0b2429, 0.5), tablo = p(kutu(0.15, 0.112, 0.01, 0.002), [cer, cer, cer, cer, M(0xffffff, 0.6, 0, { map: tb }), cer], -0.03, 0.34, AZ_ + 0.008); g.add(tablo);
  const saksi = grup(p(torna([[0, -0.03], [0.02, -0.03], [0.028, 0.022], [0.031, 0.022], [0.031, 0.03], [0.024, 0.03], [0, 0.022]]), M(0xd9693a, 0.8))); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, y = p(new THREE.SphereGeometry(0.02, 12, 10), M(i % 2 ? 0x4f8f4a : 0x69a857, 0.8), Math.cos(a) * 0.017, 0.055 + (i % 3) * 0.015, Math.sin(a) * 0.017); y.scale.set(0.45, 1.5, 0.45); y.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); saksi.add(y); } saksi.position.set(-0.45, 0.03, 0.3); g.add(saksi);

  /* Avize: tavan kirişinden sarkan sarkaç */
  const kiris = p(kutu(0.03, 0.026, 0.52, 0.004), M(0xd9d2c0, 0.8), ms.x, YUKSEK - 0.013, AZ_ + 0.26); arka.attach(kiris); g.add(arka);
  const kablo = p(silindir(0.0024, 0.0024, 1, 8), M(0x16262a, 0.7)); g.add(kablo);
  const ampulM = new THREE.MeshBasicMaterial({ color: 0xfff1c4 }); const avize = grup(p(torna([[0.012, 0.03], [0.016, 0.03], [0.036, 0.008], [0.056, -0.022], [0.053, -0.022], [0.033, 0.006], [0.012, 0.026]]), M(RENK.sari, 0.4, 0, { side: THREE.DoubleSide })), p(new THREE.SphereGeometry(0.018, 20, 16), ampulM, 0, -0.008, 0)); g.add(avize);
  const isik = new THREE.PointLight(0xffd9a0, 0.5, 1.1, 1.6); isik.position.y = -0.04; avize.add(isik);

  /* Çanta (birinci karttan) ve karakter */
  const canta = cantaYap(); canta.scale.setScalar(0.2); canta.position.set(0.3, 0, AZ_ + 0.045); canta.traverse(o => { if (o.isMesh) o.castShadow = false; }); g.add(canta);
  const kisi = kisiYap(); g.add(kisi.kok);

  const O = { g, arka, sol, zemin, cam, perde, kirik, kapi, catlak, masa, tabla, ms, dolap, kitap, koltuk, kablo, avize, isik, ampulM, canta, kisi, cisimler,
    bardak: cisim(bardak, 0.015, V(1, 0, 0), { masaustu: true }), tabak: cisim(tabak, 0.003, V(0, 1, 0), { masaustu: true }), kure: cisim(kure, 0.026), tablo: cisim(tablo, 0.006, V(0, 0, 1)), saksi: cisim(saksi, 0.028, V(1, 0, 0)), avizeC: cisim(avize, 0.03, V(1, 0, 0)) };

  Object.assign(O, fizikYap(cisimler, m => masa.visible && masa.scale.x > 0.9 && Math.abs(m.position.x - ms.x) < ms.w / 2 && Math.abs(m.position.z - ms.z) < ms.d / 2 && m.position.y > ms.y - 0.01 ? ms.y + 0.01 : 0.001));
  return O;
}
