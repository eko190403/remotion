// AUDIO AFTERGLOW -> action/audio-afterglow.m4a (90 dtk, tanpa VO). Musik disintesis di sini; SFX & hujan dari sampel CC0 (../../sfx-unduhan/bank-sfx.js). Jalankan: node audio-afterglow.js
// Satu lagu build bertahap (D minor -> D mayor setelah drop):
//   hook berlari (120) -> EMP: kota padam, musik ikut mati -> sunyi + denyut kapsul -> tema Garda (braam) -> kilas balik kotak musik hangat,
//   dengung tinggi, sunyi -> kejar (128) -> slow-mo teredam -> duel jembatan, beku, IMPACT -> kantor: hanya detak -> transformasi naik
//   -> duel atap (140) -> 1% tegang -> soket: inti kacau, gema kotak musik sumbang -> HENING TOTAL 68.0–69.6 -> jarang -> riser
//   -> DROP 75.9 (lambang menyatu, D mayor) -> kota menyala -> tenang, tos -> judul, satu tetes hujan (loop).
"use strict";
const fs = require("fs"), path = require("path"), { execFileSync, spawnSync } = require("child_process");
const SR = 44100, DUR = 98, N = DUR * SR, PI2 = Math.PI * 2;
// 98 dtk: blok duel atap baru 52–67 disisipkan. Kejadian lama ditulis dengan waktu LAMA lalu digeser oleh GS():
// lama <57.5 tetap · 57.5–59 (+5.5 -> 63–64.5) · >=59 (+8). GS hanya aktif pada bagian "lama sesudah duel".
const G98 = (t) => (t < 57.5 ? t : t < 59 ? t + 5.5 : t + 8), ID = (t) => t; let GS = ID;
const petaTbl = (P, tambah) => P.map(([t, v]) => [G98(t), v]).concat(tambah || []).sort((a, b) => a[0] - b[0]);
const DIR = path.join(__dirname, "_audio"); fs.mkdirSync(DIR, { recursive: true });
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, nz = () => rnd() * 2 - 1;
const bus = () => [new Float32Array(N), new Float32Array(N)];
const M = bus(), S = bus(), A = bus();   // musik, sfx, ambience
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12), cl = (x, a, b) => Math.min(b, Math.max(a, x));
const tulis = (B, i, v, pan) => { if (i < 0 || i >= N) return; const p = cl(pan || 0, -1, 1); B[0][i] += v * (1 - p) * 0.7071 * 1.0; B[1][i] += v * (1 + p) * 0.7071; };
// filter state-variable (TPT) — lp/bp/hp dengan cutoff berubah
function svf() { let s1 = 0, s2 = 0; return (x, f, q) => { const g = Math.tan(Math.PI * cl(f, 20, SR * 0.45) / SR), k = 1 / (q || 0.707), a1 = 1 / (1 + g * (g + k)); const v1 = a1 * (s1 + g * (x - s2)), v2 = s2 + g * v1; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2; return { lp: v2, bp: v1, hp: x - k * v1 - v2 }; }; }
const env = (u, a, d) => (u < 0 ? 0 : u < a ? u / a : Math.exp(-(u - a) / d));
const adsr = (u, dur, a, r) => (u < 0 || u > dur + r ? 0 : u < a ? u / a : u < dur ? 1 : 1 - (u - dur) / r);
function tiap(t0, dur, f) { t0 = GS(t0); const i0 = Math.max(0, Math.round(t0 * SR)), i1 = Math.min(N, Math.round((t0 + dur) * SR)); for (let i = i0; i < i1; i++) f(i, (i - t0 * SR) / SR); }

// ======================= INSTRUMEN MUSIK =======================
function kick(t, v) { let ph = 0; tiap(t, 0.5, (i, u) => { const f = 45 + 120 * Math.exp(-u / 0.03); ph += PI2 * f / SR; const s = Math.sin(ph) * env(u, 0.002, 0.16) + (u < 0.004 ? nz() * 0.4 : 0); tulis(M, i, Math.tanh(s * 1.6) * v, 0); }); }
function snare(t, v) { const F = svf(); tiap(t, 0.3, (i, u) => { const n = F(nz(), 1900, 0.8).bp * env(u, 0.001, 0.09) * 2.2 + Math.sin(PI2 * 190 * u) * env(u, 0.001, 0.05) * 0.6; tulis(M, i, n * v, 0.05); }); }
function hat(t, v, pan) { const F = svf(); tiap(t, 0.08, (i, u) => tulis(M, i, F(nz(), 8000, 0.7).hp * env(u, 0.0005, 0.018) * v, pan || 0.2)); }
function tom(t, v, f) { let ph = 0; tiap(t, 0.5, (i, u) => { ph += PI2 * (f * (1 + 0.5 * Math.exp(-u / 0.04))) / SR; tulis(M, i, Math.sin(ph) * env(u, 0.002, 0.18) * v, -0.15); }); }
function sub(t, dur, m, v) { const f = mtof(m); tiap(t, dur + 0.1, (i, u) => tulis(M, i, Math.tanh(Math.sin(PI2 * f * u) * 1.3) * adsr(u, dur, 0.01, 0.08) * v, 0)); }
function pluck(t, m, v, dur, cut, pan, wave) { const f = mtof(m), F = svf(); let ph = 0; tiap(t, dur + 0.05, (i, u) => { ph = (ph + f / SR) % 1; const raw = wave === "sq" ? (ph < 0.5 ? 1 : -1) : 2 * ph - 1; const c = cut * (0.25 + 0.75 * Math.exp(-u / 0.12)); tulis(M, i, F(raw, c, 1.2).lp * env(u, 0.003, dur * 0.35) * v, pan || 0); }); }
function pad(t, dur, notes, v, cut, pan) { notes.forEach((m, k) => { const f = mtof(m); [-0.09, 0, 0.11].forEach((dt, j) => { const F = svf(); let ph = rnd(); const fr = f * Math.pow(2, dt / 12), p = cl((pan || 0) + (j - 1) * 0.5, -1, 1);
  tiap(t, dur + 1.2, (i, u) => { ph = (ph + fr / SR) % 1; tulis(M, i, F(2 * ph - 1, cut || 1400, 0.7).lp * adsr(u, dur, Math.min(0.8, dur * 0.3), 1.1) * v / notes.length, p); }); }); }); }
