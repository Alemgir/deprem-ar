// Kart 3'ün yatak odası. Her tehlikenin hem gevşek hem sabitlenmiş hali var.
import * as THREE from 'three';
import { M, p, kutu, silindir, krom, doku, RENK } from './modeller.js';
import { duvar, catlakDoku, grup } from './oda.js';
import { cisimYap, fizikYap, EN, BOY, YUKSEK, SX, AZ_ } from './fizik.js';
import { kisiYap } from './kisi.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function yatakOdasiYap() {
  const g = new THREE.Group(), cisimler = [], cisim = cisimYap(cisimler);
  /* Zemin, duvarlar */
  const zd = doku(1024, 800, (x, w, h) => { const t = ['#8f6242', '#99694a', '#87593a', '#a0714f']; for (let j = 0; j < 12; j++) for (let i = -1; i < 5; i++) { x.fillStyle = t[(i * 3 + j * 5 + 12) % 4]; const k = i * 240 + (j % 2) * 120; x.fillRect(k, j * 67, 238, 65); x.fillStyle = '#5a37201f'; for (let q = 0; q < 4; q++) x.fillRect(k + 8, j * 67 + 8 + q * 14, 220, 2); } });
  const ust = p(new THREE.PlaneGeometry(EN, BOY), M(0xffffff, 0.6, 0, { map: zd, envMapIntensity: 0.5 }), 0, 0.0006, 0, -Math.PI / 2); ust.castShadow = false; g.add(p(kutu(EN + 0.04, 0.03, BOY + 0.04, 0.008), M(0x5d3f29, 0.8), 0, -0.0155, 0), ust);
  const boya = M(0xeccb93, 0.9), kesik = M(RENK.krem, 0.8), beyaz = M(0xffffff, 0.42), KX = 0.86, KW = 0.15, KH = 0.33, PX = 0.24, PY = 0.17, PW = 0.32, PH = 0.24;
  const arka = new THREE.Group(); arka.position.set(SX, 0, AZ_); arka.add(p(duvar(EN, [KX, 0, KW, KH]), [boya, kesik]), p(kutu(KX, 0.024, 0.008, 0.002), kesik, KX / 2, 0.012, 0.004)); g.add(arka);
  const sol = new THREE.Group(); sol.position.set(SX, 0, -AZ_); sol.rotation.y = Math.PI / 2; sol.add(p(duvar(BOY, [PX, PY, PW, PH]), [boya, kesik]), p(kutu(BOY, 0.024, 0.008, 0.002), kesik, BOY / 2, 0.012, 0.004)); g.add(sol);
  for (const y of [0, PH]) sol.add(p(kutu(PW + 0.03, 0.014, 0.03, 0.003), beyaz, PX + PW / 2, PY + y, 0)); for (const x of [0, PW]) sol.add(p(kutu(0.014, PH, 0.03, 0.003), beyaz, PX + x, PY + PH / 2, 0)); sol.add(p(kutu(0.01, PH, 0.02, 0.002), beyaz, PX + PW / 2, PY + PH / 2, -0.008), p(kutu(PW, 0.01, 0.02, 0.002), beyaz, PX + PW / 2, PY + PH / 2, -0.008));
  const cam = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshPhysicalMaterial({ color: 0xa9e2ee, roughness: 0.05, transparent: true, opacity: 0.42, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false })); cam.position.set(PX + PW / 2, PY + PH / 2, -0.008); sol.add(cam);
  const perde = [0, 1].map(i => { const n = new THREE.PlaneGeometry(0.07, PH + 0.06, 14, 1), a = n.attributes.position; for (let k = 0; k < a.count; k++) a.setZ(k, Math.sin(a.getX(k) * 200) * 0.007); n.computeVertexNormals(); n.translate(0, -(PH + 0.06) / 2, 0); const m = p(n, M(0x2f7d86, 0.9, 0, { side: THREE.DoubleSide })); m.position.set(PX + (i ? PW + 0.012 : -0.012), PY + PH + 0.035, 0.03); sol.add(m); return m; });
  sol.add(p(silindir(0.005, 0.005, PW + 0.14, 12), krom(), PX + PW / 2, PY + PH + 0.037, 0.03, 0, 0, Math.PI / 2));
  const catlak = [[arka, 0.63, 0.33, 0.3, 77], [sol, 0.68, 0.26, 0.32, 4093]].map(([d, x, y, s, t]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: catlakDoku(t), transparent: true, opacity: 0, depthWrite: false })); m.position.set(x, y, 0.0015); d.add(m); return m; });
  /* Kapı */
  const kx = SX + KX, kapi = new THREE.Group(); kapi.position.set(kx + KW, 0, AZ_ - 0.004); kapi.add(p(kutu(KW - 0.006, KH - 0.006, 0.014, 0.003), M(0xf3efe4, 0.5), -KW / 2, KH / 2, 0), p(kutu(KW - 0.05, 0.1, 0.004, 0.002), M(0xdcd5c2, 0.6), -KW / 2, 0.24, 0.0075), p(kutu(KW - 0.05, 0.12, 0.004, 0.002), M(0xdcd5c2, 0.6), -KW / 2, 0.095, 0.0075), p(new THREE.SphereGeometry(0.0085, 16, 12), krom(), -KW + 0.022, 0.16, 0.014)); g.add(kapi);
  for (const x of [0, KW]) arka.add(p(kutu(0.014, KH + 0.012, 0.034, 0.003), beyaz, KX + x, KH / 2, -0.008)); arka.add(p(kutu(KW + 0.03, 0.014, 0.034, 0.003), beyaz, KX + KW / 2, KH + 0.004, -0.008));

  /* Halı */
  const hd = doku(512, 512, x => { x.fillStyle = '#2f7d86'; x.beginPath(); x.arc(256, 256, 256, 0, 7); x.fill(); for (const [r, c] of [[214, '#f3efe4'], [196, '#2f7d86'], [120, '#ffcf3f'], [104, '#2f7d86'], [46, '#ff5a1f']]) { x.fillStyle = c; x.beginPath(); x.arc(256, 256, r, 0, 7); x.fill(); } });
  const hali = p(silindir(0.17, 0.17, 0.005, 64), [M(0x276a73), M(0xffffff, 0.95, 0, { map: hd }), M(0x276a73)], 0.13, 0.003, 0.08); hali.castShadow = false; g.add(hali);

  /* Yatak: başı pencerenin altında */
  const yatak = new THREE.Group(), ah = M(0xb9793f, 0.55), YW = 0.42, YD = 0.22, YY = 0.088; yatak.position.set(SX + 0.012 + YW / 2, 0, 0);
  const yd = doku(512, 256, x => { x.fillStyle = '#e8553a'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#f3efe4'; for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { x.beginPath(); x.arc(30 + i * 57 + (j % 2) * 28, 26 + j * 52, 8, 0, 7); x.fill(); } });
  const yorgan = M(0xffffff, 0.92, 0, { map: yd }), yk = M(0xe8553a, 0.92);
  yatak.add(p(kutu(YW, 0.035, YD, 0.008), ah, 0, 0.035, 0), p(kutu(0.018, 0.15, YD + 0.012, 0.006), ah, -YW / 2 + 0.009, 0.075, 0), p(kutu(0.016, 0.075, YD + 0.012, 0.006), ah, YW / 2 - 0.008, 0.0375, 0), p(kutu(YW - 0.04, 0.036, YD - 0.012, 0.014), M(0xfaf7ee, 0.9), 0, 0.064, 0), p(new THREE.BoxGeometry(0.25, 0.034, YD - 0.002), [yk, yk, yorgan, yk, yk, yk], 0.062, 0.071, 0), p(kutu(0.022, 0.037, YD, 0.006), M(0xfaf7ee, 0.9), -0.068, 0.0715, 0));
  const yastik = p(new THREE.SphereGeometry(0.05, 28, 18), M(0xffffff, 0.9), -0.14, 0.09, 0); yastik.scale.set(0.75, 0.32, 1.5); yatak.add(yastik); g.add(yatak);

  /* Gardırop: dönme ekseni ön alt kenar */
  const DW = 0.22, DH = 0.4, DD = 0.12, dolap = new THREE.Group(), dg = M(0x3f6f8f, 0.55), dk = M(0x4d83a6, 0.5); dolap.position.set(-0.31, 0, AZ_ + DD + 0.008);
  dolap.add(p(kutu(DW, DH, DD - 0.006, 0.006), dg, 0, DH / 2, -DD / 2 - 0.003)); for (const s of [-1, 1]) dolap.add(p(kutu(DW / 2 - 0.008, DH - 0.03, 0.01, 0.004), dk, s * DW / 4, DH / 2 + 0.006, 0), p(kutu(DW / 2 - 0.045, 0.13, 0.004, 0.002), dg, s * DW / 4, 0.3, 0.0055), p(kutu(DW / 2 - 0.045, 0.17, 0.004, 0.002), dg, s * DW / 4, 0.12, 0.0055), p(kutu(0.006, 0.05, 0.01, 0.003), krom(), s * 0.014, 0.21, 0.009));
  g.add(dolap);
  const demir = M(RENK.sari, 0.35, 0.3), kose = grup(...[-1, 1].flatMap(s => [p(kutu(0.022, 0.006, 0.06, 0.002), demir, s * 0.075, DH + 0.004, -DD + 0.03), p(kutu(0.022, 0.05, 0.006, 0.002), demir, s * 0.075, DH + 0.026, -DD + 0.001), p(new THREE.SphereGeometry(0.0045, 12, 8), krom(), s * 0.075, DH + 0.008, -DD + 0.045), p(new THREE.SphereGeometry(0.0045, 12, 8), krom(), s * 0.075, DH + 0.04, -DD + 0.006)])); dolap.add(kose);
  const bd = M(0x14424a, 0.6), kay = M(0x8fd0d8, 0.6), bavul = grup(p(kutu(0.13, 0.066, 0.086, 0.014), bd), p(kutu(0.012, 0.069, 0.089, 0.004), kay, -0.038, 0, 0), p(kutu(0.012, 0.069, 0.089, 0.004), kay, 0.038, 0, 0), p(new THREE.TorusGeometry(0.018, 0.0045, 8, 20, Math.PI), M(RENK.krem, 0.5), 0, 0.002, 0.044, Math.PI / 2)); bavul.position.set(-0.31, DH + 0.036, dolap.position.z - 0.052); g.add(bavul);

  /* Alçak şifonyer, televizyon, ayna */
  const SW = 0.27, SH = 0.13, SDd = 0.11, sifon = new THREE.Group(); sifon.position.set(0.09, 0, AZ_ + SDd / 2 + 0.004); sifon.add(p(kutu(SW, SH - 0.012, SDd, 0.005), ah, 0, SH / 2 + 0.006, 0)); for (const x of [-1, 1]) for (const y of [0.044, 0.096]) sifon.add(p(kutu(SW / 2 - 0.012, 0.045, 0.006, 0.002), M(0xd0935a, 0.5), x * SW / 4, y, SDd / 2), p(new THREE.SphereGeometry(0.006, 14, 10), krom(), x * SW / 4, y, SDd / 2 + 0.006)); g.add(sifon);
  const td = doku(384, 216, x => { const q = x.createLinearGradient(0, 0, 384, 216); q.addColorStop(0, '#1f6f7a'); q.addColorStop(1, '#0b2429'); x.fillStyle = q; x.fillRect(0, 0, 384, 216); x.fillStyle = '#ffcf3f'; x.beginPath(); x.arc(290, 70, 26, 0, 7); x.fill(); x.fillStyle = '#ff8a4a'; x.beginPath(); x.moveTo(0, 216); x.lineTo(110, 100); x.lineTo(180, 168); x.lineTo(240, 120); x.lineTo(384, 216); x.fill(); });
  const tk = M(0x12191b, 0.35), tv = grup(p(kutu(0.2, 0.116, 0.012, 0.004), tk, 0, 0.072, 0), p(new THREE.PlaneGeometry(0.188, 0.104), new THREE.MeshBasicMaterial({ map: td }), 0, 0.072, 0.0063), p(kutu(0.02, 0.02, 0.01, 0.002), tk, 0, 0.012, -0.002), p(kutu(0.09, 0.006, 0.05, 0.002), tk, 0, 0.003, 0)); tv.children.forEach(c => { c.position.y -= 0.06; }); tv.position.set(0.09, SH + 0.061, AZ_ + 0.062); g.add(tv);
  const kayis = grup(...[-1, 1].flatMap(s => [p(kutu(0.012, 0.122, 0.003, 0.001), demir, s * 0.07, 0.012, 0.009), p(kutu(0.012, 0.004, 0.06, 0.001), demir, s * 0.07, 0.073, -0.02)])); tv.add(kayis);
  const ayna = grup(p(silindir(0.052, 0.052, 0.008, 48), M(0xb88a3a, 0.35, 0.8), 0, 0, 0, Math.PI / 2), p(silindir(0.044, 0.044, 0.003, 48), new THREE.MeshPhysicalMaterial({ color: 0xdff4f8, roughness: 0.04, metalness: 0.9, envMapIntensity: 2 }), 0, 0, 0.0045, Math.PI / 2)); ayna.scale.setScalar(1.05); ayna.position.set(0.09, 0.4, AZ_ + 0.008); g.add(ayna);
  const kanca = grup(p(new THREE.TorusGeometry(0.011, 0.003, 10, 24), demir, 0, 0, 0.006), p(silindir(0.008, 0.008, 0.006, 20), krom(), 0, 0.012, 0.003, Math.PI / 2)); kanca.position.set(0.09, 0.4 + 0.058, AZ_ + 0.002); g.add(kanca);

  /* Kapının önündeki koliler */
  const kt = M(0xd0a067, 0.85), bant = M(RENK.krem, 0.6), koliYap = (s, r) => { const k = grup(p(kutu(s, s, s, 0.004), kt), p(kutu(s * 0.2, s + 0.002, s + 0.002, 0.002), bant)); k.rotation.y = r; return k; };
  const koli = [[0.12, 0.1], [0.1, -0.2], [0.075, 0.35]].map(([s, r]) => koliYap(s, r)); koli[0].position.set(0.42, 0.061, -0.3); koli[1].position.set(0.41, 0.172, -0.3); koli[2].position.set(0.32, 0.038, -0.24); koli.forEach(k => g.add(k));

  /* Zararsız eşyalar: ayıcık ve puf */
  const at = M(0xa8713f, 0.95), ac = M(0xe2bd8a, 0.95), top = (r, m, x, y, z) => p(new THREE.SphereGeometry(r, 22, 16), m, x, y, z), ayi = grup(top(0.03, at, 0, 0.028, 0), top(0.02, ac, 0, 0.028, 0.014), top(0.026, at, 0, 0.072, 0), top(0.011, ac, 0, 0.067, 0.02), top(0.004, tk, 0, 0.071, 0.031), top(0.003, tk, -0.009, 0.078, 0.022), top(0.003, tk, 0.009, 0.078, 0.022), ...[-1, 1].flatMap(s => [top(0.01, at, s * 0.02, 0.094, 0), top(0.013, at, s * 0.02, 0.012, 0.025), top(0.011, at, s * 0.031, 0.04, 0.008)])); ayi.position.set(0.19, 0.006, 0.03); ayi.rotation.y = -0.35; g.add(ayi);
  const puf = grup(p(new THREE.SphereGeometry(0.066, 36, 20), M(RENK.sari, 0.95), 0, 0.036, 0), p(new THREE.TorusGeometry(0.062, 0.004, 8, 48), M(0xd9960f, 0.9), 0, 0.036, 0, Math.PI / 2)); puf.scale.y = 0.72; puf.position.set(0.25, 0, 0.28); g.add(puf);

  /* Cam ve ayna kırıkları */
  let r = 1313; const R = () => (r = r * 16807 % 2147483647) / 2147483647, cm = new THREE.MeshPhysicalMaterial({ color: 0xc9f1f8, roughness: 0.05, transparent: true, opacity: 0.85, clearcoat: 1, side: THREE.DoubleSide });
  const kirikYap = (n, yer) => Array.from({ length: n }, (_, i) => { const s = 0.015 + R() * 0.022, q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([-s, -s * 0.7, 0, s * (0.5 + R()), -s * 0.4, 0, s * (R() - 0.5), s * 1.2, 0], 3)); q.computeVertexNormals(); const m = new THREE.Mesh(q, cm); m.castShadow = true; yer(m); m.scale.setScalar(0.0001); g.add(m); return cisim(m, 0.002 + i * 0.00012, V(0, 0, 1)); });
  const camK = kirikYap(26, m => { m.position.set(SX + 0.012, PY + 0.02 + R() * (PH - 0.04), -AZ_ - PX - 0.02 - R() * (PW - 0.04)); m.rotation.y = Math.PI / 2; }), aynaK = kirikYap(10, m => m.position.set(0.09, 0.02, -0.2));

  /* Dokunma kutuları */
  const vur = {}, kutuVur = (id, ata, w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false })); m.position.set(x, y, z); m.userData.nesne = id; ata.add(m); vur[id] = m; };
  kutuVur('dolap', dolap, DW, DH, DD, 0, DH / 2, -DD / 2); kutuVur('bavul', bavul, 0.15, 0.09, 0.11, 0, 0.005, 0); kutuVur('tv', tv, 0.21, 0.13, 0.05, 0, 0.005, 0.01); kutuVur('ayna', ayna, 0.12, 0.12, 0.04, 0, 0, 0); kutuVur('yatak', yatak, YW, 0.11, YD, 0, 0.055, 0); kutuVur('koli', koli[0], 0.2, 0.24, 0.16, -0.02, 0.05, 0.02);
  kutuVur('sifon', sifon, SW, SH, SDd, 0, SH / 2, 0); kutuVur('ayi', ayi, 0.09, 0.12, 0.08, 0, 0.05, 0.005); kutuVur('puf', puf, 0.14, 0.1, 0.14, 0, 0.045, 0); kutuVur('hali', g, 0.3, 0.008, 0.3, 0.13, 0.004, 0.08);
  const kisi = kisiYap(); g.add(kisi.kok);
  const O = { g, arka, sol, cam, perde, kapi, catlak, yatak, dolap, kose, kayis, kanca, camK, aynaK, kisi, cisimler, vur, yatakZ: 0, bavul: cisim(bavul, 0.033), tv: cisim(tv, 0.007, V(0, 0, 1)), ayna: cisim(ayna, 0.005, V(0, 0, 1)), koli: koli.map((k, i) => cisim(k, [0.06, 0.05, 0.0375][i])) };
  Object.assign(O, fizikYap(cisimler, m => { const q = m.position; if (Math.abs(q.x - yatak.position.x) < YW / 2 && Math.abs(q.z - yatak.position.z) < YD / 2 && q.y > YY - 0.02) return YY + 0.003; if (Math.abs(q.x - 0.09) < SW / 2 && q.z < AZ_ + SDd && q.y > SH - 0.02) return SH; return 0.001; }));
  return O;
}
