// Çekirdek: sahne, kamera, kart takibi ve arayüz. Oyunların kendisi oyun-*.js dosyalarında.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { sahneDiski, RENK } from './modeller.js';
import { KartTakibi } from './takip.js';
import { ses, sesAcik, sesDegistir, sesHazirla, titres, gurultu } from './ses.js';
import { AZ, IK, kar } from './oyun.js';
import { CantaOyunu } from './oyun-canta.js';
import { OdaOyunu } from './oyun-oda.js';
import { TehlikeOyunu } from './oyun-tehlike.js';
import { YolOyunu } from './oyun-yol.js';
import { QuizOyunu } from './oyun-quiz.js';

const $ = s => document.querySelector(s), KART_ORAN = 1.4, q = new URLSearchParams(location.search);
await Promise.allSettled([document.fonts.load('800 40px "Barlow Condensed"', 'ÇĞİŞ'), document.fonts.load('600 20px "Barlow"', 'ğış')]);

/* ───────── Sahne ───────── */
const tuval = $('#sahne');
const cizer = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, alpha: true, powerPreference: 'high-performance' });
cizer.toneMapping = THREE.NeutralToneMapping; cizer.toneMappingExposure = 1.05; cizer.shadowMap.enabled = true; cizer.shadowMap.type = THREE.PCFSoftShadowMap;
const sahne = new THREE.Scene(); const kamera = new THREE.PerspectiveCamera(36, 1, 0.05, 60);
const pm = new THREE.PMREMGenerator(cizer); sahne.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; sahne.environmentIntensity = 0.5;
const ana = new THREE.DirectionalLight(0xfff1de, 2.5); ana.position.set(-1.3, -1.5, 2.9); ana.castShadow = true; ana.shadow.mapSize.set(1024, 1024); ana.shadow.radius = 5; ana.shadow.bias = -0.0006; ana.shadow.normalBias = 0.012;
Object.assign(ana.shadow.camera, { left: -1.15, right: 1.15, top: 1.35, bottom: -1.15, near: 0.5, far: 6 });
const kenar = new THREE.DirectionalLight(0xff9a62, 1.3); kenar.position.set(1.8, 1.7, 1.2); sahne.add(ana, kenar);

// Kart (yalnızca kartsız görünümde) ve gölge düzlemi
const yukleyici = new THREE.TextureLoader(), kartDoku = {};
const kartDokusu = y => kartDoku[y] ??= Object.assign(yukleyici.load(y), { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 });
const kart = new THREE.Mesh(new THREE.BoxGeometry(1, KART_ORAN, 0.012), [0, 0, 0, 0, 1, 0].map(o => new THREE.MeshStandardMaterial(o ? { roughness: 0.55 } : { color: 0xe9e3d4 }))); kart.position.z = -0.008; kart.receiveShadow = true;
const golge = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.ShadowMaterial({ opacity: 0.34 })); golge.position.z = -0.001; golge.receiveShadow = true; sahne.add(kart, golge);
const icerik = new THREE.Group(); sahne.add(icerik); // y yukarı; karta göre otomatik eğilir
const disk = sahneDiski();

/* ───────── Durum ve oyunlar ───────── */
const D = { mod: 'giris', yuk: 0.6, yukHedef: 0.6, egim: 1.2, ofsX: 0, ofsY: 0, uzak: 1 };
let aktif = null; const gecici2 = new THREE.Vector3();
const oynaniyor = () => D.mod === '3b' || D.mod === 'ar';
function ilerleme() { if (!aktif) return; const p = aktif.puanlar(); $('#ilerleme').innerHTML = p.map(k => `<i class="${k === undefined ? '' : k ? 'd' : 'y'}"></i>`).join(''); $('#sayac').textContent = `${p.filter(k => k !== undefined).length} / ${p.length}`; }
/* Parçacıklar */
const PN = 90, pg = new THREE.InstancedMesh(new THREE.BoxGeometry(0.016, 0.016, 0.003), new THREE.MeshStandardMaterial({ roughness: 0.5 }), PN); pg.frustumCulled = false; icerik.add(pg);
const parca = Array.from({ length: PN }, () => ({ o: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler() })); const kuk = new THREE.Object3D(); let pi = 0;
for (let i = 0; i < PN; i++) pg.setColorAt(i, new THREE.Color([RENK.turuncu, RENK.sari, RENK.krem, 0x2f9aa6][i % 4]));
function patlat(x, y, z, n, guc = 1) { if (AZ) return; for (let i = 0; i < n; i++) { const q = parca[pi++ % PN], a = Math.random() * 6.28, h = Math.random() * 0.55 * guc; q.o = 1; q.p.set(x, y, z); q.v.set(Math.cos(a) * h, (0.7 + Math.random() * 0.8) * guc, Math.sin(a) * h); q.r.set(a, h * 9, a * 2); } }

