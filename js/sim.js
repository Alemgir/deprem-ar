// Geliştirici testi (?sim=dik veya ?sim=masa): kamera yerine kartı perspektifle çizen sahte görüntü verir.
import * as THREE from 'three';
export function simKur(tur) {
  navigator.mediaDevices.getUserMedia = async () => {
    const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); const dik = innerHeight > innerWidth; r.setSize(dik ? 720 : 1280, dik ? 1280 : 720);
    const s = new THREE.Scene(); s.background = new THREE.Color(0x9c8f7f); const c = new THREE.PerspectiveCamera(dik ? 62 : 42, dik ? 720 / 1280 : 1280 / 720, 0.1, 50); c.up.set(0, 0, 1);
    const T = await Promise.all([1, 2, 3, 4, 5].map(n => new THREE.TextureLoader().loadAsync(`assets/kart-${n}.png`))); T.forEach(t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; }); const t = T[(new URLSearchParams(location.search).get('kart') || 1) - 1];
    s.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1.4), new THREE.MeshBasicMaterial({ map: t })));
    window.simKart = n => { s.children[0].material.map = T[n - 1]; };
    window.simGizle = g => { s.children[0].visible = !g; };
    const bas = performance.now();
    setInterval(() => { const z = (performance.now() - bas) / 1000, a = Math.sin(z * 0.5) * 0.22; if (tur === 'masa') { c.up.set(0, 0, 1); c.position.set(Math.sin(a) * 1.7, -Math.cos(a) * 1.9, 1.75); } else { c.up.set(0, 1, 0); c.position.set(Math.sin(a) * 0.7, 0.1, 2.6); } c.lookAt(0, 0.05, 0); r.render(s, c); }, 33);
    return r.domElement.captureStream(30);
  };
}
