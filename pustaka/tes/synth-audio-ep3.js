// SYNTH AUDIO EPISODE 3 — membuat musik latar & suara kerumunan (WAV) tanpa file dari luar.
// Dipanggil otomatis oleh buat-sfx-ep3.js. Bisa juga: node synth-audio-ep3.js
//  - kerumunan: banyak "suara orang" sintetis (pulsa glotal + 2 formant vokal yang berganti tiap suku kata)
//  - musik: 0–8.5 tegang (drone + detak), 8.5–32 sidang (pulsa senar + timpani makin cepat),
//           32–38 penjara (drone gelap), 38–49 ringan (pizzicato mayor), 49–61 senja (pad hangat + petikan)
const fs = require("fs"), path = require("path");
const SR = 44100;
const DIR = path.join(__dirname, "_sfx_ep3");
fs.mkdirSync(DIR, { recursive: true });
let DIR_AKTIF = DIR;

let seed = 12345;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function tulisWav(nama, L, R) {
  const n = L.length, buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write("WAVE", 8); buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(n * 4, 40);
  let peak = 0; for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const g = peak > 0.95 ? 0.95 / peak : 1;
  for (let i = 0; i < n; i++) { buf.writeInt16LE(Math.round(L[i] * g * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(R[i] * g * 32767), 46 + i * 4); }
  fs.writeFileSync(path.join(DIR_AKTIF, nama), buf);
}
// filter bandpass biquad (RBJ) dengan frekuensi yang bisa berubah
function bp() { let x1 = 0, x2 = 0, y1 = 0, y2 = 0; return (x, f, q) => { const w = 2 * Math.PI * f / SR, a = Math.sin(w) / (2 * q), c = Math.cos(w), a0 = 1 + a; const y = ((a) * x - a * x2 - (-2 * c) * y1 - (1 - a) * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; }
function lp() { let y = 0; return (x, k) => (y += (x - y) * k); }

// ---------------- KERUMUNAN ----------------
const VOKAL = [[730, 1090], [530, 1840], [270, 2290], [570, 840], [300, 870], [660, 1720]];   // a e i o u ae
function kerumunan(dur, nSuara, opsi) {
  const n = Math.round(dur * SR), L = new Float32Array(n), R = new Float32Array(n);
  for (let v = 0; v < nSuara; v++) {
    const f0 = opsi.f0[0] + rnd() * (opsi.f0[1] - opsi.f0[0]), pan = rnd() * 2 - 1, gain = 0.5 + rnd() * 0.5;
    const b1 = bp(), b2 = bp();
    let fasa = 0, suku = 0, sisa = 0, voc = VOKAL[0], vocT = VOKAL[0], env = 0, aktif = rnd() < 0.7, jedaSisa = 0;
    const kecepatan = opsi.suku[0] + rnd() * (opsi.suku[1] - opsi.suku[0]);
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      if (sisa <= 0) {                                             // suku kata baru
        sisa = Math.round(SR / kecepatan * (0.6 + rnd() * 0.8)); suku++;
        vocT = VOKAL[Math.floor(rnd() * VOKAL.length)];
        if (jedaSisa > 0) jedaSisa--; else if (rnd() < 0.12) { aktif = false; jedaSisa = 2 + Math.floor(rnd() * 4); } else aktif = true;
      }
      sisa--;
      voc = [voc[0] + (vocT[0] - voc[0]) * 0.004, voc[1] + (vocT[1] - voc[1]) * 0.004];
      const target = aktif ? (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, (1 - sisa / (SR / kecepatan))))) : 0;
      env += (target - env) * 0.002;
      const intonasi = 1 + 0.12 * Math.sin(2 * Math.PI * (0.7 + v * 0.13) * t + v) + (opsi.marah ? 0.2 * Math.max(0, Math.sin(2 * Math.PI * 0.5 * t + v)) : 0);
      fasa += f0 * intonasi / SR; if (fasa >= 1) fasa -= 1;
      const glotal = (fasa < 0.4 ? Math.sin(Math.PI * fasa / 0.4) : 0) - 0.25 + (rnd() - 0.5) * 0.15;   // pulsa + sedikit napas
      const s = (b1(glotal, voc[0] * (f0 > 180 ? 1.15 : 1), 6) * 1.0 + b2(glotal, voc[1] * (f0 > 180 ? 1.12 : 1), 9) * 0.7) * env * gain;
      L[i] += s * (1 - pan) * 0.5; R[i] += s * (1 + pan) * 0.5;
    }
  }
  // ruang: gema pendek (ruang sidang)
  const d1 = Math.round(0.043 * SR), d2 = Math.round(0.071 * SR);
  for (let i = d2; i < n; i++) { L[i] += L[i - d1] * 0.28 + R[i - d2] * 0.18; R[i] += R[i - d1] * 0.28 + L[i - d2] * 0.18; }
  // fade masuk/keluar
  const fi = Math.round((opsi.fade || 0.6) * SR);
  for (let i = 0; i < fi && i < n; i++) { const k = i / fi; L[i] *= k; R[i] *= k; L[n - 1 - i] *= k; R[n - 1 - i] *= k; }
  return [L, R];
}