function braam(t, dur, m, v) { [m, m + 7, m + 12, m - 12].forEach((n, k) => { const f = mtof(n); [-0.15, 0.12].forEach((dt, j) => { const F = svf(); let ph = rnd(); const fr = f * Math.pow(2, dt / 12);
  tiap(t, dur + 0.8, (i, u) => { ph = (ph + fr / SR) % 1; const c = 200 + 2600 * Math.exp(-u / 0.5) * Math.min(1, u / 0.05); tulis(M, i, Math.tanh(F(2 * ph - 1, c, 1.5).lp * 2) * adsr(u, dur, 0.03, 0.8) * v * (k === 3 ? 1.2 : 0.6), j ? 0.4 : -0.4); }); }); }); }
function lonceng(t, m, v, pan, dur) { const f = mtof(m); tiap(t, dur || 2.2, (i, u) => { const mod = Math.sin(PI2 * f * 3.5 * u) * 2.2 * Math.exp(-u / 0.25); tulis(M, i, Math.sin(PI2 * f * u + mod) * env(u, 0.002, (dur || 2.2) * 0.35) * v, pan || 0); }); }
function kotakMusik(t, m, v, wob, pan) { const f = mtof(m); tiap(t, 1.6, (i, u) => { const w = 1 + (wob || 0) * Math.sin(PI2 * 5.5 * u) * 0.012; tulis(M, i, (Math.sin(PI2 * f * w * u) + 0.25 * Math.sin(PI2 * 2 * f * w * u) + 0.08 * Math.sin(PI2 * 4.1 * f * u)) * env(u, 0.002, 0.45) * v, pan || 0); }); }
function riser(t, dur, v) { const F = svf(); let ph = 0; tiap(t, dur, (i, u) => { const k = u / dur, f = 300 + 7000 * k * k; ph += PI2 * (mtof(50) * (1 + 1.5 * k * k)) / SR; tulis(M, i, (F(nz(), f, 2).bp * 1.6 + Math.sin(ph) * 0.25) * k * k * v, Math.sin(u * 3) * 0.3); }); }
function swellTerbalik(t, dur, notes, v) { notes.forEach((m) => { const f = mtof(m); tiap(t, dur, (i, u) => { const k = u / dur; tulis(M, i, Math.sin(PI2 * f * u) * Math.pow(k, 3) * v / notes.length, 0); }); }); }
function jatuh(t, v) { let ph = 0; tiap(t, 1.4, (i, u) => { ph += PI2 * (30 + 260 * Math.exp(-u / 0.25)) / SR; tulis(M, i, Math.tanh(Math.sin(ph) * 2) * env(u, 0.005, 0.5) * v, 0); }); }
function dengung(t, dur, f, v) { tiap(t, dur, (i, u) => { const k = u / dur; tulis(M, i, Math.sin(PI2 * f * (1 + 0.15 * k) * u) * (0.2 + 0.8 * k) * v, 0); }); }
function drone(t, dur, m, v, cut) { [m, m + 0.06, m + 12].forEach((n, k) => { const f = mtof(n), F = svf(); let ph = rnd(); tiap(t, dur + 1, (i, u) => { ph = (ph + f / SR) % 1; tulis(M, i, F(2 * ph - 1, cut || 300, 0.9).lp * adsr(u, dur, 1.0, 1.0) * v / 3, k ? 0.3 : -0.3); }); }); }

// pola ketukan
const DM = [[38, [62, 65, 69]], [34, [58, 62, 65]], [41, [60, 65, 69]], [36, [60, 64, 67]]];   // Dm Bb F C
const DMAJ = [[38, [62, 66, 69]], [45, [61, 64, 69]], [47, [62, 66, 71]], [43, [62, 67, 71]]]; // D A Bm G
function groove(a, b, bpm, prog, o) { const B = 60 / bpm; let bar = 0; for (let t = a; t < b - 0.01; t += B * 4, bar++) { const [root, ch] = prog[bar % prog.length];
  for (let k = 0; k < 4; k++) { const tb = t + k * B; if (tb >= b) break;
    if (o.kick) kick(tb, o.kick); if (o.snare && k % 2 === 1) snare(tb, o.snare); if (o.hat) { hat(tb + B / 2, o.hat, 0.3); if (o.hat16) { hat(tb + B / 4, o.hat * 0.5, -0.3); hat(tb + 3 * B / 4, o.hat * 0.5, -0.3); } }
    if (o.bas) for (let s = 0; s < 2; s++) if (tb + s * B / 2 < b) pluck(tb + s * B / 2, root + (s ? 12 : 0), o.bas, B / 2, 900, 0, "saw");
    if (o.arp) for (let s = 0; s < 4; s++) { const ts = tb + s * B / 4; if (ts < b) pluck(ts, ch[(k * 4 + s) % 3] + 12, o.arp, B / 4, o.arpCut || 2600, s % 2 ? 0.35 : -0.35, "sq"); } }
  if (o.pad) pad(t, Math.min(B * 4, b - t), ch, o.pad, o.padCut || 1500); if (o.sub) sub(t, Math.min(B * 4, b - t) - 0.05, root - 12, o.sub); } }

