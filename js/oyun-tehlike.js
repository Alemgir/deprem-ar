// Kart 3: Evimdeki Tehlikeler. Odayı incele, tehlikeleri gider, sonra sarsıntıyla sına. Atlanan her şey gerçekten devrilir.
import * as THREE from 'three';
import { yatakOdasiYap } from './yatakodasi.js';
import { SX, AZ_ } from './fizik.js';
import { ses, titres } from './ses.js';
import { AZ, Y, kar, V3 } from './oyun.js';
import { OdaTabani, karistir } from './oyun-taban.js';

const EV = V3(0.1, 0, 0.22), ORTA = V3(0.03, 0, -0.18), DON0 = -0.42;
// dogru / yanlis: çözüm düğmeleri. ders: doğru çözümden sonra, uyari: yanlış çözümden sonra.
const TEHLIKE = {
  dolap: { ad: 'Gardırop', dur: [V3(-0.15, 0, -0.19)], bak: -2.2, dogru: 'Duvara sabitle', yanlis: 'Önüne puf koy', ders: 'Köşebentle duvara bağlanan dolap devrilmez.', uyari: 'Puf, devrilen dolabı tutamaz. Dolabı duvara bağlaman gerekir.', oldu: R => R.yatakZ < 0.1 ? 'Dolap yatağın üstüne devrildi.' : 'Dolap devrildi.', h: 0.3 },
  bavul: { ad: 'Dolabın üstündeki bavul', dur: [V3(-0.15, 0, -0.19)], bak: -2.2, dogru: 'Yere indir', yanlis: 'Geriye it', ders: 'Ağır eşyanın yeri alçak yerlerdir.', uyari: 'Geride de olsa sarsıntıda kayar. Ağır eşyayı aşağı indir.', oldu: () => 'Bavul yüksekten düştü.', h: 0.5 },
  tv: { ad: 'Televizyon', dur: [V3(0.09, 0, -0.2)], bak: Math.PI, dogru: 'Kayışla bağla', yanlis: 'Kenardan uzaklaştır', ders: 'Kayış, televizyonun öne devrilmesini engeller.', uyari: 'Uzaklaştırmak yetmez, sarsıntıda yine kayar. Bağlaman gerekir.', oldu: () => 'Televizyon öne devrildi.', h: 0.25 },
  ayna: { ad: 'Duvardaki ayna', dur: [V3(0.09, 0, -0.2)], bak: Math.PI, dogru: 'Kapalı kancaya as', yanlis: 'Daha yükseğe as', ders: 'Kapalı kancadan ayna kurtulup düşemez.', uyari: 'Yüksekten düşen ayna daha tehlikelidir. Kancayı değiştir.', oldu: () => 'Ayna düşüp kırıldı.', h: 0.47 },
  yatak: { ad: 'Yatak', dur: [V3(-0.03, 0, -0.02)], bak: -Math.PI / 2, dogru: 'Pencereden uzaklaştır', yanlis: 'Perdeyi kapat', ders: 'Cam kırılsa bile parçalar artık yatağa gelmez.', uyari: 'Perde bütün cam parçalarını tutamaz. Yatağın yerini değiştir.', oldu: () => 'Cam kırıkları yatağa yağdı.', h: 0.17 },
  koli: { ad: 'Kapının önündeki koliler', dur: [V3(0.27, 0, -0.15)], bak: 2.3, dogru: 'Köşeye taşı', yanlis: 'Düzgünce üst üste diz', ders: 'Çıkış yolun artık açık.', uyari: 'Düzgün dizilse de kapıyı kapatır. Çıkışın önü boş olmalı.', oldu: () => 'Koliler çıkışı kapattı.', h: 0.27 },
};
const GUVENLI = {
  sifon: { ad: 'Alçak şifonyer', secenek: ['Odadan çıkar', 'Duvara daya'], neden: 'Alçak ve geniş mobilya kolay devrilmez. Üstündekilere dikkat et.' },
  ayi: { ad: 'Oyuncak ayı', secenek: ['Dolaba kaldır', 'Yere sabitle'], neden: 'Yumuşak ve hafif, kimseye zarar vermez.' },
  puf: { ad: 'Puf', secenek: ['Odadan çıkar', 'Yere sabitle'], neden: 'Yumuşak, alçak ve hafif. Olduğu yerde kalabilir.' },
  hali: { ad: 'Halı', secenek: ['Odadan çıkar', 'İkiye katla'], neden: 'Düz duran halı sarsıntıda sorun çıkarmaz.' },
};
const IDLER = Object.keys(TEHLIKE);