// ---------------- MUSIK ----------------
const nada = (m) => 440 * Math.pow(2, (m - 69) / 12);
function musik(dur, skor) {
  const n = Math.round(dur * SR), L = new Float32Array(n), R = new Float32Array(n);
  const tambah = (t0, len, fn, pan = 0, vol = 1) => {
    const a = Math.round(t0 * SR), b = Math.min(n, a + Math.round(len * SR));
    for (let i = Math.max(0, a); i < b; i++) { const s = fn((i - a) / SR, len) * vol; L[i] += s * (1 - pan) * 0.5; R[i] += s * (1 + pan) * 0.5; }
  };
  const env = (t, len, at, rel) => Math.min(1, t / at) * Math.min(1, (len - t) / rel);
  // pad: beberapa sinus sedikit detune + harmonik (seperti senar lembut)
  const pad = (m, t0, len, vol, pan) => [0, 1, 2].forEach((k) => tambah(t0, len, (t, l) => {
    const f = nada(m) * (1 + (k - 1) * 0.004);
    return env(t, l, 1.2, 1.4) * (Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(4 * Math.PI * f * t) + 0.12 * Math.sin(6 * Math.PI * f * t)) * (1 + 0.08 * Math.sin(2 * Math.PI * 4.5 * t));
  }, pan + (k - 1) * 0.3, vol / 3));
  const petik = (m, t0, vol, pan) => tambah(t0, 1.2, (t) => Math.exp(-5 * t) * (Math.sin(2 * Math.PI * nada(m) * t) + 0.4 * Math.exp(-6 * t) * Math.sin(4 * Math.PI * nada(m) * t)), pan, vol);
  const pizz = (m, t0, vol, pan) => tambah(t0, 0.35, (t) => Math.exp(-14 * t) * (Math.sin(2 * Math.PI * nada(m) * t) + 0.3 * Math.sin(6 * Math.PI * nada(m) * t)), pan, vol);
  const timpani = (t0, vol) => tambah(t0, 1.0, (t) => Math.exp(-4.5 * t) * Math.sin(2 * Math.PI * (70 - 20 * t) * t) + 0.15 * Math.exp(-30 * t) * (rnd() * 2 - 1), 0, vol);
  const detak = (t0, vol) => { tambah(t0, 0.25, (t) => Math.exp(-18 * t) * Math.sin(2 * Math.PI * 55 * t), 0, vol); tambah(t0 + 0.17, 0.25, (t) => Math.exp(-20 * t) * Math.sin(2 * Math.PI * 50 * t), 0, vol * 0.7); };

  (skor || skorEp3)({ pad, petik, pizz, timpani, detak, tambah, nada, rnd });
  // gema sederhana
  const d = Math.round(0.21 * SR);
  for (let i = d; i < n; i++) { L[i] += R[i - d] * 0.25; R[i] += L[i - d] * 0.25; }
  return [L, R];
}

