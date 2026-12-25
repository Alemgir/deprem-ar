// Kart 5: Mini Quiz. Her cevap binaya bir kat ekler; doğruysa sağlam, yanlışsa zayıf. Sonra bina sarsma masasında sınanır.
import * as THREE from 'three';
import { kuleYap, KATH, KATSAY, MASAY } from './kule.js';
import { SORULAR, KONU } from './sorular.js';
import { ses, titres } from './ses.js';
import { AZ, Y, kar, V3 } from './oyun.js';
import { OdaTabani, karistir } from './oyun-taban.js';
const DON0 = -0.35;

export class QuizOyunu extends OdaTabani {
  constructor(ortam) {
    super({ no: 5, ad: 'Mini Quiz', kart: 'assets/kart-5.png', baslik: 'Bilginle<br><em>bina</em> kur', alt: 'Sekiz soru, sekiz kat. Sonra binanı sarsıntıyla sına.' }, ortam);
    this.R = kuleYap(); this.oda = new THREE.Group(); this.oda.add(this.R.g); this.oda.scale.setScalar(1.22); this.grup.add(this.oda); this.yerler = []; this.sorulan = new Set(); this.sifirla();
  }
  sifirla() {
    super.sifirla(); Object.assign(this, { sorular: [], sonuc: Array(KATSAY).fill(undefined), asama: 'giris', siddet: 0, siddetH: 0, z: 0, don: DON0, hiz: 0, sahteDon: 0, uzak: 1.06, cevap: null, aktifSoru: null }); const R = this.R;
    R.katlar.forEach(k => { k.k.visible = false; k.yerinde = false; k.ezil(0); k.egX = k.egZ = 0; }); R.bayrak.visible = false; R.temizle(); R.masaKay(0); R.kancaGit(0.16, R.KANCA, 0.1, false); Object.assign(R.kisi.D, { a: 'ayakta', b: 'ayakta', t: 1, yuru: 0 });
    // Giriş ekranında örnek bina görünsün; oyun başlayınca kaldırılır
    ['tehlike', 'alan', 'tatbikat', 'canta', 'tehlike', 'alan'].forEach((k, i) => { R.katlar[i].kur(k, false); R.katlar[i].k.visible = R.katlar[i].yerinde = true; }); this.o.ilerleme();
  }
  kaydir(da) { this.don += da * 0.8; return true; }
  puanlar() { return this.sonuc; }
  ipucu() { return this.asama === 'sarsinti' ? 'Sarsma masası çalışıyor' : ''; }

  kare(dt, saat, { surukle, giris }) {
    const R = this.R, K = R.kisi; if (!surukle) { this.kaydir(this.hiz * dt); this.hiz *= Math.exp(-dt * 3); }
    this.sahteDon = giris && !AZ ? Math.sin(saat * 0.4) * 0.3 : this.sahteDon * Math.exp(-dt * 4); this.oda.rotation.y = this.don + this.sahteDon;
    this.siddet += (this.siddetH - this.siddet) * (1 - Math.exp(-dt * 3)); this.z += dt; const s = this.siddet * (AZ ? 0.15 : 1), z = this.z, n = t => Math.sin(t * 13) * 0.55 + Math.sin(t * 21 + 1.3) * 0.3 + Math.sin(t * 34 + 2.1) * 0.15;
    const mx = n(z) * 0.032 * s; R.masaKay(mx);
    // Katlar alttan üste dizilir; üst katlar gecikerek ve daha çok sallanır, zayıf katlar daha çok kayar
    let x = mx, y = MASAY, ex = 0, ez = 0; for (let i = 0; i < KATSAY; i++) { const k = R.katlar[i]; if (!k.yerinde) continue; const o = (n(z - 0.02 * (i + 1)) * 0.0042 + Math.sin(z * 9) * 0.0016) * s * (k.zayif ? 2.4 : 1); x += o; k.k.position.set(x - Math.sin(ez) * 0.02 * i, y, Math.sin(ex) * 0.02 * i); ex += k.egX * k.cok; ez += k.egZ * k.cok - o * 0.7; k.k.rotation.set(ex, 0, ez); y += k.yuk(); }
    this.tepeY = y; if (R.bayrak.visible) { R.bayrak.position.set(x, y, 0); R.bayrak.rotation.z = ez; }
    R.canli(dt, saat); K.guncelle();
  }

