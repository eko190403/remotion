// BANK SFX UNDUHAN (semua CC0, OpenGameArt — lihat LISENSI.md). Pakai: const B = require("../../sfx-unduhan/bank-sfx.js");
//   const s = B.muat("kaca_pecah", 2)  -> { L, R, n } Float32Array stereo 44100 Hz, puncak dinormalkan ke 1.0
//   B.taruh(bus, "pukul", t, v, { pan, varian, rate, mulai, durasi, fade })  -> campur ke bus [L, R] (bus N sampel)
// varian: nomor (1..n) atau acak terkendali (rnd). rate: 1 = asli, 0.8 = lebih berat/pelan (ubah pitch).
"use strict";
const path = require("path"), { execFileSync } = require("child_process");
const SR = 44100, M = path.join(__dirname, "_mentah");
const K = {   // nama -> daftar file (relatif _mentah)
  langkah_basah: [1, 2, 3].map((k) => `100-cc0-sfx-2/sfx100v2_footstep_wet_0${k}.ogg`),
  langkah: [1, 2, 3, 4, 5, 6].map((k) => `footsteps-0/0${k}-footstep.ogg`),
  cipratan: [2, 3, 4].map((k) => `40-cc0-water-splash-slime-sfx/splash_0${k}.ogg`),
  swish: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((k) => `swishes-sound-pack/swishes/swish-${k}.wav`),
  whoosh_panjang: ["air-whoosh/whoosh2_0.wav"],
  pukul: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((k) => `37-hitspunches/hits/hit${String(k).padStart(2, "0")}.mp3.flac`),
  hantam: [1, 2, 3, 4, 5].map((k) => `75-cc0-breaking-falling-hit-sfx/bfh1_hit_0${k}.ogg`),
  runtuh: [1, 2, 3].map((k) => `75-cc0-breaking-falling-hit-sfx/bfh1_breaking_0${k}.ogg`),
  kaca_pecah: [1, 2, 3, 4, 5, 6].map((k) => `75-cc0-breaking-falling-hit-sfx/bfh1_glass_breaking_0${k}.ogg`),
  kaca_jatuh: [1, 2, 3, 4].map((k) => `75-cc0-breaking-falling-hit-sfx/bfh1_glass_falling_0${k}.ogg`),
  kaca_ketuk: [1, 2].map((k) => `75-cc0-breaking-falling-hit-sfx/bfh1_glass_hit_0${k}.ogg`),
  logam_jatuh: [1, 2].map((k) => `75-cc0-breaking-falling-hit-sfx/bfh1_metal_falling_0${k}.ogg`),
  logam_ting: [1, 2, 3, 4].map((k) => `100-cc0-sfx/metal_0${k}.ogg`),
  listrik_padam: ["electricity-game-sound-pack/powerdown.wav"],
  listrik_ledak: ["electricity-game-sound-pack/deathboom.wav"],
  listrik_kretek: ["electricity-game-sound-pack/snaploop.wav"],
  listrik_derak: ["electricity-game-sound-pack/crackleelectricityloop.wav"],
  listrik_dengung: ["electricity-game-sound-pack/shieldloop.wav"],
  listrik_hantam: ["electricity-game-sound-pack/shieldhit.wav", "electricity-game-sound-pack/hit.wav"],
  isi_daya: ["electricity-game-sound-pack/charge.wav"],
  daya_naik: ["electricity-game-sound-pack/powerup.wav"],
  jantung: ["heartbeat-sounds/heartbeat_slow_0.wav"],
  desis: ["100-cc0-sfx-2/sfx100v2_air_01.ogg", "100-cc0-sfx-2/sfx100v2_air_02.ogg"],
  klik: ["100-cc0-sfx/key_open_01.ogg", "100-cc0-sfx-2/sfx100v2_lock_open_01.ogg", "100-cc0-sfx/switch_01.ogg", "100-cc0-sfx/switch_02.ogg"],
  tetes: ["100-cc0-sfx/plop_01.ogg", "100-cc0-sfx/plop_02.ogg", "40-cc0-water-splash-slime-sfx/bubble_01.ogg"],
  ledakan: ["50-cc0-sci-fi-sfx/explosion_01.ogg", "50-cc0-sci-fi-sfx/explosion_02.ogg"],
  hujan: ["amb-rain-loop-1/amb_rain_loop_1.wav"],
};
const cache = {};
function muat(nama, varian) {
  const daftar = K[nama]; if (!daftar) throw new Error("SFX tak dikenal: " + nama);
  const f = daftar[((varian || 1) - 1) % daftar.length], kunci = f; if (cache[kunci]) return cache[kunci];
  const raw = execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-i", path.join(M, f), "-f", "f32le", "-ac", "2", "-ar", String(SR), "-"], { maxBuffer: 1 << 30 });
  const n = raw.length / 8, L = new Float32Array(n), R = new Float32Array(n); let pk = 1e-9;
  for (let i = 0; i < n; i++) { L[i] = raw.readFloatLE(i * 8); R[i] = raw.readFloatLE(i * 8 + 4); pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); }
  for (let i = 0; i < n; i++) { L[i] /= pk; R[i] /= pk; }
  return (cache[kunci] = { L, R, n, file: f });
}
const jumlah = (nama) => K[nama].length;
// campur sampel ke bus; o.rate memakai interpolasi linear (pitch+tempo), o.mulai/o.durasi dalam detik sampel asli, o.fade detik
function taruh(bus, nama, t, v, o) {
  o = o || {}; const s = muat(nama, o.varian), rate = o.rate || 1, pan = Math.max(-1, Math.min(1, o.pan || 0));
  const gL = (1 - pan) * 0.7071 * 1.414, gR = (1 + pan) * 0.7071 * 1.414;   // pan 0 = gain 1 per kanal
  const s0 = Math.round((o.mulai || 0) * SR), sEnd = Math.min(s.n, o.durasi ? s0 + Math.round(o.durasi * SR) : s.n);
  const panjang = Math.floor((sEnd - s0) / rate), fd = Math.max(1, Math.round((o.fade || 0.01) * SR)), N = bus[0].length, i0 = Math.round(t * SR);
  for (let k = 0; k < panjang; k++) { const i = i0 + k; if (i < 0) continue; if (i >= N) break;
    const p = s0 + k * rate, j = Math.floor(p), fr = p - j; if (j + 1 >= sEnd) break;
    const e = Math.min(1, k / 64, (panjang - k) / fd) * v;
    bus[0][i] += (s.L[j] * (1 - fr) + s.L[j + 1] * fr) * e * gL; bus[1][i] += (s.R[j] * (1 - fr) + s.R[j + 1] * fr) * e * gR; }
}
module.exports = { muat, taruh, jumlah, KATALOG: K, SR };