const ortam = { aktif: () => aktif, oynaniyor, ilerleme, patlat, dunyaKonum: (k, v) => k.getWorldPosition(v), izdusum: v => { gecici2.copy(v).project(kamera); return [(gecici2.x + 1) / 2 * tuval.clientWidth, (1 - gecici2.y) / 2 * tuval.clientHeight]; } };
const OYUNLAR = [new CantaOyunu(ortam), new OdaOyunu(ortam), new TehlikeOyunu(ortam), new YolOyunu(ortam), new QuizOyunu(ortam)];
function gec(i) { // etkin oyunu değiştir; öbür oyunun ilerlemesi olduğu gibi bekler
  const y = OYUNLAR[i]; if (y === aktif) return; if (aktif) { icerik.remove(aktif.grup); aktif.ui.hidden = true; } aktif = y; y.grup.add(disk); icerik.add(y.grup); y.ui.hidden = D.mod === 'giris'; if (D.mod === 'giris') D.yukHedef = 0.6 + y.tepe * 0.0125; document.body.classList.toggle('dondu', y.asama === 'dondu');
  kart.material[4].map = kartDokusu(y.kart); kart.material[4].needsUpdate = true; $('#giris h1').innerHTML = y.baslik; $('#alt').textContent = y.alt; document.querySelectorAll('#secim button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); ilerleme();
}
$('#secim').innerHTML = OYUNLAR.map(o => `<button aria-pressed="false"><img src="${o.kart}" alt=""><span>${o.ad}</span></button>`).join('');
document.querySelectorAll('#secim button').forEach((b, i) => { b.onclick = () => { sesHazirla(); ses.dokun(); gec(i); const g = aktif.grup; aktif.anim(0.5, t => g.scale.setScalar(0.8 + 0.2 * t)); }; });
/* ───────── Kamera ───────── */
const hedefN = new THREE.Vector3(0, 0, 0.27), gecici = new THREE.Vector3();
function serbestKamera(dt) {
  const w = tuval.clientWidth, h = tuval.clientHeight, genis = w / h > 1.05, fov = 34, tv = Math.tan(fov * Math.PI / 360), th = tv * w / h;
  const alan = genis ? 0.82 : 1; const uzak = Math.max(0.84 / (th * (genis ? 0.62 : 1)), 0.74 / (tv * alan)) * D.uzak + 0.35;
  D.yuk += (D.yukHedef - D.yuk) * (1 - Math.exp(-dt * 6)); D.uzak += (aktif.uzak - D.uzak) * (1 - Math.exp(-dt * 4));
  const salin = AZ ? 0 : Math.sin(saat * 0.35) * 0.06;
  gecici.set(Math.sin(salin) * Math.cos(D.yuk), -Math.cos(salin) * Math.cos(D.yuk), Math.sin(D.yuk)).multiplyScalar(uzak).add(hedefN);
  const m = new THREE.Matrix4().lookAt(gecici, hedefN, new THREE.Vector3(0, 0, 1)), q = new THREE.Quaternion().setFromRotationMatrix(m), a = D.kesin ? 1 : 1 - Math.exp(-dt * 7); D.kesin = false;
  kamera.position.lerp(gecici, a); kamera.quaternion.slerp(q, a);
  let ox = 0, oy = 0; const yaprak = !aktif.yaprak.hidden;
  if (D.mod === 'giris') { ox = genis ? -0.2 : 0; oy = genis ? 0 : 0.06; } else if (yaprak) { oy = genis ? 0 : 0.17; ox = genis ? 0.14 : 0; }
  const k = 1 - Math.exp(-dt * 5); D.ofsX += (ox - D.ofsX) * k; D.ofsY += (oy - D.ofsY) * k;
  kamera.fov = fov; kamera.aspect = w / h; kamera.near = 0.05; kamera.far = 60; kamera.setViewOffset(w, h, D.ofsX * w, D.ofsY * h, w, h); kamera.updateProjectionMatrix();
}

/* ───────── Döngü ───────── */
let saat = 0, once = performance.now();
function kare(simdi) {
  const ham = (simdi - once) / 1000, dt = Math.max(0, Math.min(0.05, ham)); if (window.T) window.T.enKotu = Math.min(window.T.enKotu ?? 0, ham); once = simdi; saat += dt;
  const W = tuval.clientWidth, H = tuval.clientHeight, pr = Math.min(devicePixelRatio, 2);
  if (tuval.width !== Math.round(W * pr) || tuval.height !== Math.round(H * pr)) { cizer.setPixelRatio(pr); cizer.setSize(W, H, false); }
  const ar = D.mod === 'ar'; let ciz = true;
  if (ar) ciz = takip.kamerayaUygula(kamera, W, H, dt); else serbestKamera(dt);
  // İçeriği bakış açısına göre dikleştir: karta tepeden bakınca sahne izleyene döner
  const e = Math.atan2(kamera.position.z, -kamera.position.y) * 180 / Math.PI, th = THREE.MathUtils.clamp(118 + aktif.tepe - e, 28, aktif.tepe ? 102 : 90) * Math.PI / 180;
  D.egim += (th - D.egim) * (1 - Math.exp(-dt * 5)); icerik.rotation.x = D.egim; const c = Math.cos(D.egim);
  icerik.position.set(0, -0.27 * c, (c > 0 ? 0.7 : -0.5) * c + 0.036); icerik.scale.setScalar(ar ? 0.92 - 0.24 * c : 1); golge.material.opacity = 0.34 - 0.2 * c;
  if (ciz) { kamera.updateMatrixWorld(); icerik.updateMatrixWorld(); aktif.tik(dt); aktif.kare(dt, saat, { surukle, giris: D.mod === 'giris', kamera, ar }); } // kart kaybolunca oyun bekler
  aktif.ui.classList.toggle('bekliyor', !ciz); gurultu(ciz && oynaniyor() && !document.hidden ? aktif.siddet * (aktif.akis ?? 1) : 0);
  const ip = oynaniyor() && ciz && aktif.yaprak.hidden ? aktif.ipucu() : '', el = $('#ipucu'); if (el.textContent !== ip) el.textContent = ip; el.hidden = !ip;
  disk.userData.hat.material.color.setHex(RENK.turuncu).multiplyScalar(0.85 + Math.sin(saat * 2) * 0.15);
  parca.forEach((q, i) => { if (q.o > 0) { q.o -= dt * 0.75; q.v.y -= dt * 2.1; q.p.addScaledVector(q.v, dt); q.r.x += dt * 7; q.r.y += dt * 5; } kuk.position.copy(q.p); kuk.rotation.copy(q.r); kuk.scale.setScalar(Math.max(0, Math.min(1, q.o * 2))); kuk.updateMatrix(); pg.setMatrixAt(i, kuk.matrix); }); pg.instanceMatrix.needsUpdate = true;
  tuval.style.visibility = ciz ? 'visible' : 'hidden'; if (ciz) cizer.render(sahne, kamera);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) gurultu(0); });