// ======================= SKOR =======================
// 0–4.3 HOOK: lari, D minor 120, jejak emas
groove(0, 3.6, 120, DM, { kick: 0.55, snare: 0.32, hat: 0.12, hat16: true, bas: 0.22, arp: 0.07, sub: 0.25, pad: 0.06 });
braam(0, 1.6, 38, 0.18); riser(2.2, 1.4, 0.12);
jatuh(3.62, 0.6); drone(3.7, 4.0, 38, 0.12, 180);                    // EMP lewat: musik mati, tinggal dengung rendah
// 4.3–8 sunyi + denyut kapsul (dua nada lembut), lonceng sarung tangan tua
for (let t = 4.4; t < 8.0; t += 0.82) { sub(t, 0.12, 38, 0.18); sub(t + 0.2, 0.1, 38, 0.1); }
lonceng(6.45, 69, 0.06, 0.2); lonceng(6.62, 74, 0.05, -0.2); lonceng(6.8, 76, 0.045, 0.1);   // motif emas (ditanam)
// 8–12 tema Garda
drone(8.0, 4.2, 38, 0.16, 220); braam(9.05, 1.8, 31, 0.2); tom(9.05, 0.4, 70);
for (let t = 10.0; t < 12.0; t += 0.5) pluck(t, 50, 0.08, 0.4, 700, 0, "saw");
dengung(11.0, 0.35, 2600, 0.03);
// 12–17.6 KILAS BALIK: kotak musik hangat (F mayor), lalu membengkak & dengung tinggi
pad(12.0, 4.6, [53, 60, 65], 0.07, 900, 0); [77, 81, 84, 81, 79, 77, 76, 72].forEach((m, k) => kotakMusik(12.05 + k * 0.45, m, 0.055, 1, k % 2 ? 0.2 : -0.2));
pad(14.0, 2.4, [52, 58, 63], 0.06, 1200, 0); riser(14.2, 1.8, 0.08); dengung(15.4, 1.45, 3400, 0.05);
// 16.85–17.6 hening; 17.6 match cut: dentum rendah
kick(17.62, 0.5); braam(17.62, 0.5, 26, 0.2);
// 18–30 KEJAR 128
groove(18.0, 25.0, 128, DM, { kick: 0.55, snare: 0.36, hat: 0.13, hat16: true, bas: 0.24, arp: 0.075, sub: 0.25, pad: 0.05 });
tom(23.1, 0.4, 90); tom(23.3, 0.4, 75); riser(23.4, 1.6, 0.12);
// 25–26.6 slow-mo 0.2x: tahan, teredam (filter master), swell terbalik ke pendaratan
pad(25.0, 1.6, [50, 57, 62, 65], 0.08, 700); swellTerbalik(25.2, 1.4, [62, 69, 74], 0.12);
kick(26.62, 0.6); braam(26.62, 0.8, 38, 0.18);
groove(26.7, 30.0, 128, DM, { kick: 0.5, snare: 0.3, hat: 0.11, bas: 0.22, arp: 0.06, sub: 0.22 });
// 30–33 rebutan: kluster naik
for (let k = 0; k < 6; k++) pad(30.0 + k * 0.5, 3.0 - k * 0.5, [62 + k, 63 + k], 0.035, 1600, k % 2 ? 0.4 : -0.4);
for (let t = 30.0; t < 33.0; t += 60 / 128) { kick(t, 0.4); pluck(t, 38, 0.18, 0.2, 800, 0, "saw"); }
// 33–35 beku: nada tinggi tertahan + detak berat
dengung(33.0, 3.0, 1760, 0.025); kick(33.1, 0.5); kick(34.1, 0.45); kick(35.1, 0.45);
// 36.0 IMPACT + 36.2–39 jatuh
braam(36.0, 2.0, 26, 0.35); kick(36.0, 0.9); jatuh(36.2, 0.4); drone(36.4, 3.0, 38, 0.1, 400);
// 39–41 slow-mo menembus kaca: swell; 41–42 kapsul meluncur
swellTerbalik(39.0, 2.0, [57, 62, 69], 0.1); pad(39.0, 2.4, [50, 57], 0.05, 600);
// 42–45 kantor: hanya detak (lihat SFX) + drone sangat rendah
drone(42.0, 6.0, 38, 0.1, 160);
// 45–48 ungu merayap: denyut tegang kembali
for (let t = 45.0; t < 48.0; t += 0.25) pluck(t, t < 46.5 ? 38 : 41, 0.1 * (t - 44) / 4, 0.2, 500 + (t - 45) * 400, 0, "saw");
lonceng(47.1, 69, 0.06, 0.2); lonceng(47.3, 74, 0.055, -0.2); lonceng(47.5, 77, 0.05, 0.1);   // motif emas (sarung tangan tua)
// 48–52 transformasi: arp naik + riser, musik naik
groove(48.0, 50.6, 128, DM, { kick: 0.4, hat: 0.1, hat16: true, arp: 0.08, arpCut: 1800, sub: 0.22 }); riser(48.4, 2.2, 0.15);
braam(50.6, 1.4, 38, 0.3); kick(50.6, 0.8); groove(50.6, 52.0, 128, DM, { kick: 0.6, snare: 0.4, hat: 0.14, hat16: true, bas: 0.26, arp: 0.09, sub: 0.28, pad: 0.07 });
// 52–67 BLOK DUEL ATAP (waktu baru): terjang -> lontaran emas 53.1 -> hantam atap 54.4 -> duel 140 -> slow-mo adu tinju 58.9–59.6 (kena 59.5)
// -> duel lanjut -> bantingan 61.6 -> dial 62.4 -> riser -> impact 63.0 (= 57.5 lama, digeser)
groove(52.0, 53.1, 140, DM, { kick: 0.6, snare: 0.42, hat: 0.15, hat16: true, bas: 0.27, arp: 0.085, sub: 0.28, pad: 0.06 });
braam(53.1, 1.3, 38, 0.26); riser(53.1, 1.25, 0.1); kick(54.4, 0.85); braam(54.4, 1.0, 33, 0.2);
groove(55.0, 58.9, 140, DM, { kick: 0.62, snare: 0.44, hat: 0.15, hat16: true, bas: 0.28, arp: 0.09, sub: 0.28, pad: 0.06 });
pad(58.9, 0.8, [50, 57, 62], 0.06, 500); swellTerbalik(58.95, 0.55, [50, 57, 62, 69], 0.12); braam(59.5, 1.2, 31, 0.24); kick(59.5, 0.85);
groove(59.75, 61.6, 140, DM, { kick: 0.62, snare: 0.44, hat: 0.16, hat16: true, bas: 0.28, arp: 0.09, sub: 0.28, pad: 0.06 });
kick(61.62, 0.85); braam(61.62, 0.9, 33, 0.18); drone(61.9, 1.1, 38, 0.08, 900); riser(61.7, 1.3, 0.14);
GS = G98;   // ---- mulai sini: musik lama sesudah duel, waktu lama -> digeser ----
// 57.5 impact; 57.7–59 slow-mo 0.4
braam(57.5, 1.6, 26, 0.34); kick(57.5, 0.9); pad(57.7, 1.3, [50, 57, 62], 0.07, 600);
// 59–62 1%: tegang, denyut tersendat
drone(59.0, 3.2, 38, 0.12, 500); for (const t of [59.2, 60.0, 60.5, 61.5]) { sub(t, 0.12, 38, 0.2); }
// 62–68 soket: inti kacau, gema kotak musik sumbang
drone(62.0, 6.0, 37, 0.13, 700); pad(63.5, 4.5, [62, 63, 68], 0.05, 2000);
[77, 81, 84, 81, 79, 77].forEach((m, k) => kotakMusik(63.6 + k * 0.5, m - 0.5 + (k % 2) * 0.7, 0.04, 3, k % 2 ? 0.3 : -0.3));
braam(65.0, 2.0, 31, 0.13); dengung(66.5, 1.5, 2200, 0.02);
// 68.0–69.6 HENING TOTAL (diatur di master)
// 69.6–74.6 jarang: satu nada rendah, kilatan kotak musik, dial
drone(69.6, 5.0, 38, 0.07, 250); kotakMusik(71.02, 81, 0.05, 1, 0); kotakMusik(71.2, 77, 0.04, 1, 0);
lonceng(73.5, 81, 0.05, 0, 3);    // dial berubah putih
riser(74.6, 1.3, 0.16); swellTerbalik(74.9, 1.0, [62, 66, 69, 74], 0.14);
// 75.9 DROP: D mayor
braam(75.9, 2.5, 38, 0.3); kick(75.9, 0.95); [74, 78, 81, 86].forEach((m, k) => lonceng(75.95 + k * 0.08, m, 0.07, k % 2 ? 0.3 : -0.3, 3));
groove(76.0, 84.0, 120, DMAJ, { kick: 0.58, snare: 0.36, hat: 0.13, hat16: true, bas: 0.25, arp: 0.08, arpCut: 3200, sub: 0.27, pad: 0.08, padCut: 2200 });
[69, 74, 76, 78, 81].forEach((m, k) => lonceng(78.4 + k * 0.2, m + 12, 0.05, k % 2 ? 0.35 : -0.35));   // kota menyala
// 84–88 duduk: tenang, motif emas versi mayor
pad(84.0, 4.2, [50, 57, 62, 66], 0.08, 1300); [69, 74, 76, 78].forEach((m, k) => kotakMusik(84.3 + k * 0.7, m + 12, 0.05, 0, k % 2 ? 0.2 : -0.2));
lonceng(86.25, 86, 0.06, 0, 3);   // tos: lambang kecil menyala
// 88–90 judul: akor akhir + swell, berhenti untuk tetes hujan
pad(88.0, 1.4, [38, 50, 57, 62, 66, 69], 0.1, 1800); braam(88.05, 1.2, 38, 0.18);

