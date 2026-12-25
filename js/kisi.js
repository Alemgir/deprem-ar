// Eklemli karakter. Gövde ve bacaklar açıyla, kollar iki kemikli ters kinematikle (el hedefi) hareket eder.
import * as THREE from 'three';
import { M, p, kutu, RENK } from './modeller.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UST = 0.05, ALT = 0.05, YUK = V(0, 1, 0);
// y: kalça yüksekliği, z: kalça kayması, g: gövde, b: baş, u: üst bacak, d: diz (sol, sağ)
export const POZ = {
  ayakta: { y: 0.1, z: 0, g: 0, b: 0, u0: 0, u1: 0, d0: 0, d1: 0 },
  kos: { y: 0.097, z: 0, g: 0.24, b: -0.12, u0: 0, u1: 0, d0: 0.25, d1: 0.25 },
  egil: { y: 0.072, z: 0, g: 1.0, b: -0.6, u0: -0.75, u1: -0.75, d0: 1.25, d1: 1.25 },
  cok: { y: 0.062, z: 0, g: 1.22, b: -0.75, u0: 0, u1: 0, d0: 1.5, d1: 1.5 },
  kapan: { y: 0.05, z: 0, g: 1.36, b: 0.12, u0: -0.72, u1: -0.72, d0: 2.22, d1: 2.22 },
  korku: { y: 0.09, z: -0.01, g: -0.2, b: 0.1, u0: -0.3, u1: 0.2, d0: 0.5, d1: 0.35 },
  tokez: { y: 0.082, z: 0.02, g: 0.95, b: -0.5, u0: -0.85, u1: 0.55, d0: 0.7, d1: 0.8 },
};
export function kisiYap(renk = {}) {
  const kok = new THREE.Group(), ten = M(0xf0bd92, 0.55), ust = M(renk.ust ?? RENK.sari, 0.7), pant = M(renk.pant ?? 0x23506b, 0.8), sac = M(renk.sac ?? 0x3a2318, 0.75), ayk = M(RENK.krem, 0.5), koyu = M(0x16262a, 0.5);
  const kapsul = (r, h, m) => p(new THREE.CapsuleGeometry(r, h, 8, 18), m);
  const kalca = new THREE.Group(); kok.add(kalca);
  const bacak = [-1, 1].map(s => {
    const u = new THREE.Group(); u.position.x = s * 0.02; kalca.add(u); const a = kapsul(0.0165, 0.034, pant); a.position.y = -0.022; u.add(a);
    const d = new THREE.Group(); d.position.y = -0.046; u.add(d); const b = kapsul(0.0145, 0.026, pant); b.position.y = -0.019; d.add(b, p(kutu(0.029, 0.018, 0.046, 0.008), ayk, 0, -0.044, 0.007)); return { u, d };
  });
  const govde = new THREE.Group(); kalca.add(govde);
  const tors = kapsul(0.034, 0.04, ust); tors.scale.z = 0.8; tors.position.y = 0.042; govde.add(tors, p(kutu(0.069, 0.011, 0.056, 0.005), M(RENK.turuncu, 0.7), 0, 0.04, 0));
  const bas = new THREE.Group(); bas.position.y = 0.082; govde.add(bas);
  bas.add(p(new THREE.SphereGeometry(0.043, 32, 24), ten, 0, 0.038, 0));
  const kep = p(new THREE.SphereGeometry(0.0462, 32, 20, 0, 7, 0, 1.72), sac, 0, 0.041, -0.003, -0.5); bas.add(kep, p(new THREE.SphereGeometry(0.017, 18, 14), sac, 0.012, 0.085, 0.004));
  for (const s of [-1, 1]) { const g = p(new THREE.SphereGeometry(0.0052, 14, 12), koyu, s * 0.0155, 0.035, 0.0405); g.scale.y = 1.35; g.castShadow = false; bas.add(g, p(new THREE.SphereGeometry(0.009, 14, 10), ten, s * 0.043, 0.035, 0)); }
  const agiz = p(new THREE.TorusGeometry(0.0085, 0.0018, 8, 18, Math.PI), M(0x8f3b2c, 0.6), 0, 0.0235, 0.0405, 0, 0, Math.PI); agiz.castShadow = false; bas.add(agiz);
  const sirt = new THREE.Group(); govde.add(sirt);
  const kol = [-1, 1].map(s => { const a = kapsul(0.0128, UST, ust), b = kapsul(0.0108, ALT, ten), e = p(new THREE.SphereGeometry(0.0145, 18, 14), ten); kok.add(a, b, e); return { s, a, b, e }; });

  const D = { a: 'ayakta', b: 'ayakta', t: 1, faz: 0, yuru: 0, tut: 0, tutNokta: V(0, 0, 0) };
  const omuz = V(0, 0, 0), hedef = V(0, 0, 0), h2 = V(0, 0, 0), dirsek = V(0, 0, 0), yon = V(0, 0, 0), kutup = V(0, 0, 0), q = new THREE.Quaternion();
  const yerel = (g, v) => { let o = g; while (o !== kok) { o.updateMatrix(); v.applyMatrix4(o.matrix); o = o.parent; } return v; };
  const el = (poz, s, c) => {
    if (poz === 'ayakta' || poz === 'kos') return c.set(omuz.x + s * 0.018, omuz.y - 0.088, omuz.z + 0.012 + Math.sin(D.faz + (s > 0 ? 0 : Math.PI)) * 0.05 * D.yuru);
    if (poz === 'egil') return c.set(omuz.x + s * 0.01, omuz.y - 0.05, omuz.z + 0.05);
    if (poz === 'cok') return c.set(s * 0.044, 0.014, omuz.z + 0.012);
    if (poz === 'korku') return c.set(s * 0.02, omuz.y + 0.035, omuz.z + 0.075);
    if (poz === 'tokez') return c.set(s * 0.06, omuz.y - 0.02, omuz.z + 0.09);
    return yerel(bas, c.set(s * 0.017, 0.034, -0.05)); // kapan: eller ensede
  };
  const cubuk = (m, u, v) => { m.position.addVectors(u, v).multiplyScalar(0.5); yon.subVectors(v, u); const L = yon.length() || 1e-4; m.quaternion.setFromUnitVectors(YUK, yon.divideScalar(L)); m.scale.y = L / UST; };
  function guncelle() {
    const A = POZ[D.a], B = POZ[D.b], k = n => A[n] + (B[n] - A[n]) * D.t, sal = Math.sin(D.faz) * 0.75 * D.yuru;
    kalca.position.set(0, k('y') + Math.abs(Math.cos(D.faz)) * 0.008 * D.yuru, k('z')); govde.rotation.x = k('g'); bas.rotation.x = k('b');
    bacak.forEach(({ u, d }, i) => { const s = i ? -sal : sal; u.rotation.x = k('u' + i) + s; d.rotation.x = k('d' + i) + Math.max(0, s) * 0.9; });
    for (const { s, a, b, e } of kol) {
      yerel(govde, omuz.set(s * 0.036, 0.066, 0)); el(D.a, s, hedef); el(D.b, s, h2); hedef.lerp(h2, D.t);
      if (s > 0 && D.tut > 0) hedef.lerp(D.tutNokta, D.tut);
      yon.subVectors(hedef, omuz); let L = yon.length(); const enc = (UST + ALT) * 1.12; if (L > enc) { yon.multiplyScalar(enc / L); L = enc; hedef.addVectors(omuz, yon); } yon.divideScalar(L || 1);
      const n = Math.min(L, (UST + ALT) * 0.999), x = n / 2, y = Math.sqrt(Math.max(0, UST * UST - x * x)); kutup.set(s * 1.0, 0.25, -0.35).addScaledVector(yon, -kutup.dot(yon)).normalize();
      dirsek.copy(omuz).addScaledVector(yon, L / 2).addScaledVector(kutup, y); cubuk(a, omuz, dirsek); cubuk(b, dirsek, hedef); e.position.copy(hedef);
    }
  }
  guncelle();
  return { kok, D, guncelle, sirt, bas };
}
