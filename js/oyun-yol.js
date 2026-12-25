// Kart 4: Toplanma Alanı. Sarsıntıdan sonra güvenli yolu parmağınla çiz; engeller, artçı ve doğru alan.
import * as THREE from 'three';
import { mahalleYap, DUGUM, KOMSU, ENGEL, kenar } from './mahalle.js';
import { ses, titres } from './ses.js';
import { AZ, Y, V3 } from './oyun.js';
import { OdaTabani, karistir } from './oyun-taban.js';

const BASLA = '00', DON0 = -0.3, ARTCI = kenar('11', '12');
const NEDEN = {
  hasar: ['Yol enkazla kaplı', 'Hasarlı bina artçıda çökebilir. Yanından bile geçme, başka yol çiz.'],
  kablo: ['Kopuk kabloda elektrik olabilir', 'Dokunmasan da tehlikelidir. Elektrik hatlarından uzak dur, başka yol çiz.'],
  gaz: ['Burada gaz kokusu var', 'Kıvılcım bile yangın çıkarabilir. Uzaklaş, başka yol çiz.'],
  O: ['Burası toplanma alanı değil', 'Boş görünüyor ama tabelası yok. Toplanma alanları önceden belirlenir, yeşil tabelayı ara.'],
};
const SORU = {
  arac: { baslik: 'Sarsıntı bitti, dışarıdasın', metin: 'Toplanma alanına nasıl gidersin?', sec: [['iyi', 'Yürüyerek'], ['kotu', 'Arabayla']], uyari: 'Yollar ambulans ve itfaiyeye kalmalı. Üstelik önün kapalı olabilir.' },
  artci: { baslik: 'Artçı sarsıntı!', metin: 'Yolun ortasındasın. Ne yaparsın?', sec: [['iyi', 'Binalardan uzaklaş, çök'], ['kotu', 'Binanın girişine sığın']], uyari: 'Bina girişine cam ve sıva düşer. Açığa çıkman gerekir.' },
  haber: { baslik: 'Toplanma alanındasın', metin: 'Ailen seni merak ediyor. Nasıl haber verirsin?', sec: [['iyi', 'Kısa mesaj atarım'], ['kotu', 'Herkesi tek tek ararım']], uyari: 'Herkes ararsa hatlar kilitlenir, acil çağrılar geçemez.' },
};
const YON = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

export class YolOyunu extends OdaTabani {
  constructor(ortam) {
    super({ no: 4, ad: 'Toplanma Alanı', kart: 'assets/kart-4.png', baslik: 'Güvenli<br>yolu <em>çiz</em>', alt: 'Sarsıntı bitti. Engellerden kaçın, toplanma alanına ulaş.' }, ortam);
    this.R = mahalleYap(); this.oda = new THREE.Group(); this.oda.add(this.R.g); this.oda.position.y = 0.03; this.grup.add(this.oda); this.yerler = []; this.tepe = 24; // sokaklar görünsün diye daha yukarıdan bak (derece)
    this.gizli = document.createElement('div'); this.gizli.className = 'gizli'; this.gizli.setAttribute('role', 'group'); this.gizli.setAttribute('aria-label', 'Yön seç'); this.ui.prepend(this.gizli);
    this.sifirla();
  }
  sifirla() {
    super.sifirla(); Object.assign(this, { sonuc: {}, asama: 'giris', mesgul: false, dugum: BASLA, yol: [], ciziyor: false, kapali: new Set(), artciOldu: false, siddet: 0, siddetH: 0, don: DON0, hiz: 0, sahteDon: 0, uzak: 1, z: 0, cevap: null });
    const R = this.R, k = R.kisi; k.kok.position.copy(DUGUM[BASLA]); k.kok.rotation.y = 0.4; Object.assign(k.D, { a: 'ayakta', b: 'ayakta', t: 1, yuru: 0, tut: 0 }); for (const c of Object.values(R.carpi)) c.visible = false; R.tugla.forEach(t => { t.visible = false; }); this.yolGoster(); this.o.ilerleme();
  }
  kaydir(da) { this.don = THREE.MathUtils.clamp(this.don + da * 0.6, -1.3, 1.1); return true; }
  puanlar() { return ['arac', 'hasar', 'kablo', 'gaz', 'artci', 'alan', 'haber'].map(k => this.sonuc[k]).sort((a, b) => (a === undefined) - (b === undefined)); }
  puan(k, v) { if (!(k in this.sonuc)) { this.sonuc[k] = v; this.o.ilerleme(); } }
  ipucu() { return this.asama === 'yol' && !this.mesgul ? 'Karakterden başla, güvenli yolu parmağınla çiz.' : ''; }

