// Kart 2: Çök, Kapan, Tutun. Sarsıntı sırasında yer seç, yanlışta zamanı geri sar, sarsıntı bitene kadar tutun.
import * as THREE from 'three';
import { OdaTabani, karistir } from './oyun-taban.js';
import { odaYap, AZ_ } from './oda.js';
import { ses, titres } from './ses.js';
import { AZ, Y, kar, V3, IK } from './oyun.js';

const BAS = V3(-0.17, 0, 0.24), DON0 = -0.4;
const YER = {
  masa: { ad: 'Masanın altı', n: V3(0.14, 0, 0.09), h: 0.235 },
  pencere: { ad: 'Pencere önü', n: V3(-0.41, 0, 0.04), h: 0.2, baslik: 'Cam kırılıyor', neden: 'Pencereler sarsıntıda ilk kırılan yerlerdendir. Camdan ve dış duvardan uzak dur.' },
  dolap: { ad: 'Kitaplığın yanı', n: V3(-0.27, 0, -0.12), h: 0.3, baslik: 'Kitaplık devriliyor', neden: 'Duvara sabitlenmemiş dolap ve raflar üstüne devrilebilir. Onlardan uzaklaş.' },
  kapi: { ad: 'Merdivene koş', n: V3(0.4, 0, -0.27), h: 0.24, baslik: 'Ayakta duramıyorsun', neden: 'Depremde çoğu yaralanma koşarken ya da dışarı çıkmaya çalışırken olur. Sarsıntı bitene kadar içeride kal.' },
  icduvar: { ad: 'Koltuğun yanı', n: V3(0.2, 0, -0.27), h: 0.2 },
  esik: { ad: 'Kapı eşiği', n: V3(0.4, 0, -0.33), h: 0.3, baslik: 'Kapı çarpıyor', neden: 'Kapı eşiği evin öbür yerlerinden daha sağlam değildir. Üstelik savrulan kapı sana çarpabilir.' },
  avize: { ad: 'Odanın ortası', n: V3(0.14, 0, 0.09), h: 0.2, baslik: 'Avize düşüyor', neden: 'Açıkta kalırsan tavandan düşenlere karşı korunamazsın. Avizelerin altında durma.' },
};