function skorEp3({ pad, petik, pizz, timpani, detak }) {
  // 0–8.5: TERTANGKAP — drone D minor + detak jantung
  pad(38, 0, 8.8, 0.22, 0); pad(45, 0.5, 8.3, 0.12, 0.2); pad(50, 2.0, 6.8, 0.07, -0.2);
  for (let t = 0.2; t < 8.4; t += 0.85) detak(t, 0.32);
  // 8.5–16: sidang tenang tapi tegang — pulsa senar D-F, timpani jarang
  pad(38, 8.5, 8.0, 0.16, 0); pad(41, 8.5, 8.0, 0.08, 0.25);
  for (let t = 8.5; t < 16; t += 0.5) pizz(50 + ((t * 2) % 2 < 1 ? 0 : 3), t, 0.10, -0.3);
  [10.5, 13.5].forEach((t) => timpani(t, 0.3));
  // 16–22.6: buku dibuka — naik ke A, pulsa lebih rapat
  pad(45, 16, 7.0, 0.15, 0); pad(52, 16.6, 6.4, 0.08, -0.2);
  for (let t = 16; t < 22.6; t += 0.25) pizz([57, 60, 57, 62][Math.floor((t - 16) * 4) % 4], t, 0.08, 0.3);
  // 22.6–28: DANA SUAP — cluster tegang + timpani tiap ketukan
  pad(39, 22.6, 5.6, 0.2, 0); pad(46, 22.6, 5.6, 0.12, 0.3); pad(51, 22.6, 5.6, 0.08, -0.3);
  for (let t = 22.62; t < 28; t += 0.5) timpani(t, 0.18 + (t - 22.6) * 0.02);
  // 28–32: HAKIM PANIK — tremolo senar cepat menanjak
  for (let k = 0; k < 4; k++) pad(50 + k, 28 + k, 1.2, 0.12, (k % 2 ? 0.3 : -0.3));
  for (let t = 28; t < 30.5; t += 0.125) pizz(62 + Math.floor((t - 28) * 2), t, 0.06, 0);
  // 32–38: penjara — drone gelap rendah
  pad(33, 32, 6.4, 0.2, 0); pad(40, 32.4, 6.0, 0.08, 0.2);
  for (let t = 32.5; t < 38; t += 1.5) petik(57, t, 0.06, -0.4);
  // 38–49: BEBAS BERSYARAT — pizzicato mayor ringan (C-G-Am-F) agak jenaka
  const prog = [[48, 52, 55], [43, 47, 50], [45, 48, 52], [41, 45, 48]];
  for (let b = 0; b < 11; b++) {
    const t0 = 38 + b * 1.0, ch = prog[b % 4];
    pizz(ch[0] - 12, t0, 0.18, 0); pizz(ch[1], t0 + 0.25, 0.1, -0.3); pizz(ch[2], t0 + 0.5, 0.1, 0.3); pizz(ch[1] + 12, t0 + 0.75, 0.07, 0);
  }
  pad(60, 38, 11, 0.04, 0);
  // 49–61.1: SENJA — pad hangat F mayor 7 + petikan arpeggio pelan
  pad(41, 49, 12.3, 0.16, 0); pad(48, 49.4, 11.9, 0.09, -0.25); pad(57, 50, 11.1, 0.06, 0.25); pad(64, 53.7, 7.4, 0.04, 0);
  const arp = [65, 69, 72, 76, 72, 69];
  for (let i = 0; i < 18; i++) petik(arp[i % arp.length], 49.5 + i * 0.62, 0.07, (i % 2 ? 0.35 : -0.35));
}