  kare(dt, saat, { surukle, giris }) {
    const R = this.R, K = R.kisi; if (!surukle) { this.kaydir(this.hiz * dt); this.hiz *= Math.exp(-dt * 4); }
    this.sahteDon = giris && !AZ ? Math.sin(saat * 0.4) * 0.3 : this.sahteDon * Math.exp(-dt * 4); this.oda.rotation.y = this.don + this.sahteDon;
    this.siddet += (this.siddetH - this.siddet) * (1 - Math.exp(-dt * 3)); this.z += dt; const s = this.siddet * (AZ ? 0.15 : 1), z = this.z, n = (a, b, c) => Math.sin(z * a) * 0.5 + Math.sin(z * b + 1.3) * 0.3 + Math.sin(z * c + 2.1) * 0.2;
    R.g.position.set(n(23, 37, 61), 0, n(27, 43, 19) * 0.6).multiplyScalar(0.012 * s); R.sallanan.forEach((b, i) => { const e = b.userData.egik ? 0.05 : 0; b.rotation.z = e + Math.sin(z * (9 + i % 4) + i) * (b.userData.agac ? 0.12 : 0.025) * s; });
    R.canli(saat, dt); if (this.asama === 'yol' && Math.random() < dt * 0.5) ses.kivilcim();
    if (K.D.yuru > 0.01) K.D.faz += dt * 15; K.guncelle(); R.hedefler.forEach((h, i) => { h.scale.setScalar(1 + Math.sin(saat * 5 + i) * 0.14); });
  }