  /* ───────── Vinç ───────── */
  async katKoy(i, konu, zayif) {
    const R = this.R, k = R.katlar[i], h = R.kancaYer.clone(), D = R.DEPO, Z = 0.14, ust = R.KANCA + 0.02, hedef = MASAY + i * KATH, ask = KATH + 0.046; k.kur(konu, zayif); k.ezil(0); k.egX = k.egZ = 0; k.yerinde = false; k.k.rotation.set(0, 0, 0); k.k.position.set(D - 0.04, 0, Z); k.k.visible = true;
    this.anim(0.3, t => k.k.scale.setScalar(Math.max(0.001, t)), Y.yay); await this.anim(0.4, t => R.kancaGit(kar(h.x, D - 0.04, t), kar(h.y, ask, t), kar(h.z, Z, t), false), Y.ic);
    const tasi = (x, y, z) => { R.kancaGit(x, y, z, true); k.k.position.set(x, y - ask, z); }; ses.gicir();
    await this.anim(0.4, t => tasi(D - 0.04, kar(ask, ust, t), Z), Y.ic); await this.anim(0.5, t => { tasi(kar(D - 0.04, 0, t), ust, kar(Z, 0, t)); k.k.rotation.z = Math.sin(t * Math.PI) * 0.09; }, Y.ic);
    await this.anim(0.35, t => tasi(0, kar(ust, hedef + ask, t), 0), Y.gir); k.yerinde = true; ses.dus(); titres(18); if (zayif) R.dagit(hedef + 0.01, 3, 0); this.anim(0.35, t => R.kancaGit(kar(0, 0.16, t), kar(hedef + ask, R.KANCA, t), kar(0, 0.1, t), false), Y.ic);
  }