// ---------------- PARTITUR EPISODE 2 (95.8 dtk) ----------------
function skorEp2({ pad, petik, pizz, timpani, detak }) {
  const prog = [[48, 52, 55], [43, 47, 50], [45, 48, 52], [41, 45, 48]];       // C G Am F
  const jenaka = (a, b, vol) => { for (let t = a, k = 0; t < b - 0.1; t += 1.0, k++) { const ch = prog[k % 4]; pizz(ch[0] - 12, t, vol * 1.6, 0); pizz(ch[1], t + 0.25, vol, -0.3); pizz(ch[2], t + 0.5, vol, 0.3); pizz(ch[1] + 12, t + 0.75, vol * 0.7, 0); } };
  // 0–21: hari pertama, kontrak & asuransi tubuh — jenaka ringan
  jenaka(0, 21, 0.09); pad(60, 0, 21, 0.035, 0);
  // 21–31.8: audit kas menipis — pulsa minor makin rapat
  pad(45, 21, 11, 0.14, 0); pad(48, 21, 11, 0.07, 0.25);
  for (let t = 21; t < 31.8; t += (t < 27 ? 0.5 : 0.25)) pizz([57, 60, 57, 64][Math.floor(t * 4) % 4], t, 0.08, -0.25);
  // 31.8–35.6: kapten mengamuk — timpani & cluster
  pad(38, 31.8, 3.9, 0.2, 0); pad(44, 31.8, 3.9, 0.12, 0.3);
  [31.8, 32.3, 32.8, 33.3, 33.8, 34.3, 34.8, 35.2].forEach((t, i) => timpani(t, 0.22 + i * 0.02));
  // 35.6–52.4: demokrasi & rapat — mars jenaka (pizzicato + timpani di ketukan)
  jenaka(35.6, 52.4, 0.1);
  for (let t = 35.6; t < 52.4; t += 2.0) timpani(t, 0.14);
  // 52.4–65.4: gudang bawah dek — misterius
  pad(36, 52.4, 13, 0.18, 0); pad(43, 53, 12.4, 0.07, 0.2);
  for (let t = 53, i = 0; t < 65; t += 1.25, i++) petik([60, 63, 67, 66][i % 4], t, 0.06, i % 2 ? 0.35 : -0.35);
  // 65.4–81.2: merampok kapal dagang — petualangan mayor, timpani menyemangati
  pad(43, 65.4, 15.8, 0.1, 0);
  for (let t = 65.4, k = 0; t < 81.2; t += 0.5, k++) pizz([55, 59, 62, 67, 62, 59, 57, 60][k % 8], t, 0.09, k % 2 ? 0.3 : -0.3);
  for (let t = 65.4; t < 81.2; t += 1.0) timpani(t, 0.12);
  // 81.2–88.4: angkatan laut & tiang gantungan — drone gelap + detak
  pad(34, 81.2, 7.4, 0.22, 0); pad(41, 81.6, 7.0, 0.09, 0.2);
  for (let t = 81.4; t < 88.2; t += 0.85) detak(t, 0.3);
  // 88.4–95.8: persimpangan senja — pad hangat + arpeggio
  pad(41, 88.4, 7.4, 0.15, 0); pad(48, 88.6, 7.2, 0.08, -0.25); pad(57, 89, 6.8, 0.05, 0.25);
  const arp = [65, 69, 72, 76, 72, 69];
  for (let i = 0; i < 11; i++) petik(arp[i % 6], 88.8 + i * 0.62, 0.07, i % 2 ? 0.35 : -0.35);
}
function jalankanEp2() {
  const D2 = path.join(__dirname, "_sfx_ep2"); fs.mkdirSync(D2, { recursive: true });
  const simpan = (nama, LR) => { const lama = DIR_AKTIF; DIR_AKTIF = D2; tulisWav(nama, ...LR); DIR_AKTIF = lama; };
  seed = 505; simpan("musik.wav", musik(95.8, skorEp2));
  seed = 606; simpan("kerumunan_klaim.wav", kerumunan(3.2, 16, { f0: [120, 280], suku: [5, 8], marah: true, fade: 0.3 }));
  seed = 707; simpan("kerumunan_sorak.wav", kerumunan(2.4, 14, { f0: [170, 330], suku: [2, 3], marah: true, fade: 0.3 }));
  seed = 808; simpan("kerumunan_ricuh.wav", kerumunan(3.8, 18, { f0: [110, 260], suku: [4, 7], marah: true, fade: 0.4 }));
  console.log("Synth audio Ep2 selesai");
}

function jalankan() {
  const t0 = Date.now();
  seed = 101; tulisWav("kerumunan_gumam.wav", ...kerumunan(14, 14, { f0: [95, 230], suku: [3.5, 5.5], fade: 1.0 }));
  seed = 202; tulisWav("kerumunan_ricuh.wav", ...kerumunan(9.6, 24, { f0: [130, 300], suku: [5, 8], marah: true, fade: 0.5 }));
  seed = 303; tulisWav("kerumunan_sorak.wav", ...kerumunan(2.6, 12, { f0: [180, 340], suku: [2, 3], marah: true, fade: 0.4 }));
  seed = 404; tulisWav("musik.wav", ...musik(61.1));
  console.log(`Synth audio Ep3 selesai (${((Date.now() - t0) / 1000).toFixed(1)} dtk)`);
}
if (require.main === module) jalankan();
// pembuat musik/kerumunan umum untuk konten lain (mis. Berouw)
function buatMusik(dir, nama, dur, skor, sd) { fs.mkdirSync(dir, { recursive: true }); const lama = DIR_AKTIF; DIR_AKTIF = dir; seed = sd || 909; tulisWav(nama, ...musik(dur, skor)); DIR_AKTIF = lama; }
function buatKerumunan(dir, nama, dur, n, opsi, sd) { fs.mkdirSync(dir, { recursive: true }); const lama = DIR_AKTIF; DIR_AKTIF = dir; seed = sd || 919; tulisWav(nama, ...kerumunan(dur, n, opsi)); DIR_AKTIF = lama; }
module.exports = { jalankan, jalankanEp2, buatMusik, buatKerumunan };
