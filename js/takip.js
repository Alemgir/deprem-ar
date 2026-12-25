// MindAR'ın çekirdek denetleyicisini doğrudan kullanan kart takibi.
// Dünya = kart düzlemi (genişlik 1, z yukarı). Kart değil, kamera hareket eder; ışık ve gölge böylece sabit kalır.
import * as THREE from 'three';
const MINDAR = 'https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image.prod.js';

const SUT = 10, SAT = 14;
async function kartOrnegi(url) { // kartın 10x14 karelik renk özeti
  const g = new Image(); g.src = url; await g.decode(); const x = Object.assign(document.createElement('canvas'), { width: g.naturalWidth, height: g.naturalHeight }).getContext('2d', { willReadFrequently: true }); x.drawImage(g, 0, 0); const w = g.naturalWidth, h = g.naturalHeight, d = x.getImageData(0, 0, w, h).data, o = [];
  for (let r = 0; r < SAT; r++) for (let c = 0; c < SUT; c++) { const t = [0, 0, 0]; let n = 0; for (let a = 0; a < 12; a++) for (let b = 0; b < 12; b++) { const q = (Math.floor((r + (a + 0.5) / 12) / SAT * h) * w + Math.floor((c + (b + 0.5) / 12) / SUT * w)) * 4; t[0] += d[q]; t[1] += d[q + 1]; t[2] += d[q + 2]; n++; } o.push(...t.map(z => z / n)); } return o;
}
function benzerlik(a, b, maske) { let n = 0, sa = 0, sb = 0, ab = 0, aa = 0, bb = 0; for (let i = 0; i < a.length; i++) { if (!maske[Math.floor(i / 3)]) continue; n++; sa += a[i]; sb += b[i]; ab += a[i] * b[i]; aa += a[i] * a[i]; bb += b[i] * b[i]; } return (n * ab - sa * sb) / Math.sqrt((n * aa - sa * sa) * (n * bb - sb * sb) || 1); }