/* ───────── Dokunma ───────── */
const isin = new THREE.Raycaster(), fare = new THREE.Vector2(); let surukle = null;
tuval.addEventListener('pointerdown', e => { if (D.mod === 'giris') return; tuval.setPointerCapture(e.pointerId); surukle = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), sonT: performance.now() }; aktif.hiz = 0; surukle.cizim = tuval.style.visibility !== 'hidden' && !!aktif.bas?.(isinAl(e.clientX, e.clientY)); });
tuval.addEventListener('pointermove', e => { if (!surukle) return; if (surukle.cizim) { aktif.ciz(isinAl(e.clientX, e.clientY)); return; } const dx = e.clientX - surukle.x, dy = e.clientY - surukle.y, n = performance.now(), k = 3.4 / Math.min(tuval.clientWidth, 640); if (aktif.kaydir(dx * k)) aktif.hiz = kar(aktif.hiz, dx * k / Math.max(0.008, (n - surukle.sonT) / 1000), 0.5); if (D.mod === '3b') D.yukHedef = THREE.MathUtils.clamp(D.yukHedef + dy * 0.005, 0.2, 1.4); Object.assign(surukle, { x: e.clientX, y: e.clientY, sonT: n }); });
const birak = e => { if (!surukle) return; const s = surukle; surukle = null; if (s.cizim) { aktif.cizBitti?.(); return; } aktif.hiz = THREE.MathUtils.clamp(aktif.hiz, -7, 7); if (performance.now() - s.sonT > 90) aktif.hiz = 0; if (e.type === 'pointerup' && Math.hypot(e.clientX - s.x0, e.clientY - s.y0) < 10 && performance.now() - s.t < 500) dokun(e.clientX, e.clientY); };
tuval.addEventListener('pointerup', birak); tuval.addEventListener('pointercancel', birak);
function isinAl(x, y) { const r = tuval.getBoundingClientRect(); fare.set((x - r.left) / r.width * 2 - 1, -(y - r.top) / r.height * 2 + 1); isin.setFromCamera(fare, kamera); return isin; }
function dokun(x, y) { if (oynaniyor() && tuval.style.visibility !== 'hidden') aktif.sec(isinAl(x, y)); }
addEventListener('keydown', e => { if (oynaniyor() && !e.target.closest?.('button,input,a')) aktif.tus(e.key); });