GS = ID;
// jeda 64.5–67 (waktu baru): Garda tergeletak, Sena terengah
drone(64.5, 2.5, 38, 0.1, 500); pad(65.0, 2.0, [50, 53, 57], 0.04, 900);
// ======================= SFX =======================
function whoosh(t, dur, v, pan) { const F = svf(); tiap(t, dur, (i, u) => { const k = u / dur, e = Math.sin(Math.PI * k) ** 2; tulis(S, i, F(nz(), 400 + 2600 * k, 1.4).bp * e * v * 1.8, (pan || 0) * (2 * k - 1)); }); }
function impak(t, v) { const F = svf(); let ph = 0; tiap(t, 1.2, (i, u) => { ph += PI2 * (40 + 90 * Math.exp(-u / 0.05)) / SR; tulis(S, i, Math.tanh(Math.sin(ph) * 2) * env(u, 0.002, 0.3) * v + F(nz(), 2500, 0.6).lp * env(u, 0.001, 0.08) * v * 0.9, 0); }); }
function kaca(t, v, dur) { const F = svf(); tiap(t, 0.5, (i, u) => tulis(S, i, F(nz(), 5000, 0.7).hp * env(u, 0.001, 0.07) * v, 0));
  for (let k = 0; k < 46; k++) { const t0 = t + Math.pow(rnd(), 2) * (dur || 1.2), f = 2200 + rnd() * 5200, d = 0.04 + rnd() * 0.18, p = nz(), a = (0.3 + rnd() * 0.7) * v * 0.35; tiap(t0, d * 4, (i, u) => tulis(S, i, Math.sin(PI2 * f * u) * env(u, 0.0005, d) * a, p)); } }