export class KartTakibi {
  constructor({ video, hedef, kartlar, bulundu, kayboldu }) {
    Object.assign(this, { video, hedef, kartlar, bulundu, kayboldu });
    this.pos = new THREE.Vector3(); this.quat = new THREE.Quaternion(); this.gorunur = false; this.ilk = true; this.acik = false; this.indeks = -1;
  }
  async baslat() {
    if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error('kamera yok'), { name: 'GuvensizBaglanti' });
    this.acik = true;
    const [akis, mod] = await Promise.all([navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } }), import(MINDAR)]).catch(e => { this.acik = false; throw e; });
    if (!this.acik) { akis.getTracks().forEach(t => t.stop()); return; }
    this.akis = akis; this.Controller = mod.Controller; this.video.srcObject = akis;
    await new Promise(r => this.video.readyState >= 1 ? r() : this.video.addEventListener('loadedmetadata', r, { once: true }));
    await this.video.play();
    await this.kur();
    this.ornekler ??= await Promise.all(this.kartlar.map(kartOrnegi)); if (!this.acik) return; clearInterval(this.denetim); this.denetim = setInterval(() => this.denetle(), 350);
    this.boyut = () => { if (this.acik && (this.video.videoWidth !== this.w || this.video.videoHeight !== this.h)) this.kur(); };
    this.video.addEventListener('resize', this.boyut); // telefon döndürülünce
  }
  async kur() {
    this.kontrol?.stopProcessVideo();
    const v = this.video; this.w = v.videoWidth; this.h = v.videoHeight; v.width = this.w; v.height = this.h;
    const k = this.kontrol = new this.Controller({ inputWidth: this.w, inputHeight: this.h, maxTrack: 1, filterMinCF: 0.0005, filterBeta: 0.01, warmupTolerance: 3, missTolerance: 12, onUpdate: d => { if (k === this.kontrol && d.type === 'updateMatrix') this.guncelle(d.worldMatrix, d.targetIndex); } });
    const { dimensions } = await k.addImageTargets(this.hedef);
    const [mw, mh] = dimensions[0]; this.oran = mh / mw;
    this.post = new THREE.Matrix4().compose(new THREE.Vector3(mw / 2, mh / 2, 0), new THREE.Quaternion(), new THREE.Vector3(mw, mw, mw));
    this.kucult = new THREE.Matrix4().makeScale(1 / mw, 1 / mw, 1 / mw);
    await k.dummyRun(v); if (this.acik && k === this.kontrol) k.processVideo(v);
  }
  guncelle(m, i) {
    if (!this.acik || (!m && i !== this.indeks)) return;
    if (m && this.kontrol?.trackingStates?.[i]?.isTracking === false) return; // MindAR kaybolan kartı birkaç kare daha eski konumuyla bildirir; yeni kartla karışmasın
    if (!m) { if (this.gorunur) { this.gorunur = false; this.ilk = true; this.kayboldu(); } return; }
    this.sonM = m; const g = new THREE.Matrix4().fromArray(m).multiply(this.post).premultiply(this.kucult).invert();
    g.decompose(this.pos, this.quat, new THREE.Vector3());
    if (!this.gorunur || i !== this.indeks) { this.gorunur = true; this.ilk = true; this.indeks = i; this.bulundu(i); }
  }
  // Kartların şablonu ortak olduğu için MindAR, aynı yere konan yeni kartı eskisi sanabiliyor.
  // Görüntüyü kartın düzlemine oturtup renklerini bütün kartlarla karşılaştır; başkası açıkça daha benzerse takibi bırak.
  denetle() {
    const k = this.kontrol, i = this.indeks, proj = k?.getProjectionMatrix?.(); if (!proj || !this.gorunur || !k.trackingStates?.[i]?.isTracking) { this.supheli = 0; return; }
    const W = 320, H = Math.round(W * this.h / this.w), x = this.tuval2d ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true }); x.canvas.width = W; x.canvas.height = H; x.drawImage(this.video, 0, 0, W, H); const d = x.getImageData(0, 0, W, H).data;
    const T = new THREE.Matrix4().fromArray(proj).multiply(new THREE.Matrix4().fromArray(this.sonM)).multiply(this.post), v = new THREE.Vector4(), o = [], maske = [];
    for (let r = 0; r < SAT; r++) for (let c = 0; c < SUT; c++) { const t = [0, 0, 0]; let n = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { v.set((c + (b + 0.5) / 3) / SUT - 0.5, (0.5 - (r + (a + 0.5) / 3) / SAT) * this.oran, 0, 1).applyMatrix4(T); const px = Math.floor((v.x / v.w + 1) / 2 * W), py = Math.floor((1 - v.y / v.w) / 2 * H); if (px < 0 || py < 0 || px >= W || py >= H) continue; const q = (py * W + px) * 4; t[0] += d[q]; t[1] += d[q + 1]; t[2] += d[q + 2]; n++; } o.push(...t.map(z => z / (n || 1))); maske.push(n > 4); }
    if (maske.filter(Boolean).length < SUT * SAT * 0.4) return; // kartın çoğu görüntü dışında
    this.puan = this.ornekler.map(e => benzerlik(o, e, maske)); const en = this.puan.indexOf(Math.max(...this.puan)); this.supheli = en !== i && this.puan[en] > this.puan[i] + 0.15 ? (this.supheli || 0) + 1 : 0;
    if (this.supheli >= 2) { this.supheli = 0; k.trackingStates[i].isTracking = false; }
  }
  kamerayaUygula(kamera, kutuW, kutuH, dt) {
    const proj = this.kontrol?.getProjectionMatrix?.(); if (!proj || !this.gorunur) return false;
    const olcek = Math.max(kutuW / this.w, kutuH / this.h); // object-fit: cover
    kamera.clearViewOffset(); kamera.fov = 2 * Math.atan(kutuH / (this.h * olcek) / proj[5]) * 180 / Math.PI; kamera.aspect = kutuW / kutuH; kamera.near = 0.05; kamera.far = 60; kamera.updateProjectionMatrix();
    const a = this.ilk ? 1 : 1 - Math.exp(-dt * 22); this.ilk = false;
    kamera.position.lerp(this.pos, a); kamera.quaternion.slerp(this.quat, a); return true;
  }
  durdur() {
    this.acik = false; this.gorunur = false; clearInterval(this.denetim); this.kontrol?.stopProcessVideo(); this.kontrol = null; this.video.removeEventListener('resize', this.boyut);
    this.akis?.getTracks().forEach(t => t.stop()); this.akis = null; this.video.srcObject = null;
  }
}
