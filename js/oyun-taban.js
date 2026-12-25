// Odada geçen oyunların ortak davranışı: odayı çevirme, karakteri yürütme, etiketleri yerleştirme.
import * as THREE from 'three';
import { SX, AZ_ } from './fizik.js';
import { Oyun, Y, V3 } from './oyun.js';
export const karistir = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export class OdaTabani extends Oyun {
  kaydir(da) { this.don = THREE.MathUtils.clamp(this.don + da * 0.6, -1.2, 0.35); return true; }
  tus(k) { if (k === 'ArrowLeft') this.hiz = -2; else if (k === 'ArrowRight') this.hiz = 2; }
  poz(b, sure = 0.3) { const D = this.R.kisi.D; if (D.b === b && D.t === 1) return this.bekle(0.01); D.a = D.b; D.b = b; D.t = 0; return this.anim(sure, t => { D.t = t; }, Y.ic); }
  async yuru(noktalar, hiz = 0.62, durus = 'kos') {
    const k = this.R.kisi, D = k.D; this.poz(durus, 0.18); this.anim(0.15, t => { D.yuru = t; });
    for (const n of noktalar) { const a = k.kok.position.clone(), L = a.distanceTo(n); if (L < 0.005) continue; const y0 = k.kok.rotation.y; let f = Math.atan2(n.x - a.x, n.z - a.z) - y0; f = Math.atan2(Math.sin(f), Math.cos(f)); this.anim(0.16, t => { k.kok.rotation.y = y0 + f * t; }); await this.anim(Math.max(0.18, L / hiz), t => { k.kok.position.lerpVectors(a, n, t); }, Y.duz); }
    await this.anim(0.12, t => { D.yuru = 1 - t; });
  }
  don2(h, sure = 0.25) { const k = this.R.kisi.kok, y0 = k.rotation.y; let f = h - y0; f = Math.atan2(Math.sin(f), Math.cos(f)); return this.anim(sure, t => { k.rotation.y = y0 + f * t; }); }
  dondur(v) { document.body.classList.toggle('dondu', v); }
  etiketYerlestir() {
    if (!this.yerler.length) return; const kutular = [];
    this.yerler.forEach((id, i) => { const [x, y] = this.o.izdusum(this.R.g.localToWorld(this.yerNokta(id))); const b = this.dugme[i], w = b.offsetWidth, h = b.offsetHeight; kutular.push({ b, x: THREE.MathUtils.clamp(x, w / 2 + 8, innerWidth - w / 2 - 8), y: THREE.MathUtils.clamp(y, 84 + h, innerHeight - 90), w, h }); });
    kutular.sort((a, b) => b.y - a.y).forEach((k, i) => { for (let tur = 0; tur < 3; tur++) for (const o of kutular.slice(0, i)) if (Math.abs(o.x - k.x) < (o.w + k.w) / 2 + 6 && Math.abs(o.y - k.y) < (o.h + k.h) / 2 + 3) k.y = o.y - (o.h + k.h) / 2 - 6; k.b.style.transform = `translate(${k.x - k.w / 2}px,${k.y - k.h}px)`; });
  }
  // Arkasından bakılan duvarı gizle (kartın etrafında dolaşanlar için)
  duvarGizle(kamera) { this.o.dunyaKonum(kamera, this.kp ??= V3(0, 0, 0)); this.R.g.worldToLocal(this.kp); this.R.arka.visible = this.kp.z > AZ_ - 0.01; this.R.sol.visible = this.kp.x > SX - 0.01; }
}