function emp(t, v) { let ph = 0; const F = svf(); tiap(t, 1.3, (i, u) => { ph = (ph + (40 + 900 * Math.exp(-u / 0.25)) / SR) % 1; tulis(S, i, F(2 * ph - 1, 3000 * Math.exp(-u / 0.4) + 200, 2).lp * env(u, 0.005, 0.45) * v, 0); }); kretek(t, 0.6, v * 0.6); }
function kretek(t, dur, v) { const F = svf(); let sisa = 0, amp = 0; tiap(t, dur, (i, u) => { if (sisa <= 0 && rnd() < 0.004) { sisa = 40 + rnd() * 300; amp = rnd(); } let x = 0; if (sisa > 0) { x = nz() * amp; sisa--; } tulis(S, i, F(x, 3200, 1.5).bp * v * 2.4 * (1 - u / dur * 0.5), 0.2); }); }
function bip(t, v, f, d) { tiap(t, (d || 0.12) + 0.02, (i, u) => tulis(S, i, Math.sin(PI2 * (f || 1000) * u) * adsr(u, d || 0.12, 0.004, 0.02) * v, 0)); }
function jantung(t, v) { [0, 0.2].forEach((dt, k) => { let ph = 0; tiap(t + dt, 0.3, (i, u) => { ph += PI2 * (48 + 30 * Math.exp(-u / 0.03)) / SR; tulis(S, i, Math.sin(ph) * env(u, 0.004, 0.08) * v * (k ? 0.7 : 1), 0); }); }); }
function desis(t, dur, v, f) { const F = svf(); tiap(t, dur, (i, u) => tulis(S, i, F(nz(), f || 3000, 0.6).hp * adsr(u, dur - 0.2, 0.05, 0.2) * v, 0)); }
function langkah(t, v) { const F = svf(); tiap(t, 0.12, (i, u) => tulis(S, i, F(nz(), 1400, 1).bp * env(u, 0.001, 0.025) * v * 1.8, nz() * 0.2)); }
function dentang(t, v) { [523, 1340, 2210, 3170].forEach((f, k) => tiap(t, 1.5, (i, u) => tulis(S, i, Math.sin(PI2 * f * u) * env(u, 0.001, 0.4 / (k + 1)) * v / (k + 1), 0.1))); }
function derit(t, dur, v) { const F = svf(); let ph = 0; tiap(t, dur, (i, u) => { ph = (ph + (60 + 25 * Math.sin(u * 13) + 10 * nz()) / SR) % 1; tulis(S, i, F(2 * ph - 1, 900, 4).bp * adsr(u, dur - 0.1, 0.05, 0.1) * v * 2, -0.2); }); }
function klik(t, v) { tiap(t, 0.02, (i, u) => tulis(S, i, nz() * env(u, 0.0002, 0.003) * v, 0)); }
function seret(t, dur, v) { const F = svf(); tiap(t, dur, (i, u) => tulis(S, i, F(nz(), 700, 0.8).bp * (0.5 + 0.5 * Math.sin(u * 9)) * adsr(u, dur - 0.1, 0.05, 0.1) * v, 0)); }
function tetes(t, v) { let ph = 0; tiap(t, 0.15, (i, u) => { ph += PI2 * (900 + 1800 * Math.min(1, u / 0.03)) / SR; tulis(S, i, Math.sin(ph) * env(u, 0.001, 0.025) * v, 0); }); }
function cipratan(t, v) { const F = svf(); tiap(t, 0.4, (i, u) => tulis(S, i, F(nz(), 2500, 0.8).bp * env(u, 0.002, 0.09) * v * 2, nz() * 0.3)); }
function dengungKapsul(a, b, v) { tiap(a, b - a, (i, u) => { const p = 0.6 + 0.4 * Math.sin(PI2 * 1.2 * u); tulis(S, i, (Math.sin(PI2 * 110 * u) * 0.6 + Math.sin(PI2 * 220 * u) * 0.3) * p * v * adsr(u, b - a - 0.2, 0.1, 0.2), 0); }); }

// ---------- SAMPEL UNDUHAN (CC0, pustaka/sfx-unduhan) — sintetis tinggal: dengung kapsul, bip monitor, seret, derit, sub dentum ----------
const BS = require("../../sfx-unduhan/bank-sfx.js");
const giliran = {}; const pilih = (n) => (giliran[n] = ((giliran[n] || 0) % BS.jumlah(n)) + 1);   // varian bergilir, tak berulang beruntun
const sfx = (nama, t, v, o) => BS.taruh(S, nama, GS(t), v, Object.assign({ varian: pilih(nama) }, o || {}));
const WUS = [0.75, 1.85, 2.95, 4.0]; let wk = 0;   // 4 sapuan ±1 dtk di whoosh_panjang, puncak ±0.45 dtk dari awal potongan
function wus(t, dur, v, pan) { const rate = cl(1.0 / dur, 0.7, 1.4); sfx("whoosh_panjang", t + dur / 2 - 0.45 / rate, v, { varian: 1, mulai: WUS[wk++ % 4], durasi: 1.0, rate, pan: pan || 0, fade: 0.15 }); }
const lub = (t, v) => sfx("jantung", t, v, { durasi: 0.6, fade: 0.1 });   // satu lub-dub
const pukul = (t, v, pan) => { sfx("swish", t - 0.1, v * 0.45, { pan: -pan }); sfx("pukul", t, v, { pan }); };

