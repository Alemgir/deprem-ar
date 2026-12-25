// Ses dosyası kullanmadan, Web Audio ile üretilen kısa efektler.
let ctx, acik = true;
try { acik = localStorage.getItem('ses') !== '0'; } catch {}
export const sesAcik = () => acik;
export function sesDegistir() { acik = !acik; try { localStorage.setItem('ses', acik ? '1' : '0'); } catch {} return acik; }
export function sesHazirla() { try { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } catch {} }
function nota(f, t = 0, sure = 0.18, tip = 'sine', g = 0.16, f2) {
  if (!ctx || !acik) return; const s = ctx.currentTime + t, o = ctx.createOscillator(), a = ctx.createGain();
  o.type = tip; o.frequency.setValueAtTime(f, s); if (f2) o.frequency.exponentialRampToValueAtTime(f2, s + sure);
  a.gain.setValueAtTime(0.0001, s); a.gain.exponentialRampToValueAtTime(g, s + 0.012); a.gain.exponentialRampToValueAtTime(0.0001, s + sure);
  o.connect(a).connect(ctx.destination); o.start(s); o.stop(s + sure + 0.02);
}
export const ses = {
  dokun: () => nota(520, 0, 0.09, 'triangle', 0.12, 760),
  dogru: () => [659, 880, 1175].forEach((f, i) => nota(f, i * 0.075, 0.26, 'triangle', 0.13)),
  yanlis: () => { nota(220, 0, 0.2, 'sawtooth', 0.05, 160); nota(165, 0.13, 0.3, 'sawtooth', 0.05, 110); },
  dus: () => nota(150, 0, 0.2, 'sine', 0.35, 52),
  bulundu: () => [392, 587, 784].forEach((f, i) => nota(f, i * 0.06, 0.4, 'sine', 0.12)),
  bitti: () => [523, 659, 784, 1047, 1319].forEach((f, i) => nota(f, i * 0.11, 0.55, 'triangle', 0.12)),
};
export const titres = (d) => { try { navigator.vibrate?.(d); } catch {} };
// Gürültü tabanlı sesler: sarsıntı uğultusu, cam, çarpma
let ham, ugultu;
function hamGurultu() { if (!ham) { ham = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = ham.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return ham; }
function hisirti(tip, f, sure, g, f2) { if (!ctx || !acik) return; const s = ctx.currentTime, k = ctx.createBufferSource(), z = ctx.createBiquadFilter(), a = ctx.createGain(); k.buffer = hamGurultu(); z.type = tip; z.frequency.setValueAtTime(f, s); if (f2) z.frequency.exponentialRampToValueAtTime(f2, s + sure); z.Q.value = 0.8; a.gain.setValueAtTime(g, s); a.gain.exponentialRampToValueAtTime(0.0001, s + sure); k.connect(z).connect(a).connect(ctx.destination); k.start(s, Math.random()); k.stop(s + sure); }
export function gurultu(siddet) { // sürekli uğultu, 0 = sessiz
  if (!ctx) return; const h = acik ? Math.min(1.2, siddet) : 0; if (!ugultu) { if (h < 0.02) return; const k = ctx.createBufferSource(), z = ctx.createBiquadFilter(), a = ctx.createGain(); k.buffer = hamGurultu(); k.loop = true; z.type = 'lowpass'; z.frequency.value = 120; a.gain.value = 0; k.connect(z).connect(a).connect(ctx.destination); k.start(); ugultu = { a, z }; }
  ugultu.a.gain.setTargetAtTime(h < 0.02 ? 0 : h * 0.75, ctx.currentTime, 0.08); ugultu.z.frequency.setTargetAtTime(80 + h * 110, ctx.currentTime, 0.1);
}
let sonCat = 0;
Object.assign(ses, {
  cam: () => { hisirti('highpass', 3200, 0.5, 0.22); [2637, 3520, 4186, 3136].forEach((f, i) => nota(f, 0.03 + i * 0.05, 0.22, 'sine', 0.05)); },
  cat: g => { if (!ctx || ctx.currentTime - sonCat < 0.06) return; sonCat = ctx.currentTime; hisirti('lowpass', 900, 0.12, 0.16 * g, 200); },
  gicir: () => nota(95, 0, 0.5, 'sawtooth', 0.045, 170), kopma: () => { hisirti('bandpass', 1800, 0.12, 0.3); },
  dur: () => nota(620, 0, 0.7, 'sine', 0.12, 70), geri: () => { nota(110, 0, 1.2, 'triangle', 0.1, 880); hisirti('bandpass', 300, 1.2, 0.06, 3000); },
});
ses.matkap = () => { nota(150, 0, 0.26, 'sawtooth', 0.05, 230); hisirti('bandpass', 1400, 0.26, 0.07, 2200); };
ses.kivilcim = () => hisirti('highpass', 5000, 0.09, 0.05);
ses.adim = n => nota(440 * 2 ** (Math.min(n, 12) / 12), 0, 0.1, 'triangle', 0.09);