  /* ───────── Yol çizme ───────── */
  zemin(isin) { const q = new THREE.Quaternion(), n = V3(0, 1, 0).applyQuaternion(this.R.g.getWorldQuaternion(q)), v = V3(0, 0, 0); if (!isin.ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(n, this.R.g.localToWorld(V3(0, 0, 0))), v)) return null; return this.R.g.worldToLocal(v); }
  gidilir(a) { return KOMSU[a].filter(b => !this.kapali.has(kenar(a, b))); }
  yolGoster() {
    const R = this.R, y = this.yol.length ? this.yol : [this.dugum]; R.cizgi.forEach((m, i) => { m.visible = i < y.length - 1; if (!m.visible) return; const a = i || !this.yuruyor ? DUGUM[y[i]] : R.kisi.kok.position, b = DUGUM[y[i + 1]]; m.position.set((a.x + b.x) / 2, 0.005, (a.z + b.z) / 2); m.scale.x = Math.max(0.001, Math.hypot(b.x - a.x, b.z - a.z)); m.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); });
    R.nokta.forEach((m, i) => { m.visible = i > 0 && i < y.length; if (m.visible) m.position.copy(DUGUM[y[i]]).setY(0.006); });
    const h = this.asama === 'yol' && !this.yuruyor ? this.gidilir(y.at(-1)).filter(b => !y.includes(b)) : []; R.hedefler.forEach((m, i) => { m.visible = i < h.length; if (m.visible) m.position.copy(DUGUM[h[i]]).setY(0.007); });
    this.gizli.hidden = !h.length || this.ciziyor; if (!this.gizli.hidden) { this.gizli.innerHTML = ''; for (const b of h) { const e = document.createElement('button'), d = DUGUM[b].clone().sub(DUGUM[this.dugum]); e.textContent = b === 'P' ? 'Yeşil tabelalı parka gir' : b === 'O' ? 'Otoparka gir' : Math.abs(d.x) > Math.abs(d.z) ? (d.x > 0 ? 'Sağa git' : 'Sola git') : (d.z > 0 ? 'Geriye git' : 'İleri git'); const en = ENGEL[kenar(this.dugum, b)]; if (en) e.textContent += { hasar: ' (yolda enkaz var)', kablo: ' (yerde kablo var)', gaz: ' (gaz kokusu geliyor)' }[en]; e.onclick = () => this.git([this.dugum, b]); this.gizli.append(e); } }
  }
  bas(isin) { if (this.asama !== 'yol' || this.mesgul) return false; const q = this.zemin(isin), k = DUGUM[this.dugum]; if (!q || Math.hypot(q.x - k.x, q.z - k.z) > 0.1) return false; this.ciziyor = true; this.yol = [this.dugum]; ses.dokun(); this.yolGoster(); return true; }
  ciz(isin) {
    const q = this.zemin(isin); if (!q || !this.ciziyor) return; const y = this.yol, son = y.at(-1), uz = d => Math.hypot(q.x - DUGUM[d].x, q.z - DUGUM[d].z);
    if (y.length > 1 && uz(y.at(-2)) < 0.08) { y.pop(); this.yolGoster(); return; } if (son === 'P' || son === 'O' || y.length > 13) return;
    const b = this.gidilir(son).filter(d => !y.includes(d)).sort((c, d) => uz(c) - uz(d))[0]; if (b && uz(b) < 0.085) { y.push(b); ses.adim(y.length); titres(8); this.yolGoster(); }
  }
  cizBitti() { if (!this.ciziyor) return; this.ciziyor = false; if (this.yol.length > 1) this.git(this.yol); else { this.yol = []; this.yolGoster(); } }
  sec(isin) { if (this.asama !== 'yol' || this.mesgul) return; const q = this.zemin(isin); if (!q) return; const b = this.gidilir(this.dugum).map(d => [d, Math.hypot(q.x - DUGUM[d].x, q.z - DUGUM[d].z)]).sort((a, c) => a[1] - c[1])[0]; if (b && b[1] < 0.1) this.git([this.dugum, b[0]]); }
  tus(k) { const y = YON[k]; if (!y || this.asama !== 'yol' || this.mesgul) return; const a = DUGUM[this.dugum], c = Math.cos(this.don), s = Math.sin(this.don), b = this.gidilir(this.dugum).map(d => { const v = DUGUM[d].clone().sub(a).normalize(); return [d, (v.x * c + v.z * s) * y[0] + (-v.x * s + v.z * c) * y[1]]; }).sort((m, n) => n[1] - m[1])[0]; if (b && b[1] > 0.6) this.git([this.dugum, b[0]]); }

  async git(yol) {
    if (this.mesgul || this.asama !== 'yol') return; this.mesgul = true; this.yuruyor = true; this.yol = [...yol]; this.uzak = 0.92; const R = this.R, k = R.kisi.kok, ara = (a, b, t) => DUGUM[a].clone().lerp(DUGUM[b], t);
    while (this.yol.length > 1) {
      const [a, b] = this.yol, e = kenar(a, b), en = ENGEL[e] || (b === 'O' ? 'O' : null); this.yolGoster();
      if (en) {
        await this.yuru([ara(a, b, en === 'O' ? 0.8 : 0.3)], 0.24, 'ayakta'); this.poz('korku', 0.2); ses.yanlis(); titres([40, 50, 40]); this.puan(en === 'O' ? 'alan' : en, false); R.carpi[en].visible = true; this.kapali.add(e); if (en === 'O') for (const x of KOMSU.O) this.kapali.add(kenar(x, 'O'));
        this.yol = []; this.yolGoster(); await this.bekle(0.35); await this.sor(this.sonucHtml(false, ...NEDEN[en], 'Geri dön')); await this.poz('ayakta', 0.15); await this.yuru([DUGUM[a]], 0.3, 'ayakta'); this.dugum = a; break;
      }
      if (e === ARTCI && !this.artciOldu) { await this.yuru([ara(a, b, 0.5)], 0.24, 'ayakta'); await this.artci(); }
      await this.yuru([DUGUM[b]], 0.24, 'ayakta'); this.dugum = b; this.yol.shift(); if (b === 'P') { this.yol = []; this.yolGoster(); return this.varis(); }
    }
    this.yol = []; this.yuruyor = false; this.mesgul = false; this.uzak = 1; this.yolGoster();
  }

  /* ───────── Sorular: doğru cevap gelene kadar bekler ───────── */
  sor(html) { return new Promise(r => { this.cevap = () => { this.cevap = null; this.yaprakKapat(); r(); }; this.yaprakAc(html); }); }
  soru(id) { const s = SORU[id]; this.soruId = id; return this.sor(`<h2>${s.baslik}</h2><p>${s.metin}</p><div class="dizi">${karistir(s.sec).map(([i, a]) => `<button class="esit" data-is="${i}">${a}</button>`).join('')}</div>`); }
  eylem(i, el) {
    if (i === 'tekrar') { this.sifirla(); this.gir(); } else if (i === 'devam') this.cevap?.();
    else if (i === 'iyi') { this.puan(this.soruId, true); ses.dogru(); titres(25); this.cevap?.(); }
    else if (i === 'kotu') { this.puan(this.soruId, false); ses.yanlis(); titres([30, 40, 30]); el.disabled = true; this.yaprak.querySelector('p').textContent = SORU[this.soruId].uyari; }
  }
  async gir() { this.mesgul = true; this.anim(0.8, t => this.grup.scale.setScalar(Math.max(0.001, t)), Y.yay); await this.bekle(0.8); await this.soru('arac'); this.asama = 'yol'; this.mesgul = false; this.yuruyor = false; this.yolGoster(); }
  async artci() {
    const R = this.R; this.artciOldu = true; this.siddetH = 1; this.uzak = 0.8; titres([80, 40, 120, 40, 160]); this.poz('korku', 0.2); await this.bekle(0.6); await this.soru('artci');
    await this.yuru([V3(-0.225, 0, -0.17)], 0.42); await this.don2(1.2, 0.12); await this.poz('cok', 0.25); await this.poz('kapan', 0.25);
    R.tugla.forEach((t, i) => { const x = -0.1 - (i % 3) * 0.014, z = -0.13 - (i % 4) * 0.022, y = 0.14 + (i % 5) * 0.035; this.bekle(0.05 + i * 0.09).then(() => { t.visible = true; return this.anim(0.42, u => { t.position.set(x - 0.022 * u, y + (0.006 - y) * u * u, z); t.rotation.set(u * 5 * (i % 2 ? 1 : -1), i, u * 3); }, Y.duz); }).then(() => { t.rotation.set(0, i, 0); ses.cat(0.6); }); });
    await this.bekle(1.7); this.siddetH = 0; await this.bekle(0.9); await this.sor(this.sonucHtml(true, 'Doğru yerde bekledin', 'Parçalar bina dibine düştü, sen açıktaydın. Büyük depremlerden sonra artçılar olur, hazırlıklı ol.', 'Yola devam et')); this.uzak = 0.92; await this.poz('ayakta', 0.3);
  }
  async varis() {
    const R = this.R; for (const k of ['hasar', 'kablo', 'gaz', 'alan']) this.puan(k, true); this.asama = 'varis'; this.uzak = 0.85; ses.bulundu(); await this.don2(0.3); R.bekleyen.forEach((b, i) => { b.D.a = 'ayakta'; b.D.b = 'korku'; this.bekle(i * 0.12).then(() => this.anim(0.25, t => { b.D.t = t; })).then(() => this.bekle(0.7)).then(() => this.anim(0.3, t => { b.D.t = 1 - t; })); });
    await this.bekle(0.9); await this.soru('haber'); ses.bitti(); titres([20, 40, 20, 40, 60]); const n = DUGUM.P.clone().setY(0.2).applyMatrix4(this.oda.matrix); this.o.patlat(n.x, n.y, n.z, 80, 1.1); await this.bekle(0.9); this.asama = 'bitti'; this.mesgul = false; this.uzak = 1;
    const p = Object.values(this.sonuc).filter(Boolean).length;
    this.yaprakAc(`<h2 class="buyuk">${p === 7 ? 'Güvenli yolu hatasız buldun' : `7 karardan ${p} tanesi ilk seferde doğru`}</h2><p>Yetkililer söyleyene kadar burada bekle.</p><h3>Peki seninki nerede?</h3><a class="ikincil" href="https://www.turkiye.gov.tr/afet-ve-acil-durum-yonetimi-baskanligi" target="_blank" rel="noopener">Toplanma alanını e-Devlet’te bul</a>${this.liste('evAlan', [['alan', 'Alanımı öğrendim'], ['yol', 'Yolu yürüdüm'], ['aile', 'Ailem de biliyor'], ['kisi', 'Aranacak kişi seçtik']])}<button class="ana" data-is="tekrar">Yeniden oyna</button>`, 'uzun');
  }
}