// 0–4.3
for (let t = 0.15; t < 3.0; t += 0.36) sfx("langkah_basah", t, 0.3, { pan: nz() * 0.15 });
sfx("cipratan", 2.45, 0.18); sfx("cipratan", 2.81, 0.12, { rate: 1.15 }); dengungKapsul(0, 8.0, 0.025);
wus(3.0, 0.9, 0.3, 0.6); sfx("listrik_padam", 3.5, 0.35); sfx("listrik_kretek", 3.6, 0.1, { mulai: 0.2, durasi: 0.8, fade: 0.3 });
// 4.3–8
bip(5.4, 0.08, 1000); bip(6.25, 0.07, 1000);
// 8–12 Garda memukul papan, EMP, visor
sfx("listrik_hantam", 9.0, 0.35, { varian: 1 }); sfx("hantam", 9.05, 0.28); sfx("listrik_padam", 9.1, 0.18, { rate: 0.85 });
sfx("listrik_kretek", 9.2, 0.09, { mulai: 0.2, durasi: 0.9, fade: 0.3 }); wus(11.0, 0.4, 0.12, -0.5);
// kilas balik: dengung tinggi 15.4–16.85 (di musik), lalu hening; abu
desis(17.0, 0.6, 0.02, 5000);
// 18–30 kejar
wus(18.0, 0.5, 0.22, -0.5); for (let t = 18.4; t < 19.2; t += 0.33) sfx("langkah_basah", t, 0.26);
sfx("hantam", 19.43, 0.4); sfx("cipratan", 19.43, 0.22); sfx("listrik_derak", 19.45, 0.15);
for (let t = 20.0; t < 21.5; t += 0.3) { sfx("langkah_basah", t, 0.2, { pan: -0.1 }); sfx("langkah", t + 0.15, 0.13, { pan: 0.1 }); }
seret(21.6, 1.0, 0.12); wus(21.6, 0.8, 0.2, 0.5);
sfx("pukul", 23.15, 0.35, { rate: 0.8 }); sfx("logam_ting", 23.17, 0.1); sfx("desis", 23.15, 0.22, { varian: 1, durasi: 0.9, fade: 0.3 }); sfx("listrik_derak", 23.2, 0.13);
wus(24.4, 0.6, 0.3, 0.5);
sfx("hantam", 26.62, 0.5, { rate: 0.85 }); impak(26.62, 0.22); sfx("kaca_pecah", 26.6, 0.5); sfx("kaca_jatuh", 26.95, 0.3, { pan: -0.3 }); sfx("kaca_jatuh", 27.35, 0.2, { pan: 0.3 });   // menjebol atap kaca jembatan for (let t = 27.3; t < 28.2; t += 0.33) sfx("langkah", t, 0.18);
sfx("hantam", 28.95, 0.42); sfx("kaca_ketuk", 29.0, 0.13);
// 30–36 rebutan, beku
dengungKapsul(30.0, 33.0, 0.05); sfx("listrik_kretek", 30.0, 0.11, { durasi: 3.0, fade: 0.4 }); desis(31.5, 1.4, 0.04, 4000);
wus(32.9, 0.5, 0.3, 0); sfx("listrik_hantam", 33.0, 0.42, { varian: 1 }); impak(33.05, 0.22);
sfx("kaca_ketuk", 34.6, 0.25, { rate: 1.2 }); sfx("logam_ting", 34.62, 0.1);   // topeng retak
// 36.0 impact frame
sfx("ledakan", 36.0, 0.55, { varian: 1 }); impak(36.0, 0.5); sfx("runtuh", 36.02, 0.5, { varian: 1 }); sfx("kaca_pecah", 36.05, 0.42); sfx("kaca_jatuh", 36.4, 0.28);
derit(36.2, 1.2, 0.08); wus(36.3, 1.0, 0.25, -0.5);
wus(37.6, 0.7, 0.22, 0.5); sfx("logam_ting", 37.95, 0.2, { rate: 0.8 }); derit(38.0, 0.9, 0.05);   // menyambar kabel
// 39–42 kantor
sfx("kaca_pecah", 39.05, 0.75); sfx("kaca_pecah", 39.12, 0.45, { pan: 0.35 }); sfx("hantam", 39.1, 0.55); impak(39.1, 0.2);
sfx("kaca_jatuh", 39.35, 0.45, { pan: -0.3 }); sfx("kaca_jatuh", 39.8, 0.32, { pan: 0.4 }); sfx("kaca_jatuh", 40.3, 0.2, { rate: 1.1 });
sfx("kaca_ketuk", 41.05, 0.4, { rate: 0.85 }); sfx("logam_ting", 41.07, 0.1, { rate: 1.3 }); seret(41.1, 0.85, 0.08);
// 42–45 hanya detak
for (let t = 42.1; t < 45.0; t += 0.95) lub(t, 0.32); kretek(42.0, 1.6, 0.05);
seret(43.7, 1.0, 0.08); sfx("klik", 44.75, 0.22);
// 45–52
desis(45.2, 1.8, 0.02, 1500); sfx("listrik_kretek", 45.3, 0.06, { mulai: 2.0, durasi: 1.7, fade: 0.5 }); seret(48.1, 0.7, 0.06); sfx("klik", 48.8, 0.22);
sfx("isi_daya", 48.1, 0.24, { mulai: 1.6, fade: 0.2 }); wus(49.2, 1.3, 0.18, 0); sfx("daya_naik", 50.2, 0.38); wus(50.6, 1.1, 0.35, 0);
sfx("kaca_jatuh", 50.7, 0.18, { rate: 0.9, pan: 0.3 }); sfx("kaca_jatuh", 50.85, 0.14, { pan: -0.4 });
// 52–67 BLOK DUEL ATAP (waktu baru), hemat: hanya aksi yang kena
for (let t = 52.05; t < 52.7; t += 0.17) sfx("langkah", t, 0.16, { pan: -0.2 });       // Sena lari menerjang
wus(52.7, 0.45, 0.3, 0.2); sfx("hantam", 53.05, 0.42);                                     // terjang menghantam Garda
sfx("kaca_pecah", 53.1, 0.6); sfx("kaca_jatuh", 53.45, 0.3, { pan: 0.3 }); sfx("daya_naik", 53.1, 0.22); wus(53.3, 1.0, 0.3, -0.3);   // lontaran emas
sfx("hantam", 54.4, 0.55, { rate: 0.85 }); sfx("runtuh", 54.42, 0.3); impak(54.4, 0.3); seret(54.6, 0.7, 0.07);   // menghantam atap, berguling
wus(56.15, 0.35, 0.22, 0.3);                                                                   // D1 tinju Garda lewat (meleset)
pukul(57.08, 0.42, -0.2); sfx("listrik_derak", 57.1, 0.1);                                    // D2 uppercut emas kena dagu
pukul(58.0, 0.34, 0.25); seret(58.05, 0.6, 0.1);                                               // D3 tendangan ditangkis, terseret
sfx("ledakan", 59.5, 0.32, { varian: 1 }); impak(59.5, 0.3); sfx("listrik_hantam", 59.5, 0.3);  // D4 adu tinju
pukul(60.22, 0.4, 0.2);                                                                         // D5 sikut kena wajah Sena
wus(60.9, 0.6, 0.25, -0.3); sfx("hantam", 61.62, 0.55); sfx("runtuh", 61.65, 0.25, { varian: 1 });   // D6 bantingan
sfx("klik", 62.4, 0.22); bip(62.6, 0.04, 2600, 0.05);                                         // D7 dial berkedip putih
lub(65.3, 0.3); lub(66.25, 0.3);                                                                // jeda: terengah
GS = G98;   // ---- mulai sini: SFX lama sesudah duel, waktu lama -> digeser ----
sfx("ledakan", 57.5, 0.55, { varian: 2 }); impak(57.5, 0.5); sfx("listrik_hantam", 57.5, 0.38, { varian: 2 }); wus(57.7, 1.2, 0.28, -0.5); sfx("hantam", 58.7, 0.38);
// 59–68 soket
sfx("listrik_kretek", 59.0, 0.06, { durasi: 3.0, fade: 0.5 }); for (const t of [59.2, 60.0, 60.5, 61.5]) lub(t, 0.32);
sfx("desis", 62.05, 0.18, { varian: 2 }); sfx("klik", 62.9, 0.28); sfx("logam_ting", 62.95, 0.08);
sfx("listrik_kretek", 63.5, 0.12, { durasi: 4.5, fade: 0.4 }); dengungKapsul(63.5, 68.0, 0.05); seret(65.1, 0.8, 0.06);
// 69.6–74.6 klinik meredup, dial
for (const t of [71.5, 72.4, 73.4]) bip(t, 0.06, 900);
sfx("klik", 73.4, 0.28); sfx("klik", 73.55, 0.2);
// 75.9 drop + kota
sfx("daya_naik", 75.5, 0.35); impak(75.9, 0.45); desis(77.0, 1.4, 0.05, 6000); wus(78.4, 1.6, 0.25, 0.5);
for (let t = 80.1; t < 82.0; t += 0.714) bip(t, 0.07, 1000);   // monitor seirama inti (84 bpm)
desis(82.2, 1.6, 0.05, 2500); sfx("klik", 83.7, 0.28);
sfx("pukul", 86.25, 0.18, { rate: 1.3 }); dentang(86.27, 0.05);   // tos kepal
sfx("tetes", 89.75, 0.3, { varian: 1 });

