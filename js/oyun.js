// Her kartın oyunu bu sınıftan türer. Animasyonlar oyuna aittir: kart değişince ya da kaybolunca durur, sıfırlanınca iptal olur.
import * as THREE from 'three';
export const AZ = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const Y = { cik: t => 1 - (1 - t) ** 3, gir: t => t ** 3, ic: t => t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, yay: t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2, duz: t => t };
export const kar = (a, b, t) => a + (b - a) * t;
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const IK = { kapat: svg('M6 6l12 12M18 6L6 18'), tik: svg('M5 12.5l4.5 4.5L19 7.5'), geri: svg('M9 7l-5 5 5 5M4 12h10a5.5 5.5 0 010 11h-2'), sesVar: svg('M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 010 6M18 6.5a8 8 0 010 11'), sesYok: svg('M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5') };

export class Oyun {
  constructor(bilgi, ortam) {
    Object.assign(this, bilgi); this.o = ortam; this.grup = new THREE.Group(); this.animler = new Set(); this.girdi = false; this.siddet = 0; this.don = 0; this.hiz = 0; this.uzak = 1; this.tepe = 0;
    this.ui = document.createElement('div'); this.ui.hidden = true; this.yaprak = document.createElement('section'); this.yaprak.className = 'yaprak'; this.yaprak.hidden = true; this.yaprak.setAttribute('aria-live', 'polite'); this.ui.append(this.yaprak); document.body.append(this.ui);
    this.yaprak.addEventListener('click', e => { const i = e.target.closest('[data-is]'); if (i) this.eylem(i.dataset.is, i); });
  }
  anim(sure, fn, e = Y.cik) { return new Promise(r => { this.animler.add({ t: 0, sure: AZ ? Math.min(sure, 0.15) : sure, fn, e, r }); }); }
  bekle(s) { return new Promise(r => { this.animler.add({ t: 0, sure: s, fn() {}, e: Y.duz, r }); }); }
  tik(dt) { for (const a of [...this.animler]) { a.t += dt; const t = Math.min(1, a.t / a.sure); a.fn(a.e(t), t); if (t >= 1) { this.animler.delete(a); a.r(); } } }
  yaprakAc(h, sinif = '') { this.yaprak.innerHTML = h; this.yaprak.className = 'yaprak ' + sinif; this.yaprak.hidden = false; this.yaprak.style.animation = 'none'; this.yaprak.offsetWidth; this.yaprak.style.animation = ''; if (this.o.aktif() === this && this.o.oynaniyor()) this.yaprak.querySelector('.esit,.ana')?.focus({ preventScroll: true }); }
  yaprakKapat() { this.yaprak.hidden = true; }
  sonucHtml(dogru, baslik, metin, dugme, is = 'devam') { return `<div class="sonuc ${dogru ? 'dogru' : 'yanlis'}">${dogru ? IK.tik : IK.kapat}<h2>${baslik}</h2></div><p>${metin}</p><button class="ana" data-is="${is}">${dugme}</button>`; }
  liste(anahtar, maddeler) { let v = []; try { v = JSON.parse(localStorage.getItem(anahtar) || '[]'); } catch {} return `<div class="liste" data-anahtar="${anahtar}">${maddeler.map(([id, ad]) => `<label><input type="checkbox" value="${id}" ${v.includes(id) ? 'checked' : ''}><span>${ad}</span></label>`).join('')}</div>`; }
  // Alt sınıfların doldurduğu yer
  puanlar() { return []; } ipucu() { return ''; } kare() {} sec() {} tus() {} eylem() {} sifirla() { this.animler.clear(); this.yaprakKapat(); } async gir() {}
}
addEventListener('change', e => { const l = e.target.closest?.('.liste'); if (l) try { localStorage.setItem(l.dataset.anahtar, JSON.stringify([...l.querySelectorAll('input:checked')].map(i => i.value))); } catch {} });