export class OdaOyunu extends OdaTabani {
  constructor(ortam) {
    super({ no: 2, ad: 'Çök, Kapan, Tutun', kart: 'assets/kart-2.png', baslik: 'Çök, kapan,<br><em>tutun</em>', alt: 'Oda sallanmaya başlıyor. Nereye gidersin, önce ne yaparsın?' }, ortam);
    this.R = odaYap(); this.oda = new THREE.Group(); this.oda.add(this.R.g); this.oda.scale.setScalar(1.02); this.oda.position.y = 0.03; this.grup.add(this.oda);
    this.etiket = document.createElement('div'); this.etiket.className = 'yerler'; this.etiket.tabIndex = -1; this.etiket.setAttribute('role', 'group'); this.etiket.setAttribute('aria-label', 'Nereye gidersin?'); this.ui.prepend(this.etiket);
    this.halka = {}; for (const id in YER) { const m = new THREE.Mesh(new THREE.RingGeometry(0.052, 0.066, 48), new THREE.MeshBasicMaterial({ color: 0xffcf3f, transparent: true, opacity: 0.95, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.copy(YER[id].n).y = 0.008; m.visible = false; this.R.g.add(m); this.halka[id] = m; }
    // Basılı tutma: fare/parmak, boşluk/enter ve ekran okuyucu tıklaması
    const bas = e => { if (e.target.closest?.('.tut')) { if (e.type === 'keydown' && !['Enter', ' '].includes(e.key)) return; if (e.type === 'keydown') e.preventDefault(); else e.target.closest('.tut').setPointerCapture?.(e.pointerId); this.tutBasla(); } };
    this.yaprak.addEventListener('pointerdown', bas); this.yaprak.addEventListener('keydown', bas); this.yaprak.addEventListener('contextmenu', e => { if (e.target.closest('.tut')) e.preventDefault(); });
    for (const t of ['pointerup', 'pointercancel', 'keyup', 'blur']) addEventListener(t, () => this.tutBirak());
    this.yaprak.addEventListener('click', e => { if (e.target.closest('.tut') && e.detail === 0) this.tutBasla(); });
    this.sifirla();
  }
  sifirla() {
    super.sifirla(); Object.assign(this, { sonuc: {}, asama: 'sakin', tur: 1, mesgul: false, siddet: 0, siddetH: 0, akis: 1, akisH: 1, tutuyor: false, tutSure: 0, kayit: null, dolapA: 0, sarkac: 0, sarkacV: 0, sarkacZ: 0, sarkacZV: 0, lambaBagli: true, isikAc: 1, tablaO: 1, uzak: 1, don: DON0, hiz: 0, sahteDon: 0 }); this.odaKur(true); this.yerlerGoster([]); this.dondur(false); this.o.ilerleme();
  }
  odaKur(masa) {
    const R = this.R; for (const c of R.cisimler) { c.m.position.copy(c.p0); c.m.quaternion.copy(c.q0); c.m.scale.setScalar(c.s0); c.serbest = c.yerde = false; c.gec = false; c.v.set(0, 0, 0); c.w.set(0, 0, 0); }
    this.dolapA = 0; this.lambaBagli = true; this.sarkac = this.sarkacV = this.sarkacZ = this.sarkacZV = 0; R.cam.visible = true; R.kapi.rotation.y = -0.35; R.catlak.forEach(c => { c.material.opacity = 0; }); R.masa.visible = masa; R.masa.scale.setScalar(1); R.masa.position.y = 0; this.tablaO = 1; R.bardak.m.visible = R.tabak.m.visible = masa; R.kablo.visible = true; this.isikAc = 1;
    R.canta.position.set(0.3, 0, AZ_ + 0.045); R.g.add(R.canta); R.canta.scale.setScalar(0.2); R.canta.rotation.set(0, 0, 0); R.canta.userData.kapak.rotation.x = 0;
    const k = R.kisi; k.kok.position.copy(BAS); k.kok.rotation.y = 0.5; Object.assign(k.D, { a: 'ayakta', b: 'ayakta', t: 1, yuru: 0, tut: 0 }); k.kok.visible = true;
  }
  puanlar() { return ['yer1', 'sira', 'tut', 'yer2', 'cikis'].map(k => this.sonuc[k]); }
  puan(k, v) { if (!(k in this.sonuc)) { this.sonuc[k] = v; this.o.ilerleme(); } }
  ipucu() { return this.asama === 'sec' ? 'Sallanıyorsun! Güvenli yere dokun.' : ''; }

  /* ───────── Her kare ───────── */
  kare(dt, saat, { surukle, giris, kamera, ar }) {
    const R = this.R, K = R.kisi; if (!surukle) { this.don = THREE.MathUtils.clamp(this.don + this.hiz * 0.6 * dt, -1.2, 0.35); this.hiz *= Math.exp(-dt * 4); }
    this.sahteDon = giris && !AZ ? Math.sin(saat * 0.4) * 0.22 : this.sahteDon * Math.exp(-dt * 4); this.oda.rotation.y = this.don + this.sahteDon;
    this.akis += (this.akisH - this.akis) * (1 - Math.exp(-dt * 9)); if (this.akis < 0.004 && this.akisH === 0) this.akis = 0; this.siddet += (this.siddetH - this.siddet) * (1 - Math.exp(-dt * 2.6));
    const d = dt * this.akis, s = this.siddet * this.akis, g = AZ ? 0.15 : 1; this.z = (this.z || 0) + d; const z = this.z;
    if (this.geri) { this.geriKare(dt); } else if (d > 0) {
      // Oda sarsıntısı ve sallanan eşyalar
      const n = (a, b, c) => Math.sin(z * a) * 0.5 + Math.sin(z * b + 1.3) * 0.3 + Math.sin(z * c + 2.1) * 0.2;
      R.g.position.set(n(23, 37, 61), n(41, 53, 29) * 0.25, n(27, 43, 19) * 0.6).multiplyScalar(0.017 * s * g); R.g.rotation.z = n(19, 31, 47) * 0.012 * s * g; R.g.rotation.x = n(17, 29, 41) * 0.006 * s * g;
      this.sarkacV += (-this.sarkac * 38 - this.sarkacV * 0.9 + n(6.1, 9, 23) * 34 * s * g) * d; this.sarkac = THREE.MathUtils.clamp(this.sarkac + this.sarkacV * d, -1.15, 1.15); this.sarkacZV += (-this.sarkacZ * 38 - this.sarkacZV * 0.9 + n(5.3, 11, 21) * 20 * s * g) * d; this.sarkacZ = THREE.MathUtils.clamp(this.sarkacZ + this.sarkacZV * d, -0.9, 0.9);
      R.perde.forEach((p, i) => { p.rotation.x = Math.sin(z * 5 + i) * 0.16 * s * g; p.rotation.z = Math.sin(z * 6.3 + i * 2) * 0.09 * s * g; });
      if (!this.kapiOzel) R.kapi.rotation.y = -0.35 + Math.sin(z * 7) * 0.3 * s * g; R.koltuk.position.x = -0.03 + n(33, 51, 27) * 0.006 * s * g; if (this.dolapA < 0.02) R.dolap.rotation.x = Math.max(0, n(13, 21, 31)) * 0.05 * s * g; else R.dolap.rotation.x = this.dolapA;
      R.tablo.serbest || (R.tablo.m.rotation.z = Math.sin(z * 8) * 0.22 * s * g);
      for (const c of R.kitap) if (!c.serbest) c.m.position.z = c.p0.z + Math.max(0, n(15 + c.sira, 22, 34)) * 0.012 * s * g;
      if (this.lambaBagli) { const L = 0.145, a = R.avize; a.position.set(R.ms.x + Math.sin(this.sarkac) * L, 0.474 - Math.cos(this.sarkac) * Math.cos(this.sarkacZ) * L - 0.02, R.ms.z + Math.sin(this.sarkacZ) * L); a.rotation.set(-this.sarkacZ, 0, this.sarkac); }
      const vur = R.fizik(d, s); if (vur > 0.5) ses.cat(Math.min(1, vur * 0.6));
      R.catlak.forEach((c, i) => { if (s > 0.55) c.material.opacity = Math.min(0.75, c.material.opacity + d * (0.09 + i * 0.03)); });
    }
    // Kablo her zaman avizeyi izler
    { const u = V3(R.ms.x, 0.474, R.ms.z), a = R.avize.position, v = V3(a.x, a.y + 0.02, a.z), y = v.clone().sub(u), L = Math.max(0.01, y.length()); R.kablo.visible = this.lambaBagli; R.kablo.position.copy(u).add(v).multiplyScalar(0.5); R.kablo.scale.y = L; R.kablo.quaternion.setFromUnitVectors(V3(0, 1, 0), y.divideScalar(L)); }
    const titre = s > 0.3 && this.isikAc > 0.5 ? (Math.sin(saat * 47) * Math.sin(saat * 31) > 0.25 ? 0.35 : 1) : this.isikAc; R.isik.intensity = 0.5 * titre; R.ampulM.color.setHex(0xfff1c4).multiplyScalar(0.25 + 0.75 * titre);
    R.tabla.material.opacity += (this.tablaO - R.tabla.material.opacity) * (1 - Math.exp(-dt * 5)); R.tabla.material.depthWrite = R.tabla.material.opacity > 0.9;
    // Karakter: kendi titremesi, yürürken adım
    K.D.faz += d * 17 * (K.D.yuru > 0.01 ? 1 : 0); K.govdeTitre = s; K.kok.rotation.z = K.D.b === 'ayakta' || K.D.b === 'korku' || K.D.b === 'kos' ? Math.sin(z * 9) * 0.07 * s * g : 0; K.guncelle();
    // Arkasından bakılan duvarı gizle (kartın etrafında dolaşanlar için)
    this.duvarGizle(kamera);
    if (this.kayit && !this.geri && this.akis > 0.02) this.kaydet();
    for (const id of this.yerler) this.halka[id].scale.setScalar(1 + Math.sin(saat * 5) * 0.12); this.etiketYerlestir(); if (this.asama === 'tut') this.tutKare(dt);
  }

  /* ───────── Yer seçimi ───────── */
  yerNokta(id) { return YER[id].n.clone().setY(YER[id].h); }
  yerlerGoster(l) {
    this.yerler = l; this.etiket.innerHTML = ''; for (const id in this.halka) this.halka[id].visible = l.includes(id);
    this.dugme = l.map(id => { const b = document.createElement('button'); b.textContent = YER[id].ad; b.onclick = () => this.git(id); this.etiket.append(b); return b; });
  }
  sec(isin) { if (this.asama !== 'sec' || this.mesgul) return; const p = new THREE.Vector3(), n = V3(0, 1, 0).applyQuaternion(this.R.g.getWorldQuaternion(new THREE.Quaternion())), o = this.R.g.localToWorld(V3(0, 0, 0)); if (!isin.ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(n, o), p)) return; this.R.g.worldToLocal(p); const y = this.yerler.map(id => [id, Math.hypot(p.x - YER[id].n.x, p.z - YER[id].n.z)]).sort((a, b) => a[1] - b[1])[0]; if (y && y[1] < 0.11) this.git(y[0]); }


  /* ───────── Akış ───────── */
  async gir() {
    this.mesgul = true; this.anim(0.8, t => this.grup.scale.setScalar(Math.max(0.001, t)), Y.yay); await this.bekle(0.7); this.mesgul = false;
    this.yaprakAc('<h2>Evdesin, her şey sakin</h2><p>Kaydırarak odaya bak. Sarsıntı başlarsa en güvenli yer neresi?</p><button class="ana" data-is="sars">Sarsıntıyı başlat</button>');
  }
  eylem(i, el) {
    if (i === 'tekrar') { this.sifirla(); this.gir(); return; } if (this.mesgul) return;
    if (i === 'sars') this.sars(); else if (i === 'geri') this.geriSar(); else if (i === 'hareket') this.hareket(el); else if (i === 'tur2') this.tur2(); else if (i === 'sars2') this.sars(); else if (i === 'soru3') this.soru3(); else if (i === 'cikis') this.cikis(el); else if (i === 'son') this.son();
  }
  async sars() {
    this.mesgul = true; this.yaprakKapat(); this.siddetH = 0.75; titres([80, 40, 120, 40, 160]); this.kayit = []; this.don2(0.2, 0.3); this.poz('korku', 0.25); await this.bekle(0.45); this.dusur(0.4); await this.bekle(0.45);
    this.asama = 'sec'; this.mesgul = false; this.yerlerGoster(karistir(this.tur === 1 ? ['masa', 'pencere', 'dolap', 'kapi'] : ['icduvar', 'esik', 'avize', 'pencere'])); this.etiket.focus({ preventScroll: true });
  }
  // Sarsıntı sürdükçe hafif eşyalar düşer
  dusur(oran) { const R = this.R, r = () => Math.random(); R.kitap.forEach((c, i) => { if (c.sira === 2 ? r() < oran : r() < oran * 0.45) this.anim(r() * 1.4, () => {}).then(() => R.birak(c, (r() - 0.5) * 0.16, 0.12, 0.42 + r() * 0.35, 9)); }); R.birak(R.kure, 0.12, 0.1, 0.5, 8); if (oran > 0.5) { R.birak(R.tablo, 0, 0, 0.22, 3); R.birak(R.saksi, 0.2, 0.18, 0.05, 7); } if (R.masa.visible && oran > 0.5) { R.birak(R.bardak, 0.32, 0.2, 0.18, 9); R.birak(R.tabak, -0.4, 0.18, 0.1, 5); } }
  camKir() { const R = this.R; if (!R.cam.visible) return; R.cam.visible = false; ses.cam(); titres(60); R.kirik.forEach(c => { c.m.scale.setScalar(1); R.birak(c, 0.32 + Math.random() * 0.75, 0.05 + Math.random() * 0.5, (Math.random() - 0.5) * 0.5, 16); }); }
  dolapDevir(hedef, sure) { this.R.kitap.forEach(c => this.anim(0.05 + Math.random() * 0.3, () => {}).then(() => this.R.birak(c, (Math.random() - 0.5) * 0.3, 0.15, 0.5 + Math.random() * 0.4, 10))); ses.gicir(); return this.anim(sure, t => { this.dolapA = Math.max(0.021, hedef * t); }, Y.gir); }
  avizeDusur(vx = 0) { if (!this.lambaBagli) return; this.lambaBagli = false; this.R.birak(this.R.avizeC, vx, 0, 0, 2.5); ses.kopma(); this.isikAc = 0; }

  async git(id) {
    if (this.asama !== 'sec' || this.mesgul) return; this.mesgul = true; this.asama = 'gidiyor'; this.yerlerGoster([]); ses.dokun(); titres(12); const R = this.R, k = R.kisi, anahtar = this.tur === 1 ? 'yer1' : 'yer2';
    if (id === 'masa') {
      this.kayit = null; this.tablaO = 0.5; await this.yuru([V3(-0.12, 0, 0.1)], 0.6); await this.yuru([V3(0.13, 0, 0.115)], 0.4, 'egil'); await this.don2(Math.PI / 2, 0.15); this.puan(anahtar, true); ses.dogru(); this.uzak = 0.8;
      this.sira = 0; this.asama = 'hareket'; const h = karistir(['Çök', 'Kapan', 'Tutun']); this.yaprakAc(`<h2>Doğru yerdesin</h2><p>Şimdi üç hareketi sırayla yap. Hangisi ilk?</p><div class="uclu">${h.map(x => `<button class="esit" data-is="hareket" data-h="${x}">${x}</button>`).join('')}</div>`); this.mesgul = false; return;
    }
    if (id === 'icduvar') {
      this.kayit = null; await this.yuru([V3(-0.02, 0, 0.0), V3(0.17, 0, -0.17), V3(0.185, 0, -0.27)], 0.62); await this.don2(-0.25, 0.2); this.puan(anahtar, true); ses.dogru(); this.uzak = 0.82; this.siddetH = 1; await this.poz('cok', 0.3); await this.bekle(0.15); await this.poz('kapan', 0.3); this.camKir(); this.avizeDusur(); this.dusur(1); await this.bekle(1.1); await this.dolapDevir(1.5, 0.55); ses.dus(); await this.bekle(0.9); this.siddetH = 0; await this.bekle(1.2);
      this.asama = 'ara'; this.mesgul = false; this.yaprakAc(this.sonucHtml(true, 'Masa olmadan da korundun', 'İç duvarın dibinde, alçak ve sağlam bir eşyanın yanına çök. Başını ve enseni iki elinle kapat.', 'Devam et', 'soru3')); return;
    }
    // Yanlış yer: tehlike anına kadar oynat, zamanı durdur
    this.siddetH = 1;
    if (id === 'pencere') { await this.yuru([V3(-0.37, 0, 0.05)], 0.6); await this.don2(-Math.PI / 2, 0.15); this.camKir(); this.poz('korku', 0.2); await this.bekle(0.2); }
    else if (id === 'dolap') { await this.yuru([V3(-0.29, 0, -0.1)], 0.6); await this.don2(Math.PI, 0.15); this.poz('korku', 0.45); await this.dolapDevir(0.62, 0.62); }
    else if (id === 'kapi') { await this.yuru([V3(-0.12, 0, -0.12), V3(0.2, 0, -0.17)], 0.75); R.birak(R.tablo, 0.35, 0.1, 0.3, 5); this.poz('tokez', 0.3); const a = k.kok.position.clone(); await this.anim(0.34, t => { k.kok.position.lerpVectors(a, V3(0.29, 0, -0.2), t); }); ses.dus(); }
    else if (id === 'esik') { await this.yuru([V3(-0.12, 0, -0.1), V3(0.38, 0, -0.17), V3(0.4, 0, -0.33)], 0.75); await this.don2(0, 0.15); this.kapiOzel = true; const y = R.kapi.rotation.y; this.poz('korku', 0.25); await this.anim(0.34, t => { R.kapi.rotation.y = kar(y, 1.05, t); }, Y.gir); ses.gicir(); await this.anim(0.16, t => { R.kapi.rotation.y = kar(1.05, 0.5, t); }, Y.gir); ses.dus(); }
    else if (id === 'avize') { await this.yuru([V3(0.14, 0, 0.09)], 0.6); await this.don2(0.2, 0.15); this.avizeDusur(); this.poz('korku', 0.18); await this.bekle(0.12); }
    this.puan(anahtar, false); this.akisH = 0; this.dondur(true); ses.dur(); this.uzak = 0.78; await this.bekle(0.55); this.asama = 'dondu'; this.mesgul = false;
    this.yaprakAc(`<div class="sonuc yanlis">${IK.kapat}<h2>${YER[id].baslik}</h2></div><p>${YER[id].neden}</p><button class="ana" data-is="geri">Zamanı geri sar</button>`);
  }

  /* ───────── Geri sarma: her karenin kaydı tersine oynar ───────── */
  kaydet() { const R = this.R, D = R.kisi.D, k = R.kisi.kok; this.kayit.push({ c: R.cisimler.map(c => [...c.m.position.toArray(), ...c.m.quaternion.toArray(), c.m.scale.x]), k: [...k.position.toArray(), k.rotation.y], D: { a: D.a, b: D.b, t: D.t, yuru: D.yuru, faz: D.faz }, cam: R.cam.visible, dolap: R.dolap.rotation.x, dA: this.dolapA, kapi: R.kapi.rotation.y, lamba: this.lambaBagli, isik: this.isikAc, ct: R.catlak.map(c => c.material.opacity), g: [...R.g.position.toArray(), R.g.rotation.x, R.g.rotation.z] }); if (this.kayit.length > 1500) this.kayit.shift(); }
  uygula(f) { const R = this.R, k = R.kisi.kok; f.c.forEach((v, i) => { const m = R.cisimler[i].m; m.position.fromArray(v, 0); m.quaternion.fromArray(v, 3); m.scale.setScalar(v[7]); }); k.position.fromArray(f.k); k.rotation.y = f.k[3]; Object.assign(R.kisi.D, f.D); R.cam.visible = f.cam; R.dolap.rotation.x = f.dolap; this.dolapA = f.dA; R.kapi.rotation.y = f.kapi; this.lambaBagli = f.lamba; this.isikAc = f.isik; R.catlak.forEach((c, i) => { c.material.opacity = f.ct[i]; }); R.g.position.fromArray(f.g); R.g.rotation.x = f.g[3]; R.g.rotation.z = f.g[4]; }
  geriKare(dt) { const G = this.geri; G.t += dt; const i = Math.max(0, Math.round((this.kayit.length - 1) * (1 - Y.ic(Math.min(1, G.t / G.sure))))); this.uygula(this.kayit[i]); if (G.t >= G.sure) { this.geri = null; G.r(); } }
  async geriSar() {
    this.mesgul = true; this.yaprakKapat(); this.dondur(false); this.animler.clear(); ses.geri(); this.uzak = 1; document.body.classList.add('geri');
    await new Promise(r => { this.geri = { t: 0, sure: AZ ? 0.2 : 1.5, r }; }); document.body.classList.remove('geri'); this.kapiOzel = false; const m = this.R.masa.visible; this.odaKur(m); this.akis = this.akisH = 1; this.siddet = this.siddetH = 0; this.asama = 'sakin'; this.mesgul = false; this.sars();
  }

  /* ───────── Çök, Kapan, Tutun ───────── */
  async hareket(el) {
    const sira = ['Çök', 'Kapan', 'Tutun'], h = el.dataset.h, p = this.yaprak.querySelector('p');
    if (h !== sira[this.sira]) { this.puan('sira', false); ses.yanlis(); titres([30, 40, 30]); el.classList.remove('salla'); el.offsetWidth; el.classList.add('salla'); p.textContent = this.sira === 0 ? 'Ayakta durursan düşersin. Önce alçalman gerekiyor.' : 'Tutunmadan önce başını ve enseni koru.'; return; }
    this.mesgul = true; el.disabled = true; el.classList.add('oldu'); ses.dokun(); titres(20); this.sira++;
    if (h === 'Çök') { await this.poz('cok', 0.32); ses.dus(); p.textContent = 'Dizlerinin üstüne çöktün, artık düşmezsin. Sıradaki?'; }
    else if (h === 'Kapan') { await this.poz('kapan', 0.32); p.textContent = 'Başın ve ensen korunuyor. Son hareket?'; }
    else { this.puan('sira', true); this.tutHedef(); await this.anim(0.3, t => { this.R.kisi.D.tut = t; }); this.asama = 'tut'; this.tutSure = 0; this.tutBirakti = false; this.siddetH = 1.15; this.olay = 0; this.mesgul = false; this.yaprakAc('<h2>Sarsıntı artıyor, bırakma!</h2><p>Masa kayarsa sen de onunla kay.</p><button class="tut"><i></i><span>Basılı tut</span></button>', 'dar'); return; }
    this.mesgul = false;
  }
  tutHedef() { const R = this.R, k = R.kisi.kok; k.updateMatrixWorld(true); R.kisi.D.tutNokta.copy(k.worldToLocal(R.masa.localToWorld(V3(R.ms.w / 2 - 0.024, 0.075, R.ms.d / 2 - 0.022)))); }
  tutBasla() { if (this.asama !== 'tut' || this.tutuyor) return; this.tutuyor = true; titres(15); this.yaprak.querySelector('.tut')?.classList.add('basili'); }
  tutBirak() { if (!this.tutuyor || this.asama !== 'tut') return; this.tutuyor = false; const b = this.yaprak.querySelector('.tut'); b?.classList.remove('basili'); if (this.tutSure < 5.9) { this.puan('tut', false); const p = this.yaprak.querySelector('p'); if (p) p.textContent = 'Sarsıntı bitmedi! Bırakırsan masa senden uzaklaşabilir. Yeniden tutun.'; } }
  tutKare(dt) {
    const D = this.R.kisi.D, SURE = 6; this.tutSure = this.tutuyor ? this.tutSure + dt : Math.max(0, this.tutSure - dt * 0.7); D.tut += ((this.tutuyor ? 1 : 0.35) - D.tut) * (1 - Math.exp(-dt * 9)); this.tutHedef();
    const b = this.yaprak.querySelector('.tut i'); if (b) b.style.transform = `scaleX(${Math.min(1, this.tutSure / SURE)})`;
    const o = [[0.5, () => this.dusur(1)], [1.5, () => this.camKir()], [2.7, () => this.dolapDevir(1.5, 0.6).then(() => { ses.dus(); titres(80); })], [4, () => this.avizeDusur()]]; if (this.olay < o.length && this.tutSure > o[this.olay][0]) o[this.olay++][1]();
    if (this.tutSure >= SURE) { this.asama = 'ara'; this.tutuyor = false; D.tut = 1; this.tutBitti(); }
  }
  async tutBitti() { this.mesgul = true; this.puan('tut', true); this.siddetH = 0; this.yaprakKapat(); await this.bekle(1.3); ses.dogru(); this.o.patlat(0.1, 0.3, 0.1, 30); this.mesgul = false; this.yaprakAc(this.sonucHtml(true, 'Sarsıntı bitti, güvendesin', 'Cam, kitaplar ve avize düştü ama masa seni korudu. Sarsıntı bitene kadar bırakmadın.', 'Peki ya masa yoksa?', 'tur2')); }

  async tur2() {
    this.mesgul = true; this.yaprakKapat(); this.uzak = 1; const g = this.grup; ses.geri(); await this.anim(0.4, t => { g.scale.setScalar(Math.max(0.001, 1 - t)); }, Y.gir); this.tur = 2; this.siddet = this.siddetH = 0; this.odaKur(false); await this.anim(0.6, t => g.scale.setScalar(Math.max(0.001, t)), Y.yay); this.asama = 'sakin'; this.mesgul = false;
    this.yaprakAc('<h2>Bu odada masa yok</h2><p>Her odanın güvenli yeri farklıdır. Bu kez nereye çökersin?</p><button class="ana" data-is="sars2">Sarsıntıyı başlat</button>');
  }
  async soru3() {
    this.mesgul = true; this.yaprakKapat(); this.uzak = 1; await this.poz('ayakta', 0.45); this.don2(0.4); await this.bekle(0.3); this.mesgul = false; const s = karistir([['asansor', 'Asansörle inerim'], ['merdiven', 'Merdivenle inerim'], ['balkon', 'Balkona çıkarım']]);
    this.yaprakAc(`<h2>Sarsıntı durdu. Nasıl çıkarsın?</h2><p>Gazı, suyu ve elektriği kapattın.</p><div class="dizi">${s.map(([i, a]) => `<button class="esit" data-is="cikis" data-c="${i}">${a}</button>`).join('')}</div>`);
  }
  async cikis(el) {
    const c = el.dataset.c; if (c !== 'merdiven') { this.puan('cikis', false); ses.yanlis(); titres([30, 40, 30]); el.disabled = true; this.yaprak.querySelector('p').textContent = c === 'asansor' ? 'Elektrik kesilirse ya da artçı olursa asansörde kalırsın.' : 'Balkonlar hasar görmüş olabilir ve artçıda çökebilir.'; return; }
    this.mesgul = true; this.puan('cikis', true); ses.dogru(); this.yaprakKapat(); const R = this.R, K = R.kisi;
    await this.yuru([V3(0.27, 0, -0.22)], 0.4, 'ayakta'); await this.don2(Math.PI * 0.8, 0.2); const a = R.canta.position.clone(); K.sirt.updateWorldMatrix(true, false); await this.anim(0.45, t => { R.canta.position.lerpVectors(a, V3(0.27, 0.13, -0.18), t); R.canta.position.y += Math.sin(t * Math.PI) * 0.09; R.canta.scale.setScalar(kar(0.2, 0.17, t)); }, Y.ic); K.sirt.add(R.canta); R.canta.position.set(0, 0.005, -0.05); R.canta.rotation.set(0, Math.PI, 0); ses.dus();
    this.kapiOzel = true; const ky = R.kapi.rotation.y; await this.anim(0.35, t => { R.kapi.rotation.y = kar(ky, -1.5, t); }); await this.yuru([V3(0.415, 0, -0.29), V3(0.415, 0, -0.5)], 0.32, 'ayakta'); this.kapiOzel = false; this.asama = 'bitti';
    await this.don2(0, 0.35); ses.bitti(); titres([20, 40, 20, 40, 60]); this.o.patlat(0.2, 0.4, 0, 80, 1.2); await this.bekle(0.7); this.mesgul = false; this.son();
  }
  son() {
    const p = this.puanlar().filter(Boolean).length; this.yaprakAc(`<h2 class="buyuk">${p === 5 ? 'Beşi de ilk denemede doğru' : `5 karardan ${p} tanesi ilk denemede doğru`}</h2><p>Çantanı aldın, merdivenden indin. Sıra toplanma alanında.</p><h3>Evde bunları yaptın mı?</h3>${this.liste('evTatbikat', [['yer', 'Her odada güvenli yerimi seçtim'], ['sabit', 'Dolapları duvara sabitledim'], ['vana', 'Gaz ve su vanasının yerini biliyorum'], ['tatbikat', 'Ailemle tatbikat yaptım']]).replace('class="liste"', 'class="liste tek"')}<button class="ana" data-is="tekrar">Yeniden oyna</button>`, 'uzun');
  }
}
