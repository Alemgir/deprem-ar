// Kart 1: Deprem Çantası. On eşya, on karar.
import * as THREE from 'three';
import { cantaYap, esyaYap } from './modeller.js';
import { ESYALAR } from './esyalar.js';
import { ses, titres } from './ses.js';
import { Oyun, AZ, Y, kar, V3, IK } from './oyun.js';
const HALKA = 0.55, HALKA_Y = 0.15;

export class CantaOyunu extends Oyun {
  constructor(ortam) {
    super({ no: 1, ad: 'Deprem Çantası', kart: 'assets/kart-1.png', baslik: 'Çantanı<br>sarsıntıdan<br><em>önce</em> hazırla', alt: 'On eşya, on karar. Hangisi deprem çantana girer, hangisi evde kalır?' }, ortam);
    this.canta = cantaYap(); this.canta.scale.setScalar(1.06); this.halka = new THREE.Group(); this.grup.add(this.canta, this.halka); this.sifirla();
  }
  sifirla() {
    super.sifirla(); this.halka.clear(); this.esyalar = {}; Object.assign(this, { sonuc: {}, secili: null, mesgul: false, bitti: false, devamBekler: false, kapak: 0, hiz: 0, kalan: ESYALAR.map(e => e.id) });
    this.kalan.forEach((id, i) => { const g = esyaYap(id), a = i / this.kalan.length * Math.PI * 2; Object.assign(g.userData, { aci: a, aciHedef: a, faz: i * 1.7, halkada: true, olcek: 1 }); this.esyalar[id] = g; this.halka.add(g); });
    this.canta.position.y = 0; this.canta.rotation.y = 0; this.canta.scale.setScalar(1.06); this.o.ilerleme();
  }
  puanlar() { const v = Object.values(this.sonuc); return ESYALAR.map((_, i) => v[i]); }
  ipucu() { return this.kalan.length ? 'Bir eşyaya dokun. Çevirmek için kaydır.' : ''; }
  dizil() { const n = this.kalan.length; if (!n) return; const bas = this.esyalar[this.kalan[0]].userData.aciHedef; this.kalan.forEach((id, i) => { let h = bas + i / n * Math.PI * 2; const u = this.esyalar[id].userData; while (h - u.aci > Math.PI) h -= Math.PI * 2; while (h - u.aci < -Math.PI) h += Math.PI * 2; u.aciHedef = h; }); }
  kaydir(da) { if (!this.secili) { this.don += da; return true; } }
  kare(dt, saat, { surukle, giris }) {
    if (!surukle) { this.hiz *= Math.exp(-dt * 2.4); const oto = this.secili || AZ ? 0 : giris ? 0.22 : 0.07; this.don += (this.hiz + oto) * dt; }
    for (const id in this.esyalar) {
      const g = this.esyalar[id], u = g.userData; u.aci += (u.aciHedef - u.aci) * (1 - Math.exp(-dt * 5));
      if (u.halkada) { const a = u.aci + this.don, on = (Math.cos(a) + 1) / 2; g.position.set(Math.sin(a) * HALKA, HALKA_Y + (AZ ? 0 : Math.sin(saat * 1.5 + u.faz) * 0.013), Math.cos(a) * HALKA); const s = (0.98 + on * 0.24) * (this.secili ? 0.8 : 1); u.olcek += (s - u.olcek) * (1 - Math.exp(-dt * 8)); g.scale.setScalar(u.olcek); u.model.rotation.y = a * 0.35 + Math.sin(saat * 0.7 + u.faz) * 0.3; }
      else if (id === this.secili) { u.bak = (u.bak || 0) + dt; const h = AZ ? 0.3 : Math.sin(u.bak * 1.1) * 0.75; u.model.rotation.y += (h - u.model.rotation.y) * (1 - Math.exp(-dt * 7)); }
      u.model.userData.alev?.forEach((f, i) => f.scale.set(1 + Math.sin(saat * 17 + i) * 0.07, 1 + Math.sin(saat * 13 + i * 2) * 0.12, 1));
    }
    this.canta.userData.kapak.rotation.x = -this.kapak * 1.95;
  }
  sec(isin) { if (this.mesgul || this.secili || this.bitti) return; const v = isin.intersectObjects(this.kalan.map(id => this.esyalar[id].userData.vur))[0]; if (v) this.al(v.object.userData.esya); }
  tus(k) { if (this.bitti) return; const on = id => Math.cos(this.esyalar[id].userData.aci + this.don); if (k === 'ArrowLeft') this.hiz = -2.2; else if (k === 'ArrowRight') this.hiz = 2.2; else if (k === 'Enter' && !this.mesgul && !this.secili && this.kalan.length) this.al([...this.kalan].sort((a, b) => on(b) - on(a))[0]); else if (k === 'Escape' && this.secili && !this.mesgul && !(this.secili in this.sonuc)) this.vazgec(); }
  eylem(i) { if (i === 'koy') this.karar(true); else if (i === 'birak') this.karar(false); else if (i === 'vazgec' && !this.mesgul) this.vazgec(); else if (i === 'devam') this.devam(); else if (i === 'tekrar') { this.sifirla(); this.gir(); } }
  ucur(g, hedef, olcek, sure, tepe = 0.12, e = Y.ic) { const a = g.position.clone(), s = g.scale.x; return this.anim(sure, t => { g.position.lerpVectors(a, hedef, t); g.position.y += Math.sin(Math.PI * Math.min(1, Math.max(0, t))) * tepe; g.scale.setScalar(Math.max(0.0001, kar(s, olcek, t))); }, e); }
  async al(id) {
    this.mesgul = true; this.secili = id; this.hiz = 0; ses.dokun(); titres(12); const g = this.esyalar[id], e = ESYALAR.find(x => x.id === id); g.userData.halkada = false; g.userData.bak = 0; g.userData.model.rotation.y %= Math.PI * 2;
    this.yaprakAc(`<button class="kapat" data-is="vazgec" aria-label="Geri bırak">${IK.kapat}</button><h2>${e.ad}</h2><p>${e.tanim}</p><div class="ikili"><button class="esit" data-is="koy">Çantaya koy</button><button class="esit" data-is="birak">Dışarıda bırak</button></div>`);
    await this.ucur(g, V3(0, 0.38, 0.52), 1.9, 0.5, 0.06, Y.cik); this.mesgul = false;
  }
  async vazgec() { this.mesgul = true; const g = this.esyalar[this.secili], a = g.userData.aci + this.don; this.yaprakKapat(); await this.ucur(g, V3(Math.sin(a) * HALKA, HALKA_Y, Math.cos(a) * HALKA), 1, 0.35); g.userData.halkada = true; g.userData.olcek = 1; this.secili = null; this.mesgul = false; }
  async karar(koy) {
    if (this.mesgul || !this.secili) return; this.mesgul = true; const id = this.secili, g = this.esyalar[id], e = ESYALAR.find(x => x.id === id), dogru = koy === e.canta, canta = this.canta;
    this.sonuc[id] = dogru; dogru ? ses.dogru() : ses.yanlis(); titres(dogru ? 25 : [30, 50, 30]); this.o.ilerleme();
    this.yaprakAc(this.sonucHtml(dogru, dogru ? 'Doğru karar' : e.canta ? 'Çantaya girmeliydi' : 'Dışarıda kalmalıydı', e.neden, this.kalan.length > 1 ? 'Devam et' : 'Çantayı kapat'));
    this.kalan = this.kalan.filter(x => x !== id);
    if (e.canta) { // her eşya sonunda ait olduğu yere gider
      const n = Object.keys(this.sonuc).filter(x => ESYALAR.find(q => q.id === x).canta).length - 1, yer = V3([-0.13, 0.12, 0, -0.06, 0.07, 0.15, -0.15][n], 0.44 + (n % 2) * 0.025, [0.04, 0.03, -0.05, 0.06, -0.03, -0.06, -0.05][n]);
      await this.ucur(g, V3(yer.x * 0.5, 0.86, 0.06), 1.1, 0.42, 0.05, Y.ic); await this.ucur(g, yer, 0.8, 0.26, 0, Y.gir);
      ses.dus(); if (dogru) this.o.patlat(0, 0.5, 0, 24); this.anim(0.42, t => { const k = Math.sin(t * Math.PI) * 0.07; canta.scale.set(1.06 * (1 + k), 1.06 * (1 - k * 1.3), 1.06 * (1 + k)); }, Y.duz);
    } else await this.ucur(g, V3(1.25, 0.5, -0.2), 0.001, 0.6, 0.35, Y.gir).then(() => { g.visible = false; });
    this.dizil(); this.mesgul = false; if (this.devamBekler) { this.devamBekler = false; this.devam(); }
  }
  devam() { if (this.mesgul) { this.devamBekler = true; return; } this.secili = null; this.yaprakKapat(); if (!this.kalan.length) this.bitir(); }
  async bitir() {
    this.bitti = true; const canta = this.canta; await this.bekle(0.35);
    Object.values(this.esyalar).forEach(g => { if (g.visible) { const s = g.scale.x, y = g.position.y; this.anim(0.4, t => { g.scale.setScalar(Math.max(0.001, s * (1 - t * 0.45))); g.position.y = y - 0.17 * t; }); } });
    await this.bekle(0.3); await this.anim(0.6, t => { this.kapak = 1 - t; }, Y.ic); ses.dus(); await this.bekle(0.12); ses.bitti(); titres([20, 40, 20, 40, 60]); this.o.patlat(0, 0.55, 0.1, 80, 1.25);
    this.anim(1.1, t => { canta.position.y = Math.sin(t * Math.PI) * 0.12; canta.rotation.y = t * Math.PI * 2; }, Y.ic); await this.bekle(0.75);
    const yanlis = ESYALAR.filter(e => !this.sonuc[e.id]), p = ESYALAR.length - yanlis.length;
    this.yaprakAc(`<h2 class="buyuk">${p === 10 ? 'Çantan eksiksiz hazır' : `10 karardan ${p} tanesi doğru`}</h2>${yanlis.length ? `<p>Bir dahaki sefere dikkat et: ${yanlis.map(e => e.ad.toLocaleLowerCase('tr')).join(', ')}.</p>` : '<p>Her eşyayı doğru yere koydun.</p>'}<h3>Evdeki çantanda hangileri var?</h3>${this.liste('evCantasi', ESYALAR.filter(e => e.canta).map(e => [e.id, e.ad]))}<p class="kucuk">Çantanı kapıya yakın bir yerde tut ve altı ayda bir kontrol et.</p><button class="ana" data-is="tekrar">Yeniden oyna</button>`, 'uzun');
  }
  async gir() { this.mesgul = true; this.kapak = 0; this.anim(0.75, t => this.grup.scale.setScalar(Math.max(0.001, t)), Y.yay); await this.bekle(0.55); await this.anim(0.55, t => { this.kapak = t; }, Y.yay); this.mesgul = false; }
}