  /* ───────── Akış ───────── */
  sor(html, sinif) { return new Promise(r => { this.cevap = v => { this.cevap = null; r(v); }; this.yaprakAc(html, sinif); }); }
  soruSor(q) { this.aktifSoru = q; this.sira = karistir([0, 1, 2]); return this.sor(`<h2>${q.soru}</h2><div class="dizi">${this.sira.map(k => `<button class="esit" data-is="c${k}">${q.sec[k]}</button>`).join('')}</div>`); }
  eylem(i, el) { if (i === 'tekrar') { this.sifirla(); this.gir(); return; } if (el.disabled || !this.cevap) return; this.cevap(i[0] === 'c' ? +i[1] : i); }
  sorulariSec() { // her konudan iki soru, önce daha önce çıkmamış olanlar
    const l = []; for (const k in KONU) { let h = SORULAR.filter(q => q.konu === k); const yeni = h.filter(q => !this.sorulan.has(q.id)); if (yeni.length < 2) h.forEach(q => this.sorulan.delete(q.id)); else h = yeni; l.push(karistir(h).slice(0, 2)); }
    const s = [...karistir(l.map(x => x[0])), ...karistir(l.map(x => x[1]))]; s.forEach(q => this.sorulan.add(q.id)); return s;
  }
  async gir() {
    const R = this.R; this.sorular = this.sorulariSec(); R.katlar.forEach(k => { k.k.visible = k.yerinde = false; }); this.anim(0.8, t => this.grup.scale.setScalar(Math.max(0.001, t)), Y.yay); await this.bekle(0.7);
    await this.sor(`<h2>Bu bina senin bilgin</h2><p>Doğru cevap sağlam kat ekler, yanlış cevap zayıf kat. Sekiz kattan sonra masa sallanacak.</p><button class="ana" data-is="basla">Başla</button>`); this.asama = 'soru'; this.uzak = 0.94;
    for (let i = 0; i < KATSAY; i++) {
      const q = this.sorular[i], c = await this.soruSor(q), d = c === 0; this.sonuc[i] = d; this.o.ilerleme(); if (d) { ses.dogru(); titres(25); } else { ses.yanlis(); titres([30, 40, 30]); }
      const vinc = this.katKoy(i, q.konu, !d); await this.sor(this.sonucHtml(d, d ? 'Sağlam kat' : 'Zayıf kat', (d ? '' : `Doğrusu: <b>${q.sec[0]}</b>. `) + q.neden, i < KATSAY - 1 ? 'Sıradaki soru' : 'Binayı sına')); if (i === KATSAY - 1) this.yaprakKapat(); await vinc;
    }
    await this.sars();
  }
  async sars() {
    const R = this.R; this.yaprakKapat(); this.asama = 'sarsinti'; this.uzak = 0.8; await this.bekle(0.3); this.siddetH = 1; titres([80, 40, 120, 40, 160, 40, 200]); this.poz('korku', 0.3); await this.bekle(1.3);
    const zayif = R.katlar.map((k, i) => [k, i]).filter(([k]) => k.zayif);
    for (const [k, i] of zayif) { k.egX = (i % 2 ? 1 : -1) * 0.022; k.egZ = (i % 3 - 1) * 0.03 + 0.008; R.dagit(k.k.position.y + 0.02, 7, 5); ses.kopma(); ses.cat(1); titres(60); await this.anim(0.3, t => k.ezil(t), Y.gir); ses.dus(); await this.bekle(0.28); }
    await this.bekle(zayif.length ? 0.6 : 1.8); this.siddetH = 0; await this.bekle(1.1); this.poz('ayakta', 0.3); this.uzak = 1.06;
    if (!zayif.length) return this.bitis();
    this.asama = 'onar'; const sg = KATSAY - zayif.length; await this.sor(`<h2>${zayif.length === KATSAY ? 'Bütün katlar ezildi' : `${zayif.length} zayıf kat ezildi`}</h2><p>${sg ? `Doğru cevapladığın ${sg} kat sağlam kaldı. ` : ''}Yanlışlarını düzelt, binayı onar.</p><button class="ana" data-is="onar">Onarmaya başla</button>`);
    for (const [k, i] of zayif) await this.onar(k, i); this.yaprakKapat(); R.temizle(); await this.bekle(0.3); await this.sars();
  }
  async onar(k, i) {
    const q = this.sorular[i]; let soz = this.soruSor(q); for (;;) { const c = await soz; if (c === 0) break; ses.yanlis(); titres([30, 40, 30]); const b = this.yaprak.querySelector(`[data-is=c${c}]`); b.disabled = true; soz = new Promise(r => { this.cevap = v => { this.cevap = null; r(v); }; }); this.yaprak.querySelector('.esit:not(:disabled)')?.focus({ preventScroll: true }); }
    this.yaprak.querySelector('[data-is=c0]').classList.add('oldu'); ses.dogru(); titres(25); ses.matkap(); await this.anim(0.55, t => k.ezil(1 - t), Y.ic); k.egX = k.egZ = 0; k.kur(q.konu, false); await this.anim(0.3, t => k.cap.scale.setScalar(Math.max(0.01, t)), Y.yay); await this.bekle(0.25);
  }
  async bitis() {
    const R = this.R; this.asama = 'bitti'; R.bayrak.visible = true; ses.bitti(); titres([20, 40, 20, 40, 60]); await this.anim(0.5, t => R.bayrak.scale.setScalar(Math.max(0.01, t)), Y.yay); const n = V3(0, this.tepeY + 0.05, 0).applyMatrix4(this.oda.matrix); this.o.patlat(n.x, n.y, n.z, 90, 1.1); await this.bekle(0.9);
    const d = this.sonuc.filter(Boolean).length, konu = Object.entries(KONU).map(([k, ad]) => { const l = this.sorular.map((q, i) => q.konu === k ? this.sonuc[i] : null).filter(v => v !== null), t = l.filter(Boolean).length; return `<li class="${t === l.length ? 'iyi' : ''}">${ad}: ${t}/${l.length}</li>`; }).join('');
    this.yaprakAc(`<h2 class="buyuk">${d === KATSAY ? 'Binan ilk sarsıntıda ayakta kaldı' : `İlk seferde ${d}/${KATSAY} doğru`}</h2><p>${d === KATSAY ? 'Sekiz sorunun sekizini de bildin.' : 'Onardığın bina sarsıntıya dayandı. Kırmızı konuların kartına yeniden bak.'}</p><ul>${konu}</ul><button class="ana" data-is="tekrar">Yeni sorularla oyna</button>`, 'uzun');
  }
}
