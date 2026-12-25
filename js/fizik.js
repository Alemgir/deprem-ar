// Odalar için basit düşme fiziği. Oda ölçüleri de burada: birim = kart genişliği.
import * as THREE from 'three';
export const EN = 1.04, BOY = 0.8, YUKSEK = 0.5, SX = -EN / 2, AZ_ = -BOY / 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// r: yerde yatarken yarı kalınlık, ince: yatınca yukarı bakan yerel eksen
export const cisimYap = liste => (m, r, ince = V(0, 1, 0), ek = {}) => { const c = { m, r, ince, v: V(0, 0, 0), w: V(0, 0, 0), serbest: false, yerde: false, p0: m.position.clone(), q0: m.quaternion.clone(), s0: m.scale.x, ...ek }; liste.push(c); return c; };
export function fizikYap(cisimler, yuzey) { // yuzey(mesh): altındaki yüzeyin yüksekliği
  const e = V(0, 0, 0), qd = new THREE.Quaternion(), birim = new THREE.Quaternion();
  // Yerçekimi, zemine çarpma ve düz yatma
  const fizik = (dt, sars) => { let vurus = 0; for (const c of cisimler) { if (!c.serbest) continue; const m = c.m;
    const yer = yuzey(m) + c.r;
    if (m.position.y > yer + 0.001 || c.v.y > 0) { c.v.y -= 2.3 * dt; c.yerde = false; }
    m.position.addScaledVector(c.v, dt); const w = c.w.length(); if (w > 0.01) m.quaternion.premultiply(qd.setFromAxisAngle(e.copy(c.w).divideScalar(w), w * dt));
    if (m.position.y <= yer) { m.position.y = yer; if (c.v.y < -0.25) vurus = Math.max(vurus, -c.v.y); c.v.y = c.v.y < -0.3 ? -c.v.y * 0.24 : 0; c.v.x *= 0.7; c.v.z *= 0.7; c.w.multiplyScalar(0.55); c.yerde = true; }
    if (c.yerde) { e.copy(c.ince).applyQuaternion(m.quaternion); qd.setFromUnitVectors(e, V(0, e.y < 0 ? -1 : 1, 0)); m.quaternion.premultiply(birim.identity().slerp(qd, 1 - Math.exp(-dt * 12))); if (sars > 0.3) { c.v.x += (Math.random() - 0.5) * sars * 0.06; c.v.z += (Math.random() - 0.5) * sars * 0.06; } }
    m.position.x = Math.max(SX + 0.02, Math.min(-SX - 0.02, m.position.x)); m.position.z = Math.max(AZ_ + 0.02, Math.min(-AZ_ - 0.02, m.position.z)); } return vurus; };
  const birak = (c, vx = 0, vy = 0, vz = 0, don = 6) => { if (c.serbest) return; c.serbest = true; c.v.set(vx, vy, vz); c.w.set((Math.random() - 0.5) * don, (Math.random() - 0.5) * don, (Math.random() - 0.5) * don); };
  return { fizik, birak };
}