GS = ID;
// ======================= AMBIENCE: hujan =======================
// level hujan per waktu: luar 1, dalam ruang 0.15, kilas balik/hening 0, slow-mo teredam
const tbl = (P) => (t) => { if (t <= P[0][0]) return P[0][1]; for (let k = 1; k < P.length; k++) if (t <= P[k][0]) { const [a, va] = P[k - 1], [b, vb] = P[k]; return va + (vb - va) * (t - a) / (b - a); } return P[P.length - 1][1]; };
const hujanLv = tbl(petaTbl([[0, 1], [5.25, 1], [5.35, 0.15], [6.35, 0.15], [6.45, 1], [11.95, 1], [12.05, 0], [17.55, 0], [17.65, 1], [33.0, 1], [33.1, 0.05], [35.9, 0.05], [36.0, 1], [38.95, 1], [39.05, 0.4], [41.0, 0.15], [53.0, 0.15], [53.2, 1], [67.95, 1], [68.0, 0], [69.6, 0], [69.7, 0.8], [71.35, 0.8], [71.45, 0.12], [72.95, 0.12], [73.05, 0.8], [79.95, 0.8], [80.05, 0.12], [81.95, 0.12], [82.05, 0.7], [88, 0.6], [89.6, 0], [90, 0]]));
const redam = tbl(petaTbl([[0, 1], [24.95, 1], [25.05, 0.12], [26.55, 0.12], [26.65, 1], [32.95, 1], [33.05, 0.06], [35.95, 0.06], [36.0, 1], [38.95, 1], [39.05, 0.2], [40.95, 0.2], [41.05, 1], [57.65, 1], [57.75, 0.25], [58.95, 0.25], [59.05, 1]],
  [[58.85, 1], [58.95, 0.3], [59.55, 0.3], [59.7, 1]]));   // + slow-mo adu tinju (waktu baru)