export class TehlikeOyunu extends OdaTabani {
  constructor(ortam) {
    super({ no: 3, ad: 'Evimdeki Tehlikeler', kart: 'assets/kart-3.png', baslik: 'Odandaki<br><em>tehlikeyi</em> bul', alt: 'Altı tehlikeyi bul ve düzelt. Sonra odayı sarsıntıyla sına.' }, ortam);
    this.R = yatakOdasiYap(); this.oda = new THREE.Group(); this.oda.add(this.R.g); this.oda.scale.setScalar(1.02); this.oda.position.y = 0.03; this.grup.add(this.oda);
    this.etiket = document.createElement('div'); this.etiket.className = 'yerler'; this.yerler = []; this.dugme = [];
    this.cubuk = document.createElement('div'); this.cubuk.className = 'altcubuk'; this.cubuk.innerHTML = '<span role="status"></span><button class="ana">Sarsıntıyı dene</button>'; this.cubuk.lastChild.onclick = () => this.dene();
    this.gizli = document.createElement('div'); this.gizli.className = 'gizli'; this.gizli.setAttribute('role', 'group'); this.gizli.setAttribute('aria-label', 'Odadaki eşyalar'); // klavye ve ekran okuyucu için
    this.ui.prepend(this.gizli, this.etiket, this.cubuk);
    const tik = document.createElement('canvas'); tik.width = tik.height = 128; const x = tik.getContext('2d'); x.fillStyle = '#167a4c'; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 14; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(36, 66); x.lineTo(56, 86); x.lineTo(92, 46); x.stroke(); const d = new THREE.CanvasTexture(tik); d.colorSpace = THREE.SRGBColorSpace;
    this.tikler = {}; for (const id of IDLER) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: d, depthTest: false, toneMapped: false })); s.renderOrder = 5; this.R.g.add(s); this.tikler[id] = s; }
    this.sifirla();
  }
  sifirla() {
    super.sifirla(); Object.assign(this, { donus: null, sonuc: {}, duzeldi: {}, atlanan: [], asama: 'giris', mesgul: false, secili: null, siddet: 0, siddetH: 0, kayit: null, geri: null, dolapA: 0, denemeSayisi: 0, don: DON0, hiz: 0, sahteDon: 0, uzak: 1, z: 0 });
    const R = this.R; for (const c of R.cisimler) { c.i0 ??= { p: c.p0.clone(), q: c.q0.clone() }; c.p0.copy(c.i0.p); c.q0.copy(c.i0.q); } R.yatakZ = 0; R.yatak.position.z = 0; for (const k of [R.kose, R.kayis, R.kanca]) k.visible = false; for (const id of IDLER) this.tikler[id].visible = false;
    this.toparla(); const k = R.kisi; k.kok.position.copy(EV); k.kok.rotation.y = 0.2; k.kok.scale.setScalar(1); Object.assign(k.D, { a: 'ayakta', b: 'ayakta', t: 1, yuru: 0, tut: 0 }); this.etiketle([]); this.cubukGuncelle(); this.dondur(false); this.o.ilerleme();
  }
  // Sarsıntıdan önceki düzen (yapılan düzeltmeler korunur)
  toparla() { const R = this.R; for (const c of R.cisimler) { c.m.position.copy(c.p0); c.m.quaternion.copy(c.q0); c.m.scale.setScalar(c.s0); c.serbest = c.yerde = false; c.v.set(0, 0, 0); c.w.set(0, 0, 0); } R.ayna.m.visible = true; this.dolapA = 0; R.dolap.rotation.x = 0; R.cam.visible = true; R.catlak.forEach(c => { c.material.opacity = 0; }); R.g.position.set(0, 0, 0); R.g.rotation.set(0, 0, 0); R.kapi.rotation.y = 0; }
  puanlar() { return IDLER.map(id => this.sonuc[id]).sort((a, b) => (a === undefined) - (b === undefined)); }
  puan(k, v) { if (!(k in this.sonuc)) { this.sonuc[k] = v; this.o.ilerleme(); } }

  kare(dt, saat, { surukle, giris, kamera }) {
    const R = this.R, K = R.kisi; if (!surukle) { this.kaydir(this.hiz * dt); this.hiz *= Math.exp(-dt * 4); }
    this.sahteDon = giris && !AZ ? Math.sin(saat * 0.4) * 0.22 : this.sahteDon * Math.exp(-dt * 4); this.oda.rotation.y = this.don + this.sahteDon;
    this.siddet += (this.siddetH - this.siddet) * (1 - Math.exp(-dt * 2.6)); const s = this.siddet, g = AZ ? 0.15 : 1; this.z += dt; const z = this.z;
    if (this.geri) this.geriKare(dt); else {
      const n = (a, b, c) => Math.sin(z * a) * 0.5 + Math.sin(z * b + 1.3) * 0.3 + Math.sin(z * c + 2.1) * 0.2, T = this.duzeldi;
      R.g.position.set(n(23, 37, 61), n(41, 53, 29) * 0.25, n(27, 43, 19) * 0.6).multiplyScalar(0.017 * s * g); R.g.rotation.z = n(19, 31, 47) * 0.012 * s * g;
      R.perde.forEach((p, i) => { p.rotation.x = Math.sin(z * 5 + i) * 0.16 * s * g; p.rotation.z = Math.sin(z * 6.3 + i * 2) * 0.09 * s * g; });
      R.dolap.rotation.x = this.dolapA > 0.02 ? this.dolapA : T.dolap ? 0 : Math.max(0, n(13, 21, 31)) * 0.07 * s * g; R.kapi.rotation.y = T.koli ? -Math.abs(Math.sin(z * 6)) * 0.35 * s * g : 0;
      for (const [id, c, a] of [['bavul', R.bavul, 0.012], ['tv', R.tv, 0.01]]) if (!c.serbest && !this.tasiniyor) { c.m.position.x = c.p0.x + (T[id] ? 0 : n(17, 29, 37) * a * s * g); if (id === 'tv') c.m.rotation.x = T.tv ? 0 : Math.max(0, n(11, 19, 33)) * 0.16 * s * g; }
      if (!R.ayna.serbest) R.ayna.m.rotation.z = Math.sin(z * 9) * (T.ayna ? 0.03 : 0.25) * s * g;
      const v = R.fizik(dt, s); if (v > 0.5) ses.cat(Math.min(1, v * 0.7));
      R.catlak.forEach(c => { if (s > 0.55) c.material.opacity = Math.min(0.6, c.material.opacity + dt * 0.12); }); if (this.kayit) this.kaydet();
    }
    if (K.D.yuru > 0.01) K.D.faz += dt * 15; K.guncelle(); this.duvarGizle(kamera);
    for (const id of IDLER) { const t = this.tikler[id]; if (t.visible) { t.position.copy(this.yerNokta(id)); t.position.y += 0.02; t.scale.setScalar(0.055 * (t.userData.o ?? 1)); } }
    this.etiketYerlestir();
  }
  yerNokta(id) { const R = this.R, y = TEHLIKE[id].h, a = { dolap: () => V3(-0.31, y, -0.27), bavul: () => R.bavul.m.position.clone().setY(R.bavul.m.position.y + 0.06), tv: () => V3(0.09, y, -0.33), ayna: () => V3(0.09, y, -0.38), yatak: () => V3(-0.3, y, R.yatakZ), koli: () => R.koli[0].m.position.clone().setY(this.duzeldi.koli ? 0.21 : y) }; return a[id](); }
  etiketle(l) { this.yerler = l; this.etiket.innerHTML = ''; this.dugme = l.map(id => { const b = document.createElement('button'); b.textContent = TEHLIKE[id].ad; b.onclick = () => this.al(id); this.etiket.append(b); return b; }); }
  cubukGuncelle() { const n = Object.keys(this.duzeldi).length, ac = this.asama === 'ara' && !this.secili && !this.mesgul; this.cubuk.hidden = !ac; this.gizli.hidden = !ac; this.cubuk.firstChild.textContent = n === 6 ? 'Altı tehlike de düzeldi.' : n ? `${n} tehlike düzeldi. Aramaya devam et.` : 'Tehlikeli gördüğün eşyaya dokun.'; if (ac) { this.gizli.innerHTML = ''; for (const id of [...IDLER.filter(i => !this.duzeldi[i]), ...Object.keys(GUVENLI)].sort()) { const b = document.createElement('button'); b.textContent = (TEHLIKE[id] || GUVENLI[id]).ad; b.onclick = () => this.al(id); this.gizli.append(b); } } }

  /* ───────── Arama ve düzeltme ───────── */
  async gir() { this.mesgul = true; this.anim(0.8, t => this.grup.scale.setScalar(Math.max(0.001, t)), Y.yay); await this.bekle(0.8); this.mesgul = false; this.asama = 'ara'; this.cubukGuncelle(); }
  sec(isin) { if (this.asama !== 'ara' || this.mesgul || this.secili) return; const v = isin.intersectObjects(Object.values(this.R.vur))[0], id = v?.object.userData.nesne; if (id && !this.duzeldi[id]) this.al(id); }
  async al(id) {
    if (this.asama !== 'ara' || this.mesgul || this.secili) return; this.secili = id; ses.dokun(); titres(12); this.cubukGuncelle(); this.etiketle([]); this.uzak = 0.88; const T = TEHLIKE[id], e = T || GUVENLI[id], s = karistir(T ? [['dogru', T.dogru], ['yanlis', T.yanlis]] : e.secenek.map(a => ['gereksiz', a]));
    this.yaprakAc(`<h2>${e.ad}</h2><p>Bu eşya sarsıntıda ne yapar? Kararını ver.</p><div class="dizi">${s.map(([i, a]) => `<button class="esit" data-is="${i}">${a}</button>`).join('')}<button class="sade" data-is="birak">Böyle kalsın</button></div>`);
  }
  kapat() { this.secili = null; this.uzak = 1; this.yaprakKapat(); this.etiketle(this.atlanan.filter(i => !this.duzeldi[i])); this.cubukGuncelle(); }
  eylem(i) {
    if (i === 'tekrar') { this.sifirla(); this.gir(); return; } if (this.mesgul) return; const id = this.secili;
    if (i === 'birak' || i === 'devam') this.kapat();
    else if (i === 'gereksiz') { ses.yanlis(); titres([30, 40, 30]); this.yaprakAc(this.sonucHtml(false, 'Buna gerek yoktu', GUVENLI[id].neden, 'Devam et')); }
    else if (i === 'yanlis') { this.puan(id, false); ses.yanlis(); titres([30, 40, 30]); this.yaprakAc(this.sonucHtml(false, 'Bu yeterli değil', TEHLIKE[id].uyari, 'Yeniden seç', 'yeniden')); }
    else if (i === 'yeniden') { this.secili = null; this.al(id); }
    else if (i === 'dogru') this.duzelt(id); else if (i === 'geri') this.geriSar();
  }
  tasi(m, hedef, don, sure, tepe) { const a = m.position.clone(), r = m.rotation.y; return this.anim(sure, t => { m.position.lerpVectors(a, hedef, t); m.position.y += Math.sin(t * Math.PI) * tepe; m.rotation.y = kar(r, don, t); }, Y.ic); }
  async duzelt(id) {
    const T = TEHLIKE[id], R = this.R, k = R.kisi.kok, tak = async g => { g.visible = true; for (let i = 0; i < 2; i++) { ses.matkap(); titres(30); await this.anim(0.32, t => g.scale.setScalar(Math.max(0.001, i ? 1 : t)), Y.yay); } };
    this.mesgul = true; this.yaprakKapat(); await this.donus; const yol = id === 'yatak' ? T.dur : [ORTA, ...T.dur]; await this.yuru(yol, 0.7); await this.don2(T.bak, 0.18); await this.poz('korku', 0.2);
    if (id === 'dolap') await tak(R.kose); else if (id === 'tv') await tak(R.kayis); else if (id === 'ayna') await tak(R.kanca);
    else if (id === 'bavul') { this.tasiniyor = true; const h = V3(-0.125, 0.034, AZ_ + 0.056); await this.tasi(R.bavul.m, h, 0, 0.7, 0.05); R.bavul.p0.copy(h); this.tasiniyor = false; ses.dus(); }
    else if (id === 'yatak') { ses.gicir(); const kz = k.position.clone(); await this.anim(1, t => { R.yatakZ = R.yatak.position.z = 0.275 * t; k.position.z = kz.z + 0.24 * t; }, Y.ic); }
    else if (id === 'koli') { const h = [V3(0.43, 0.061, 0.3), V3(0.43, 0.051, 0.18), V3(0.43, 0.159, 0.3)]; await Promise.all(h.map((v, i) => this.bekle(0.01 + i * 0.16).then(() => this.tasi(R.koli[i].m, v, [0.1, -0.1, 0.3][i], 0.6, 0.12)).then(() => ses.dus()))); R.koli.forEach((c, i) => { c.p0.copy(h[i]); c.q0.copy(c.m.quaternion); }); }
    this.duzeldi[id] = true; this.puan(id, true); ses.dogru(); titres(25); const t = this.tikler[id]; t.visible = true; t.userData.o = 0; this.anim(0.4, v => { t.userData.o = v; }, Y.yay); const n = this.yerNokta(id).applyMatrix4(R.g.matrix).applyMatrix4(this.oda.matrix); this.o.patlat(n.x, n.y, n.z, 16, 0.6);
    this.poz('ayakta', 0.3); this.yaprakAc(this.sonucHtml(true, 'Artık güvenli', T.ders, 'Devam et')); this.mesgul = false; this.donus = this.yuru(id === 'yatak' ? [EV] : [ORTA, EV], 0.6, 'ayakta').then(() => this.don2(0.2));
  }

  /* ───────── Sınama ───────── */
  kirikSac(l, vx, vz) { ses.cam(); titres(50); l.forEach(c => { c.m.scale.setScalar(1); this.R.birak(c, vx * (0.3 + Math.random()), 0.05 + Math.random() * 0.45, vz * (0.3 + Math.random()) + (Math.random() - 0.5) * 0.35, 14); }); }
  async dene() {
    if (this.asama !== 'ara' || this.mesgul) return; this.mesgul = true; this.animler.clear(); this.donus = null; this.asama = 'dene'; this.etiketle([]); this.cubukGuncelle(); ses.dokun(); const R = this.R, T = this.duzeldi, k = R.kisi.kok, eksik = IDLER.filter(i => !T[i]); this.denemeSayisi++; for (const id of IDLER) this.tikler[id].visible = false;
    await this.anim(0.3, t => k.scale.setScalar(Math.max(0.001, 1 - t)), Y.gir); // deneme sırasında odada kimse yok
    this.kayit = []; this.siddetH = 1.1; titres([80, 40, 120, 40, 160]); await this.bekle(0.7);
    const O = { bavul: () => R.birak(R.bavul, 0.1, 0.1, 0.55, 5), ayna: () => { R.birak(R.ayna, 0, 0, 0.42, 3); this.bekle(0.62).then(() => { R.aynaK.forEach(c => { c.m.position.set(R.ayna.m.position.x, 0.03, R.ayna.m.position.z); }); this.kirikSac(R.aynaK, (Math.random() - 0.5) * 0.4, 0.3); }); }, koli: () => { R.birak(R.koli[1], -0.35, 0.1, 0.35, 4); R.birak(R.koli[2], -0.1, 0.2, 0.2, 6); R.birak(R.koli[0], -0.12, 0, 0.05, 0); }, tv: () => { R.birak(R.tv, 0, 0.12, 0.5, 0); R.tv.w.set(5, 0, 0.6); } };
    R.cam.visible = false; this.kirikSac(R.camK, 0.55, 0); await this.bekle(0.45); for (const id of ['bavul', 'ayna', 'koli', 'tv']) { if (!T[id]) O[id](); await this.bekle(0.42); }
    if (!T.dolap) { ses.gicir(); const h = R.yatakZ < 0.1 ? 1.08 : 1.53; await this.anim(0.65, t => { this.dolapA = Math.max(0.021, h * t); }, Y.gir); ses.dus(); titres(90); } else await this.bekle(0.6);
    await this.bekle(0.6); this.siddetH = 0; await this.bekle(1.3); this.mesgul = false;
    if (eksik.length) { this.kayitSon = this.kayit; this.kayit = null; eksik.forEach(i => this.puan(i, false)); this.atlanan = eksik; ses.yanlis(); this.yaprakAc(`<h2>${eksik.length === 6 ? 'Hiçbir tehlike düzelmedi' : `${eksik.length} tehlike gözden kaçtı`}</h2><ul>${eksik.map(i => `<li>${TEHLIKE[i].oldu(R)}</li>`).join('')}</ul><button class="ana" data-is="geri">Geri sar ve düzelt</button>`); }
    else { this.kayit = null; this.asama = 'bitti'; ses.bitti(); titres([20, 40, 20, 40, 60]); this.o.patlat(0, 0.45, 0, 80, 1.2); k.position.copy(EV); Object.assign(R.kisi.D, { a: 'ayakta', b: 'ayakta', t: 1, yuru: 0 }); this.anim(0.4, t => k.scale.setScalar(Math.max(0.001, t)), Y.yay); await this.bekle(0.8); this.son(); }
  }
  kaydet() { const R = this.R; this.kayit.push({ c: R.cisimler.map(c => [...c.m.position.toArray(), ...c.m.quaternion.toArray(), c.m.scale.x]), d: R.dolap.rotation.x, cam: R.cam.visible, ct: R.catlak.map(c => c.material.opacity), g: R.g.position.toArray(), gz: R.g.rotation.z, k: R.kapi.rotation.y }); }
  geriKare(dt) { const G = this.geri, L = this.kayitSon, R = this.R; G.t += dt; const f = L[Math.max(0, Math.round((L.length - 1) * (1 - Y.ic(Math.min(1, G.t / G.sure)))))]; f.c.forEach((v, i) => { const m = R.cisimler[i].m; m.position.fromArray(v, 0); m.quaternion.fromArray(v, 3); m.scale.setScalar(v[7]); }); R.dolap.rotation.x = f.d; R.cam.visible = f.cam; R.catlak.forEach((c, i) => { c.material.opacity = f.ct[i]; }); R.g.position.fromArray(f.g); R.g.rotation.z = f.gz; R.kapi.rotation.y = f.k; if (G.t >= G.sure) { this.geri = null; G.r(); } }
  async geriSar() {
    this.mesgul = true; this.yaprakKapat(); ses.geri(); document.body.classList.add('geri'); await new Promise(r => { this.geri = { t: 0, sure: AZ ? 0.2 : 1.7, r }; }); document.body.classList.remove('geri'); this.toparla(); this.siddet = this.siddetH = 0;
    const k = this.R.kisi.kok; k.position.copy(EV); k.rotation.y = 0.2; Object.assign(this.R.kisi.D, { a: 'ayakta', b: 'ayakta', t: 1, yuru: 0 }); this.anim(0.4, t => k.scale.setScalar(Math.max(0.001, t)), Y.yay); for (const id of IDLER) { this.tikler[id].visible = !!this.duzeldi[id]; this.tikler[id].userData.o = 1; } this.asama = 'ara'; this.mesgul = false; this.etiketle(this.atlanan); this.cubukGuncelle();
  }
  son() {
    const p = Object.values(this.sonuc).filter(Boolean).length;
    this.yaprakAc(`<h2 class="buyuk">Oda sarsıntıya dayandı</h2><p>${p === 6 ? 'Altı tehlikeyi de ilk seferde buldun.' : `Altı tehlikeden ${p} tanesini ilk seferde düzelttin.`} Yalnızca cam kırıldı ama yatak artık uzakta.</p><h3>Kendi odanda hangileri tamam?</h3>${this.liste('evOda', [['dolap', 'Dolaplar bağlı'], ['agir', 'Ağır eşya alçakta'], ['tv', 'Televizyon bağlı'], ['ayna', 'Ayna sağlam asılı'], ['yatak', 'Yatak camdan uzak'], ['cikis', 'Çıkışın önü boş']])}<button class="ana" data-is="tekrar">Yeniden oyna</button>`, 'uzun');
  }
}
