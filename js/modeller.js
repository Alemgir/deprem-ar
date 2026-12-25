// Tüm 3B modeller kodla üretilir (dış model dosyası ve lisans gerekmez).
// Birim: kartın genişliği = 1. Her eşya kendi merkezinde, yaklaşık 0.2 birim boyunda.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const RENK = { murekkep: 0x0b2429, petrol: 0x14424a, turuncu: 0xff5a1f, koyuTuruncu: 0xc93a0a, krem: 0xf3efe4, sari: 0xffcf3f };

export const M = (color, roughness = 0.6, metalness = 0, ek = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...ek });
export const krom = () => M(0xd5dadb, 0.22, 1);
export const cam = (color, opacity) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.06, transparent: true, opacity, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
export const kutu = (w, h, d, r = 0.012) => new RoundedBoxGeometry(w, h, d, 4, r);
export const silindir = (a, b, h, n = 40) => new THREE.CylinderGeometry(a, b, h, n);
export const torna = (nokta, n = 48) => new THREE.LatheGeometry(nokta.map(([x, y]) => new THREE.Vector2(x, y)), n);

export function p(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; m.receiveShadow = true;
  return m;
}
function grup(...c) { const g = new THREE.Group(); g.add(...c); return g; }
export function doku(w, h, ciz) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const yazi = (x, t, px, boy, renk, y) => { x.fillStyle = renk; x.font = `800 ${boy}px "Barlow Condensed", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, px, y); };
function arti(s, kalin, derin, mat, x, y, z) { return [p(kutu(s, s * 0.32, derin, 0.003), mat, x, y, z), p(kutu(s * 0.32, s, derin, 0.003), mat, x, y, z)]; }

function kumas() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.fillStyle = '#808080'; x.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#a8a8a8' : '#5c5c5c'; x.fillRect(i * 8 + 1, j * 8 + 1, 6, 6); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 9); return t;
}

export function cantaYap() {
  const bump = kumas();
  const K = (c, r = 0.72) => M(c, r, 0, { bumpMap: bump, bumpScale: 0.6 });
  const turuncu = K(RENK.turuncu), koyu = K(RENK.murekkep, 0.8), krem = M(RENK.krem, 0.35), sari = M(RENK.sari, 0.4, 0, { emissive: RENK.sari, emissiveIntensity: 0.18 });
  const g = new THREE.Group();
  const govde = new THREE.Group(); g.add(govde);
  const W = 0.46, H = 0.4, D = 0.27;

  govde.add(p(kutu(W, H, D, 0.055), turuncu, 0, H / 2, 0));
  // Ağız: koyu iç ve dikiş bandı
  govde.add(p(kutu(W - 0.05, 0.012, D - 0.05, 0.005), M(0x05090a, 1), 0, H + 0.001, 0));
  const agiz = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.028, 10, 4), koyu); // kare halka
  agiz.rotation.set(Math.PI / 2, 0, 0); agiz.geometry.rotateZ(Math.PI / 4); agiz.scale.set((W - 0.03) * 1.414, (D - 0.03) * 1.414, 1); agiz.position.y = H; agiz.castShadow = true; govde.add(agiz);
  // Reflektör şerit
  govde.add(p(kutu(W + 0.008, 0.05, D + 0.008, 0.02), krem, 0, 0.285, 0), p(kutu(W + 0.012, 0.016, D + 0.012, 0.007), sari, 0, 0.285, 0));
  // Ön cep
  const on = D / 2;
  govde.add(p(kutu(0.31, 0.18, 0.07, 0.028), koyu, 0, 0.125, on + 0.018), p(kutu(0.27, 0.008, 0.01, 0.003), krom(), 0, 0.186, on + 0.052), p(kutu(0.012, 0.034, 0.008, 0.003), M(RENK.sari, 0.4), 0.115, 0.168, on + 0.057));
  govde.add(...arti(0.085, 0, 0.012, krem, 0, 0.108, on + 0.054));
  // Askılar ve tokalar
  for (const s of [-1, 1]) {
    govde.add(p(kutu(0.034, 0.36, 0.014, 0.006), koyu, s * 0.186, 0.2, on + 0.006));
    govde.add(p(kutu(0.05, 0.034, 0.02, 0.006), krom(), s * 0.186, 0.235, on + 0.014));
    govde.add(p(kutu(0.05, 0.17, 0.17, 0.022), K(RENK.koyuTuruncu), s * (W / 2 + 0.012), 0.11, 0));
    const aski = p(new THREE.TorusGeometry(0.15, 0.018, 10, 28, Math.PI), koyu, s * 0.12, 0.21, -D / 2, 0, Math.PI / 2, 0); aski.geometry = aski.geometry.clone().rotateZ(-Math.PI / 2).scale(-0.5, 1.15, 1.4); govde.add(aski);
  }
  // Kapak: arkadan menteşeli kubbe
  const kapak = new THREE.Group(); kapak.position.set(0, H + 0.012, -D / 2 + 0.01); g.add(kapak);
  const s = new THREE.Shape(); const hw = W / 2 - 0.03; s.moveTo(-hw, 0); s.bezierCurveTo(-hw, 0.13, -hw * 0.55, 0.15, 0, 0.15); s.bezierCurveTo(hw * 0.55, 0.15, hw, 0.13, hw, 0); s.closePath();
  const kub = new THREE.ExtrudeGeometry(s, { depth: D - 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 5, curveSegments: 20 }); kub.translate(0, 0.02, 0.03 - 0.01);
  kapak.add(p(kub, turuncu), p(kutu(W + 0.004, 0.014, D + 0.004, 0.006), M(RENK.sari, 0.35, 0.3), 0, 0.002, D / 2 - 0.01));
  kapak.add(p(kutu(W - 0.05, 0.01, D - 0.05, 0.004), M(RENK.petrol, 0.85), 0, -0.006, D / 2 - 0.01));
  kapak.add(p(new THREE.TorusGeometry(0.062, 0.013, 12, 30, Math.PI), koyu, 0, 0.19, D / 2 - 0.02));
  // Kapaktaki isim etiketi
  const et = doku(512, 128, (x, w, h) => { x.fillStyle = '#f3efe4'; x.fillRect(0, 0, w, h); yazi(x, 'DEPREM ÇANTASI', w / 2, 82, '#0b2429', h / 2 + 6); });
  kapak.add(p(kutu(0.23, 0.058, 0.006, 0.003), [krem, krem, krem, krem, M(0xffffff, 0.5, 0, { map: et }), krem], 0, 0.082, D + 0.0));
  g.userData = { kapak, govde, agizY: H };
  return g;
}

const YAP = {
  su() {
    const sise = torna([[0, -0.115], [0.036, -0.115], [0.042, -0.108], [0.042, -0.05], [0.038, -0.044], [0.042, -0.038], [0.042, 0.03], [0.036, 0.058], [0.016, 0.082], [0.015, 0.1]]);
    const su = torna([[0, -0.111], [0.036, -0.111], [0.0385, -0.05], [0.0385, 0.03], [0.033, 0.052], [0, 0.052]]);
    const et = doku(1024, 256, (x, w, h) => { x.fillStyle = '#f3efe4'; x.fillRect(0, 0, w, h); x.fillStyle = '#1d7f9c'; x.fillRect(0, h - 60, w, 60); for (const k of [0.25, 0.75]) yazi(x, 'İÇME SUYU', w * k, 104, '#0b2429', 104); });
    return grup(p(su, M(0x4fb8dc, 0.15, 0, { transparent: true, opacity: 0.75 })), p(sise, cam(0xbfeaf7, 0.34)), p(silindir(0.0428, 0.0428, 0.052, 48).clone(), M(0xffffff, 0.45, 0, { map: et }), 0, 0.0, 0), p(silindir(0.019, 0.019, 0.024, 24), M(RENK.turuncu, 0.4), 0, 0.108, 0));
  },
  konserve() {
    const et = doku(1024, 384, (x, w, h) => { x.fillStyle = '#c93a0a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffcf3f'; x.fillRect(0, 40, w, 22); x.fillRect(0, h - 62, w, 22); for (const k of [0.25, 0.75]) { yazi(x, 'KONSERVE', w * k, 118, '#f3efe4', 165); yazi(x, 'NOHUT YEMEĞİ', w * k, 62, '#ffcf3f', 262); } });
    return grup(p(silindir(0.06, 0.06, 0.13, 56), [M(0xffffff, 0.42, 0, { map: et }), krom(), krom()]), p(new THREE.TorusGeometry(0.0595, 0.0045, 10, 56), krom(), 0, 0.067, 0, Math.PI / 2), p(new THREE.TorusGeometry(0.0595, 0.0045, 10, 56), krom(), 0, -0.067, 0, Math.PI / 2), p(new THREE.TorusGeometry(0.014, 0.0035, 8, 24), krom(), 0, 0.073, 0.014, Math.PI / 2 - 0.25), p(kutu(0.012, 0.004, 0.026, 0.002), krom(), 0, 0.071, -0.01));
  },
  ilkyardim() {
    const k = M(0xd3202a, 0.38), b = M(0xf8f7f3, 0.4);
    return grup(p(kutu(0.2, 0.13, 0.075, 0.022), k), p(kutu(0.204, 0.007, 0.079, 0.003), M(0x7f0d14, 0.6), 0, 0.022, 0), p(new THREE.CylinderGeometry(0.047, 0.047, 0.006, 48), b, 0, -0.004, 0.038, Math.PI / 2), ...arti(0.056, 0, 0.006, k, 0, -0.004, 0.043), p(new THREE.TorusGeometry(0.036, 0.008, 12, 28, Math.PI), M(RENK.murekkep, 0.5), 0, 0.062, 0), p(kutu(0.022, 0.03, 0.01, 0.004), krom(), -0.072, 0.022, 0.039), p(kutu(0.022, 0.03, 0.01, 0.004), krom(), 0.072, 0.022, 0.039));
  },
  fener() {
    const g = new THREE.Group(); const ic = new THREE.Group(); g.add(ic); ic.rotation.z = -0.95;
    const tut = torna([[0, -0.12], [0.021, -0.12], [0.024, -0.114], [0.024, 0.03], [0.04, 0.066], [0.042, 0.1], [0.038, 0.104]]);
    ic.add(p(tut, M(RENK.sari, 0.38)));
    for (let i = 0; i < 6; i++) ic.add(p(new THREE.TorusGeometry(0.0245, 0.003, 8, 36), M(RENK.murekkep, 0.7), 0, -0.095 + i * 0.016, 0, Math.PI / 2));
    ic.add(p(new THREE.TorusGeometry(0.041, 0.005, 10, 40), M(RENK.murekkep, 0.5), 0, 0.1, 0, Math.PI / 2), p(silindir(0.037, 0.037, 0.004), new THREE.MeshBasicMaterial({ color: 0xfff6d8 }), 0, 0.101, 0), p(kutu(0.014, 0.03, 0.01, 0.004), M(RENK.turuncu, 0.4), 0, 0.012, 0.024));
    const isik = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.2, 40, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying float v;void main(){v=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float v;void main(){gl_FragColor=vec4(1.,.86,.5,pow(v,2.)*.42);}' }));
    isik.rotation.x = Math.PI; isik.position.y = 0.2; ic.add(isik);
    return g;
  },
  radyo() {
    const yuz = doku(768, 480, (x, w, h) => { x.fillStyle = '#e8e0cc'; x.fillRect(0, 0, w, h); x.fillStyle = '#0b2429'; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { if (Math.hypot(i - 4, j - 4) < 4.6) { x.beginPath(); x.arc(80 + i * 34, 110 + j * 34, 10, 0, 7); x.fill(); } } x.fillStyle = '#0b2429'; x.fillRect(430, 80, 290, 120); x.fillStyle = '#ffb347'; x.fillRect(442, 92, 266, 96); x.fillStyle = '#5a2a00'; for (let i = 0; i < 14; i++) x.fillRect(456 + i * 18, 110, 4, i % 3 ? 22 : 40); x.fillStyle = '#c93a0a'; x.fillRect(560, 92, 7, 96); });
    const kab = M(0x1f6f7a, 0.42), krem = M(0xe8e0cc, 0.5);
    return grup(p(kutu(0.2, 0.128, 0.07, 0.018), kab), p(kutu(0.178, 0.108, 0.008, 0.003), [krem, krem, krem, krem, M(0xffffff, 0.55, 0, { map: yuz }), krem], 0, 0, 0.035), p(silindir(0.0145, 0.0165, 0.016, 28), krom(), 0.028, -0.032, 0.045, Math.PI / 2), p(silindir(0.0145, 0.0165, 0.016, 28), krom(), 0.066, -0.032, 0.045, Math.PI / 2), p(silindir(0.0025, 0.0032, 0.17, 10), krom(), 0.055, 0.135, -0.02, 0, 0, -0.42), p(new THREE.SphereGeometry(0.006, 14, 10), krom(), 0.09, 0.212, -0.02), p(kutu(0.11, 0.012, 0.022, 0.005), M(RENK.murekkep, 0.6), -0.02, 0.082, 0), p(kutu(0.012, 0.03, 0.02, 0.004), M(RENK.murekkep, 0.6), -0.072, 0.07, 0), p(kutu(0.012, 0.03, 0.02, 0.004), M(RENK.murekkep, 0.6), 0.032, 0.07, 0));
  },
  duduk() {
    const o = M(RENK.turuncu, 0.28), g = new THREE.Group();
    g.add(p(silindir(0.05, 0.05, 0.05, 48), o, -0.025, 0, 0, Math.PI / 2), p(kutu(0.11, 0.03, 0.05, 0.006), o, 0.04, 0.034, 0), p(kutu(0.03, 0.012, 0.036, 0.003), M(0x1a0a05, 0.9), 0.022, 0.046, 0), p(kutu(0.018, 0.034, 0.053, 0.004), M(RENK.krem, 0.4), 0.09, 0.034, 0), p(new THREE.SphereGeometry(0.018, 24, 16), M(RENK.sari, 0.5), -0.02, 0.004, 0.018), p(new THREE.TorusGeometry(0.014, 0.0035, 10, 24), krom(), -0.078, 0.018, 0));
    const ip = new THREE.CatmullRomCurve3([[-0.09, 0.018, 0], [-0.125, -0.02, 0.02], [-0.09, -0.085, 0.03], [0.01, -0.1, 0.02], [0.05, -0.065, -0.01], [-0.02, -0.06, -0.035], [-0.1, -0.05, -0.03]].map(a => new THREE.Vector3(...a)), true);
    g.add(p(new THREE.TubeGeometry(ip, 90, 0.0045, 8, true), M(RENK.murekkep, 0.7))); return g;
  },
  battaniye() {
    const yan = doku(256, 256, (x) => { x.fillStyle = '#2b7f8b'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#0f3d45'; x.lineWidth = 7; x.beginPath(); for (let a = 0; a < 34; a += 0.1) { const r = 6 + a * 3.5; x.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } x.stroke(); });
    const ust = doku(512, 512, (x) => { x.fillStyle = '#2b7f8b'; x.fillRect(0, 0, 512, 512); x.fillStyle = '#f3efe4'; x.fillRect(0, 90, 512, 34); x.fillRect(0, 388, 512, 34); x.fillStyle = '#ffcf3f'; x.fillRect(0, 140, 512, 12); x.fillRect(0, 360, 512, 12); });
    const g = new THREE.Group(); g.add(p(silindir(0.063, 0.063, 0.2, 48), [M(0xffffff, 0.95, 0, { map: ust }), M(0xffffff, 0.95, 0, { map: yan }), M(0xffffff, 0.95, 0, { map: yan })], 0, 0, 0, 0, 0, Math.PI / 2));
    for (const x of [-0.04, 0.04]) g.add(p(new THREE.TorusGeometry(0.0645, 0.006, 8, 48), M(0x5b3a1e, 0.6), x, 0, 0, 0, Math.PI / 2), p(kutu(0.02, 0.018, 0.01, 0.003), krom(), x, 0.0, 0.068));
    return g;
  },
  vazo() {
    const c = torna([[0, -0.1], [0.036, -0.1], [0.05, -0.07], [0.056, -0.03], [0.046, 0.012], [0.024, 0.04], [0.022, 0.056], [0.036, 0.074]]);
    const g = grup(p(c, cam(0x9fe0d4, 0.42)), p(torna([[0, -0.096], [0.033, -0.096], [0.047, -0.066], [0.052, -0.034], [0, -0.034]]), M(0x7cc7d8, 0.1, 0, { transparent: true, opacity: 0.5 })));
    [[-0.045, 0.15, 0.01, 0xe8447a], [0.04, 0.165, -0.01, 0xffcf3f], [0.0, 0.135, 0.035, 0xf3efe4]].forEach(([x, y, z, r]) => {
      g.add(p(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, -0.08, 0), new THREE.Vector3(x * 0.1, 0.05, z * 0.1), new THREE.Vector3(x, y, z)), 16, 0.0035, 6), M(0x3b7a3c, 0.7)));
      const cicek = new THREE.Group(); cicek.position.set(x, y, z); cicek.rotation.set(0.5, 0, -x * 6);
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, t = p(new THREE.SphereGeometry(0.016, 14, 10), M(r, 0.6), Math.cos(a) * 0.02, 0, Math.sin(a) * 0.02); t.scale.set(1, 0.45, 1); cicek.add(t); }
      cicek.add(p(new THREE.SphereGeometry(0.011, 14, 10), M(0x7a4a12, 0.8), 0, 0.006, 0)); g.add(cicek);
    });
    g.children.forEach(o => { o.position.y -= 0.03; }); return g;
  },
  kol() {
    const b = M(0xe9e6dc, 0.35), k = M(0x1a2528, 0.5), g = new THREE.Group(), ic = new THREE.Group(); g.add(ic); ic.rotation.x = 1.15; ic.scale.setScalar(1.12);
    ic.add(p(kutu(0.17, 0.04, 0.085, 0.019), b));
    for (const s of [-1, 1]) { const t = p(new THREE.CapsuleGeometry(0.025, 0.062, 8, 20), b, s * 0.074, -0.002, 0.034, Math.PI / 2, 0, s * -0.32); ic.add(t); ic.add(p(silindir(0.017, 0.019, 0.012, 28), k, s * 0.034, 0.024, 0.026), p(new THREE.SphereGeometry(0.017, 24, 12, 0, 7, 0, 1.2), M(0x5a6b72, 0.7), s * 0.034, 0.026, 0.026)); ic.add(p(kutu(0.05, 0.014, 0.016, 0.006), k, s * 0.055, 0.006, -0.045)); }
    ic.add(p(kutu(0.036, 0.008, 0.012, 0.003), k, -0.062, 0.022, -0.012), p(kutu(0.012, 0.008, 0.036, 0.003), k, -0.062, 0.022, -0.012));
    [[0, -1, 0xffcf3f], [1, 0, 0xff5a1f], [0, 1, 0x4fb8dc], [-1, 0, 0x5fbf8a]].forEach(([x, z, r]) => ic.add(p(silindir(0.0065, 0.0065, 0.01, 18), M(r, 0.35), 0.062 + x * 0.015, 0.022, -0.012 + z * 0.015)));
    return g;
  },
  mum() {
    const g = grup(p(torna([[0, -0.1], [0.07, -0.1], [0.078, -0.088], [0.074, -0.084], [0.05, -0.092], [0, -0.092]]), M(0xb88a3a, 0.3, 0.9)), p(torna([[0, -0.092], [0.034, -0.092], [0.034, 0.03], [0.036, 0.036], [0.029, 0.034], [0, 0.026]]), M(0xf7ecd2, 0.5, 0, { emissive: 0xffa040, emissiveIntensity: 0.16 })), p(silindir(0.002, 0.002, 0.024, 8), M(0x111111, 1), 0, 0.04, 0));
    const a = new THREE.Mesh(torna([[0, 0], [0.01, 0.01], [0.0125, 0.02], [0.007, 0.042], [0, 0.064]], 24), new THREE.MeshBasicMaterial({ color: 0xffb347 })), b = new THREE.Mesh(torna([[0, 0.004], [0.005, 0.012], [0.004, 0.026], [0, 0.038]], 20), new THREE.MeshBasicMaterial({ color: 0xfff3cf }));
    a.position.y = b.position.y = 0.044; b.position.z = 0.009; g.add(a, b); g.userData.alev = [a, b]; return g;
  },
};
export function esyaYap(id) {
  const g = new THREE.Group(), model = YAP[id](); g.add(model);
  const vur = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), new THREE.MeshBasicMaterial({ visible: false })); vur.userData.esya = id; g.add(vur);
  g.userData = { id, model, vur }; return g;
}

export function sahneDiski() {
  const g = new THREE.Group();
  const ust = doku(1024, 1024, (x, w) => {
    const r = w / 2; x.translate(r, r); x.fillStyle = '#0a262c'; x.fillRect(-r, -r, w, w);
    x.strokeStyle = '#2f7d86'; for (let i = 0; i < 120; i++) { x.save(); x.rotate(i / 120 * Math.PI * 2); x.lineWidth = i % 10 ? 2 : 6; x.globalAlpha = i % 10 ? 0.45 : 0.9; x.beginPath(); x.moveTo(0, r * 0.95); x.lineTo(0, r * (i % 10 ? 0.915 : 0.885)); x.stroke(); x.restore(); }
    x.globalAlpha = 0.35; x.lineWidth = 3; for (const k of [0.62, 0.36]) { x.beginPath(); x.arc(0, 0, r * k, 0, 7); x.stroke(); }
    x.globalAlpha = 1; x.strokeStyle = '#ff5a1f'; x.lineWidth = 5; x.beginPath(); for (let i = 0; i <= 720; i++) { const a = i / 720 * Math.PI * 2, e = Math.exp(-(((a - 1.57) / 0.5) ** 2)); const q = r * 0.79 + Math.sin(i * 2.1) * Math.sin(i * 0.7) * r * 0.055 * e; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.stroke();
  });
  const govde = p(silindir(0.68, 0.7, 0.035, 96), [M(0x0b2429, 0.3, 0.5), M(0xffffff, 0.75, 0, { map: ust, envMapIntensity: 0.25 }), M(0x0b2429, 0.6)], 0, -0.0175, 0); govde.castShadow = false;
  const hat = p(new THREE.TorusGeometry(0.685, 0.005, 10, 128), new THREE.MeshBasicMaterial({ color: RENK.turuncu }), 0, -0.006, 0, Math.PI / 2); hat.castShadow = false;
  g.add(govde, hat); g.userData.hat = hat; return g;
}