// hujan asli (amb_rain_loop_1, 88.6 dtk) direntang 0.985x agar cukup 90 dtk; filter redam tetap untuk slow-mo/dalam ruang
{ const H = BS.muat("hujan"), RT = 0.985, F1 = svf(), F2 = svf(); for (let i = 0; i < N; i++) { const t = i / SR, lv = hujanLv(t), rd = redam(t); if (lv <= 0) continue;
  const p = (i * RT) % (H.n - 2), j = Math.floor(p), fr = p - j, c = 600 + 9000 * rd;   // 98 dtk: loop hujan berulang const c = 600 + 9000 * rd;
  const l = H.L[j] * (1 - fr) + H.L[j + 1] * fr, r = H.R[j] * (1 - fr) + H.R[j + 1] * fr; A[0][i] += F1(l, c, 0.5).lp * lv * 0.4; A[1][i] += F2(r, c, 0.5).lp * lv * 0.4; } }

// ======================= MIX =======================
// reverb sederhana (Schroeder) untuk musik & sfx
function reverb(B, kirim, panjang) { const out = bus(); [[1557, 1617, 1491, 1422], [1277, 1356, 1188, 1116]].forEach((CL, ch) => { const X = B[ch], Y = out[ch];
  CL.forEach((d) => { d = Math.round(d * panjang); const buf = new Float32Array(d); let p = 0, lpz = 0; for (let i = 0; i < N; i++) { const y = buf[p]; lpz = y * 0.7 + lpz * 0.3; buf[p] = X[i] * kirim + lpz * 0.84; p = (p + 1) % d; Y[i] += y * 0.25; } });
  [556, 441].forEach((d) => { const buf = new Float32Array(d); let p = 0; for (let i = 0; i < N; i++) { const b = buf[p], y = -Y[i] + b; buf[p] = Y[i] + b * 0.5; p = (p + 1) % d; Y[i] = y; } }); }); return out; }
const RM = reverb(M, 0.35, 1.3), RS = reverb(S, 0.25, 1.0);
// redam musik saat slow-mo/beku (low-pass master musik)
const L = new Float32Array(N), R = new Float32Array(N); const fM = [svf(), svf()], fB = [svf(), svf()];   /* fB: pangkas sub <90 Hz (speaker HP) */
const hening = tbl(petaTbl([[0, 1], [16.85, 1], [16.95, 0.1], [17.55, 0.1], [17.6, 1], [67.95, 1], [68.0, 0], [69.55, 0], [69.65, 1], [89.95, 1], [90, 0]]));
const gMus = tbl(petaTbl([[0, 1], [42.0, 1], [42.2, 0.7], [44.9, 0.7], [45.0, 1], [75.85, 1], [75.95, 1.25], [84, 1.25], [84.2, 0.9], [90, 0.9]]));
for (let i = 0; i < N; i++) { const t = i / SR, rd = redam(t), c = 300 + 16000 * rd * rd, h = hening(t), gm = gMus(t);
  let ml = fM[0](M[0][i] + RM[0][i], c, 0.7).lp, mr = fM[1](M[1][i] + RM[1][i], c, 0.7).lp; ml -= 0.55 * fB[0](ml, 90, 0.7).lp; mr -= 0.55 * fB[1](mr, 90, 0.7).lp;
  L[i] = (ml * 0.62 * gm + (S[0][i] + RS[0][i]) * 0.85 + A[0][i]) * h; R[i] = (mr * 0.62 * gm + (S[1][i] + RS[1][i]) * 0.85 + A[1][i]) * h; }
// tulis WAV 16-bit (puncak -1 dB)
function wav(f, L, R) { let pk = 0; for (let i = 0; i < N; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); const g = 0.89 / pk, b = Buffer.alloc(44 + N * 4);
  b.write("RIFF", 0); b.writeUInt32LE(36 + N * 4, 4); b.write("WAVE", 8); b.write("fmt ", 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) { b.writeInt16LE(Math.round(cl(L[i] * g, -1, 1) * 32767), 44 + i * 4); b.writeInt16LE(Math.round(cl(R[i] * g, -1, 1) * 32767), 46 + i * 4); } fs.writeFileSync(f, b); }
const MENTAH = path.join(DIR, "campur.wav"); wav(MENTAH, L, R);
// master -15 LUFS (acuan channel), limiter
const ff = (a) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a]);
const lufs = (f) => +/I:\s+(-?[0-9.]+) LUFS/.exec(spawnSync("ffmpeg", ["-hide_banner", "-i", f, "-af", "ebur128", "-f", "null", "-"]).stderr.toString().split("Summary:")[1])[1];
const I = lufs(MENTAH), OUT = path.join(__dirname, "audio-afterglow.m4a");
ff(["-i", MENTAH, "-af", `volume=${(-15 - I).toFixed(2)}dB,alimiter=limit=0.89:level=false`, "-c:a", "aac", "-b:a", "192k", OUT]);
console.log("Selesai · loudness awal", I, "LUFS · akhir", lufs(OUT), "LUFS ->", OUT);