/* ───────── Arayüz ───────── */
function modAyarla(m) { D.mod = m; document.body.dataset.mod = m; kart.visible = m !== 'ar'; aktif.ui.hidden = m === 'giris'; }
const sesDugme = () => { $('#ses').innerHTML = sesAcik() ? IK.sesVar : IK.sesYok; $('#ses').setAttribute('aria-pressed', sesAcik()); }; sesDugme(); $('#cik').innerHTML = IK.kapat;
$('#ses').onclick = () => { sesDegistir(); sesHazirla(); sesDugme(); ses.dokun(); };

const takip = new KartTakibi({ video: $('#kamera'), hedef: 'assets/kartlar.mind', kartlar: OYUNLAR.map(o => o.kart),
  bulundu(i) { if (D.mod === 'ar') kartGeldi(i); else D.bekleyen = i; },
  kayboldu() { if (D.mod === 'ar') { $('#tarama').hidden = false; $('#tarama').classList.add('kayip'); $('#tarama-yazi').textContent = 'Kart görünmüyor. Kamerayı yeniden karta tut.'; } } });
function kartGeldi(i) { gec(i); $('#tarama').hidden = true; titres(20); if (!aktif.girdi) { aktif.girdi = true; ses.bulundu(); aktif.gir(); } }
const hepsiniSifirla = () => OYUNLAR.forEach(o => { o.sifirla(); o.girdi = false; o.grup.scale.setScalar(D.mod === 'giris' ? 1 : 0.001); });
async function arBaslat() {
  sesHazirla(); const d = $('#ar'); d.disabled = true; d.textContent = 'Kamera açılıyor…'; $('#hata').hidden = true; D.bekleyen = undefined;
  try { await takip.baslat(); if (!takip.acik) return; modAyarla('ar'); hepsiniSifirla(); $('#tarama').classList.remove('kayip'); $('#tarama-yazi').textContent = 'Kamerayı kartlardan birine tut'; if (takip.gorunur && D.bekleyen !== undefined) kartGeldi(D.bekleyen); else $('#tarama').hidden = false; }
  catch (e) { console.warn(e); takip.durdur(); $('#hata').textContent = e.name === 'NotAllowedError' ? 'Kamera izni verilmedi. Tarayıcı ayarlarından izin verebilir ya da kartsız oynayabilirsin.' : e.name === 'GuvensizBaglanti' ? 'Kamera yalnızca güvenli (https) adreste açılır. Şimdilik kartsız oynayabilirsin.' : e.name === 'NotFoundError' ? 'Bu cihazda kamera bulunamadı. Kartsız oynayabilirsin.' : 'Kamera açılamadı. İnternet bağlantını kontrol edip yeniden dene.'; $('#hata').hidden = false; }
  finally { d.disabled = false; d.textContent = 'Kamerayla oyna'; }
}
function kartsiz() { sesHazirla(); $('#tarama').hidden = true; if (D.mod === 'ar') takip.durdur(); D.yukHedef = 0.52 + aktif.tepe * 0.0165; D.kesin = true; modAyarla('3b'); if (!aktif.girdi) { aktif.sifirla(); aktif.girdi = true; aktif.grup.scale.setScalar(0.001); aktif.gir(); } }
function cikis() { if (D.mod === 'ar') takip.durdur(); modAyarla('giris'); hepsiniSifirla(); $('#tarama').hidden = true; D.yukHedef = 0.6 + aktif.tepe * 0.0125; D.kesin = true; ilerleme(); }
$('#ar').onclick = arBaslat; $('#kartsiz').onclick = kartsiz; $('#kartsiz2').onclick = kartsiz; $('#cik').onclick = cikis;
gec(Math.max(0, OYUNLAR.findIndex(o => o.no === +q.get('kart')))); modAyarla('giris'); { const b = $('#secim [aria-pressed=true]'); $('#secim').scrollLeft = b.offsetLeft - ($('#secim').clientWidth - b.offsetWidth) / 2; } D.kesin = true; cizer.setAnimationLoop(kare); document.body.classList.add('hazir');
if (q.has('sim')) (await import('./sim.js')).simKur(q.get('sim'));
if (q.has('test')) window.T = { async ilerlet(sn) { for (let i = 0; i < sn * 30; i++) { kare(once + 33.4); for (let k = 0; k < 8; k++) await null; } once = performance.now(); }, D, takip, kamera, OYUNLAR, get oyun() { return aktif; } };
