// AUDIO "TELUR NGAMBANG" -> audio-telur.m4a (VO vo/vo_susun.wav + SFX + BGM sintetis). Jalankan: node buat-audio-telur.js
// v2.5 (17 Des): musik & SFX DITULIS dalam waktu VO lama v2.4 (126,6 dtk), lalu dipetakan per shot ke waktu v2.5 (PETA):
//   musik = potongan per shot dipindah + crossfade (MUSIK_SEG), SFX = waktu digeser W(t). SFX baru v2.5 pakai eBaru (waktu baru).
// Musik tipis tak putus di bawah VO, ikut mood tiap beat (suasana-ikut-naskah):
//   hook jenaka-misterius (D dorian pizz) -> rahasia terpal: penasaran ringan (F) -> pembeli ngomel & Kusno licik: pizz nyeleneh minor
//   -> pembeli pindah, ibu sakit: SEDIH (A minor, petik turun jarang) -> gudang: drone rendah gelap -> Bu Ratmi: tegas (G) -> datang bawa akuarium: tanya
//   -> uji Bagas: tenang-tegang (detak pizz) -> Kusno sombong (motif licik) -> NGAMBANG: senyap, krak (timpani), mundur "wah-wah" -> berdiri: denyut naik, coret
//   -> penjelas: arpeggio lembut (C mayor) -> pesan ibu: hangat-haru (F) -> menang: terang hangat (C) -> Kusno canggung: tanya jenaka -> akhir: motif hook versi mayor.
const { execFileSync, spawnSync } = require("child_process"), fs = require("fs"), path = require("path");
const TES = path.join(__dirname, ".."), DIR = path.join(__dirname, "_sfx"), DUR_LAMA = 126.6, DUR = 125.0;
// [mulai shot lama, mulai shot baru]; null = shot dibuang di v2.5 (32 rak kanan, 39 langganan)
const PETA = [[0, 0], [2.46, 2.52], [4.22, 4.57], [6.4, 6.75], [8.75, 9.1], [10.0, 10.35], [13.65, 14.0], [17.8, 18.15], [19.3, 19.65], [23.9, 24.25],
  [29.05, 29.4], [31.0, 31.35], [32.95, 33.3], [36.45, 36.8], [37.32, 37.67], [40.35, 40.7], [42.87, 43.22], [47.8, 48.15], [51.5, 51.85], [52.86, 53.19],
  [54.8, 56.03], [57.3, 58.11], [58.3, 59.11], [60.2, 61.02], [63.2, 64.02], [64.42, 65.23], [68.6, 69.42], [70.43, 71.25], [73.4, 74.22], [76.16, 76.97],
  [78.54, 79.36], [80.13, 80.94], [82.0, 82.82], [84.4, 85.22], [85.85, 90.0], [87.79, 91.5], [91.7, 94.16], [96.15, null], [98.62, 97.76], [99.35, 99.13],
  [100.29, 101.84], [103.59, 110.33], [105.43, 111.76], [108.71, 104.5], [111.31, 107.1], [113.56, null], [115.46, 108.66], [117.47, 114.55], [119.6, 116.95], [123.27, 120.37]];
const W = (t) => { let r = PETA[0]; for (const p of PETA) if (p[0] <= t + 1e-6) r = p; return r[1] == null ? null : +(r[1] + t - r[0]).toFixed(3); };
// musik: [mulai baru, ambil dari waktu lama]; 43 & 44 diatur tangan supaya akor tutup jatuh tepat setelah "Cemplungin dulu, Pak."
const MUSIK_SEG = PETA.filter((p) => p[1] != null && p[0] !== 123.27).map((p) => [p[1], p[0]]).concat([[120.37, 121.4], [122.45, 123.3]]).sort((a, b) => a[0] - b[0]); fs.mkdirSync(DIR, { recursive: true });
const ff = (a) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a]);
const CARI = [DIR, ...fs.readdirSync(TES).flatMap((d) => { try { return fs.readdirSync(path.join(TES, d)).filter((x) => /^_sfx/.test(x)).map((x) => path.join(TES, d, x)); } catch (e) { return []; } })];
const SAMPEL = (n) => { for (const d of CARI) { const f = path.join(d, n + ".wav"); if (fs.existsSync(f)) return f; } throw new Error("sampel tidak ada: " + n); };
const VO = path.join(__dirname, "vo", "vo_susun.wav");
const SYN = require("../synth-audio-ep3.js");

// ---------------- musik ----------------
SYN.buatMusik(DIR, "musik_lama.wav", DUR_LAMA, ({ pad, petik, pizz, timpani }) => {
  const pola = (a, b, bpm, mel, bas, v, n) => { const B = 60 / bpm; n = n || 0; for (let t = a, k = 0; t < b - 0.05; t += B, k++) { if (mel && mel[k % mel.length]) petik(mel[k % mel.length] + n, t, v, k % 2 ? 0.25 : -0.25); if (bas && k % 2 === 0) pizz(bas[(k / 2) % bas.length] + n, t, v * 1.7, -0.2); } };
  const tanya = (t, naik, v) => (naik ? [62, 64, 66] : [69, 67, 65]).forEach((m, j) => pizz(m, t + j * 0.2, v || 0.06, j % 2 ? 0.2 : -0.2));
  const HOOK = [62, 0, 65, 67, 69, 0, 67, 65], BHOOK = [38, 45], LICIK = [57, 0, 60, 0, 59, 0, 56, 0];
  // 0–8,75 HOOK + nyamber: pizz jenaka-misterius, aksen saat telur masuk tong (1,45) & nyamber (6,4)
  timpani(0.05, 0.3); pad(50, 0, 8.9, 0.011, 0); pola(0.05, 6.3, 112, HOOK, BHOOK, 0.048); timpani(6.4, 0.22); pola(6.5, 8.7, 124, [69, 0, 72, 0, 74, 0, 72, 0], [38], 0.04);
  // 8,75–19,3 rahasia terpal & rak: penasaran ringan (F), sedikit tanya di "nggak ada yang pernah lihat"
  pad(53, 8.6, 10.9, 0.011, 0); pad(57, 8.6, 10.9, 0.007, 0.2); pola(8.8, 11.9, 96, [65, 0, 69, 72, 0, 69, 67, 0], [41, 48], 0.034); tanya(12.0, true, 0.05); tanya(12.9, true, 0.045);
  pola(13.7, 19.2, 100, [65, 69, 72, 69, 67, 69, 72, 74], [41, 48, 43, 48], 0.036);
  // 19,3–29,05 pembeli ngomel & Kusno berbisik: pizz nyeleneh minor, bisik makin pelan
  pad(45, 19.2, 10.0, 0.011, 0); pola(19.3, 23.9, 104, [69, 0, 67, 65, 0, 64, 65, 0], [45, 40], 0.036); pola(23.95, 29.0, 92, LICIK, [33, 36], 0.032);
  // 29,05–37,32 SEDIH: pembeli pindah, Bagas pulang senja, ibu sakit (A minor, petik turun jarang), lalu bayang Kusno
  pad(45, 29.0, 8.4, 0.016, 0); pad(52, 29.0, 8.4, 0.009, 0.2); pad(57, 31.0, 6.3, 0.007, -0.2);
  [76, 0, 74, 72, 0, 71, 69, 0, 67, 0, 69, 0, 64].forEach((m, j) => m && petik(m, 29.3 + j * 0.55, 0.036, j % 2 ? 0.2 : -0.2)); pizz(33, 36.5, 0.08, -0.2); pizz(32, 36.95, 0.08, -0.2);
  // 37,32–42,87 gudang: drone rendah gelap, denting jarang
  pad(38, 37.2, 5.8, 0.02, 0); pad(44, 37.2, 5.8, 0.008, 0.2); [62, 0, 61, 0, 62, 0, 58].forEach((m, j) => m && petik(m, 37.6 + j * 0.75, 0.03, 0.2)); timpani(40.4, 0.15);
  // 42,87–52,86 Bu Ratmi: tegas berwibawa (G), lalu "Sekarang, ada uji." satu aksen
  pad(55, 42.8, 8.9, 0.012, 0); pad(62, 42.8, 8.9, 0.007, 0.2); pola(42.9, 47.75, 100, [67, 71, 74, 71, 72, 71, 69, 67], [43, 50], 0.038);
  pad(52, 47.75, 3.8, 0.009, -0.2); pola(47.8, 51.4, 88, [64, 0, 63, 0, 62, 0, 0, 0], [40], 0.03); timpani(51.6, 0.3); pad(50, 51.5, 1.4, 0.012, 0);
  // 52,86–58,3 Kusno datang licik, Bagas bawa akuarium: tanya, hening sesaat di "akuarium. Kosong."
  pola(52.9, 54.8, 112, LICIK, [33], 0.034); pad(50, 54.8, 3.5, 0.01, 0); tanya(55.0, true, 0.05); tanya(55.8, true, 0.05); petik(69, 57.55, 0.04, 0); petik(68, 57.9, 0.035, 0);
  // 58,3–64,42 uji Bagas: tenang-tegang, detak pizz pelan, akor lega saat "tidur di dasar"
  pad(50, 58.2, 6.3, 0.011, 0); for (let t = 58.4; t < 63.1; t += 0.6) pizz(38, t, 0.045, -0.2); petik(62, 62.0, 0.04, 0.2); pad(57, 63.2, 1.3, 0.01, 0.2); petik(74, 63.3, 0.04, -0.2);
  // 64,42–70,43 Kusno ketawa sombong: motif licik cepat, tumpah: turun
  pad(45, 64.3, 6.2, 0.011, 0); pola(64.45, 69.4, 120, [57, 60, 64, 60, 59, 62, 65, 62], [33, 40], 0.038); [64, 62, 60, 57].forEach((m, j) => pizz(m, 69.5 + j * 0.15, 0.05, 0));
  // 70,43–78,54 NGAMBANG: senyap tegang, ketuk… KRAK (74,95), bau: "wah-wah" lucu saat orang mundur
  pad(44, 70.4, 4.6, 0.015, 0); pad(50, 70.4, 4.6, 0.008, 0.2); petik(80, 71.4, 0.04, 0.3); petik(80, 72.2, 0.03, -0.3); timpani(74.95, 0.55);
  [62, 61, 60, 59].forEach((m, j) => petik(m, 76.3 + j * 0.32, 0.05, 0)); pad(41, 77.2, 1.4, 0.008, 0);
  // 78,54–85,85 berdiri semua: denyut naik, aksen "berdiri", coret tegas, protes
  pad(50, 78.5, 7.4, 0.012, 0); for (let t = 78.7, k = 0; t < 80.6; t += 0.42, k++) pizz(38 + (k % 2) * 7, t, 0.05, -0.2); timpani(80.68, 0.4); pad(57, 80.7, 2.0, 0.012, 0.2);
  pola(82.1, 84.3, 104, [62, 0, 65, 0, 69, 0, 0, 0], [38], 0.036); tanya(84.5, true, 0.055);
  // 85,85–103,59 penjelas: arpeggio lembut (C mayor), "Kelamaan? Ngambang." aksen kecil
  const AKOR = [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]], BAS = [48, 43, 45, 41];
  const arp = (a, b, bpm, v) => { const B = 60 / bpm; for (let t = a, k = 0; t < b; t += B * 4, k++) { const ak = AKOR[k % 4]; for (let j = 0; j < 8 && t + j * B / 2 < b - 0.1; j++) petik(ak[[0, 1, 2, 3, 2, 1, 2, 3][j]] + 12, t + j * B / 2, v, j % 2 ? 0.25 : -0.25); pizz(BAS[k % 4], t, v * 1.9, -0.2); } };
  pad(48, 85.7, 18.0, 0.009, 0); arp(85.9, 98.5, 92, 0.03); [84, 88, 91].forEach((m, j) => petik(m, 99.35 + j * 0.12, 0.03, 0.3)); arp(100.3, 103.5, 92, 0.028);
  // 103,59–108,71 pesan ibu: hangat-haru (F), kilas
  pad(53, 103.5, 5.3, 0.015, 0); pad(57, 103.5, 5.3, 0.01, 0.2); pad(60, 104.3, 4.5, 0.008, -0.2); [77, 0, 76, 0, 72, 0, 74, 72].forEach((m, j) => m && petik(m, 103.9 + j * 0.6, 0.034, j % 2 ? 0.2 : -0.2));
  // 108,71–117,47 menang: terang hangat (C mayor), aksen di "seribu butir jatuh ke Bagas"
  pad(48, 108.6, 8.9, 0.014, 0); pad(60, 108.6, 8.9, 0.01, 0); pad(64, 108.6, 8.9, 0.009, 0.2); pola(108.75, 113.0, 100, [72, 76, 79, 76, 72, 79, 84, 79], [48, 43], 0.04); timpani(112.5, 0.25);
  pola(113.1, 117.4, 92, [76, 0, 79, 0, 77, 76, 74, 0], [41, 48], 0.036);
  // 117,47–123,27 Kusno canggung: tanya jenaka, pelan
  pad(50, 117.4, 5.9, 0.01, 0); pola(117.5, 119.6, 104, [62, 0, 64, 0, 62, 0, 60, 0], [38], 0.032); tanya(120.2, false, 0.045); tanya(121.6, true, 0.045);
  // 123,27–126,6 akhir: motif hook versi mayor, akor tutup saat "akuarium"
  timpani(123.3, 0.25); pad(50, 123.2, 3.4, 0.013, 0); pad(57, 123.2, 3.4, 0.01, 0.2); pola(123.3, 124.4, 112, [62, 0, 66, 67, 69, 0, 67, 66], [38, 45], 0.044);
  pad(62, 124.5, 2.1, 0.013, 0); pad(66, 124.5, 2.1, 0.01, 0.2); petik(74, 124.55, 0.05, 0); petik(78, 124.6, 0.04, 0.3); petik(81, 124.65, 0.04, -0.3);
}, 72.0);

// ---------------- SFX [detik, nama, volume, durasi?, rate?] — HEMAT: hanya aksi penting ----------------
// SFX aksi: tiap sampel diukur (RMS puncak 50 ms) lalu diatur ke SASARAN dB relatif VO (VO bicara ≈ −15 dB). Suasana (pasar/dengung/krik) pakai volume linear tipis.
const SUASANA = new Set(["pasar", "dengung", "krik"]), VO_DB = -15, RMSP = {};
const rmsPuncak = (n) => RMSP[n] != null ? RMSP[n] : (RMSP[n] = +/RMS peak dB:\s*(-?[0-9.]+)/.exec(spawnSync("ffmpeg", ["-hide_banner", "-i", SAMPEL(n), "-af", "astats=length=0.05", "-f", "null", "-"]).stderr.toString().split("Overall")[1])[1]);
const EV = [], eBaru = (t, n, v, d, r) => EV.push([t, n, SUASANA.has(n) ? v : Math.pow(10, (VO_DB + v - rmsPuncak(n)) / 20) / 0.7, d, r]);   // v = dB relatif VO; t = waktu v2.5
const e = (t, n, v, d, r) => { const b = W(t); if (b != null) eBaru(b, n, v, d, r); };                                                         // t = waktu lama v2.4
const pasar = (a, b, v) => { for (let t = a; t < b - 0.5; t += 5.6) eBaru(t, "pasar", v, Math.min(6, b - t)); };   // waktu v2.5
pasar(0, 31.35, 0.045); pasar(43.22, 90.0, 0.04); pasar(104.5, DUR, 0.04);   // 18 Des: +3,5 dB (SUASANA.md S9)                                     // suasana pasar tipis
e(31.0, "krik", 0.02); e(37.32, "dengung", 0.035, 5.5);                                                           // senja sepi; gudang pengap
e(0.62, "swish", -9); e(1.45, "kresek", -7);                                                                 // HOOK: lempar, telur masuk kantong di tong
e(6.45, "swish", -9);                                                                                         // Kusno nyamber
e(18.45, "tak", -12);                                                                                          // telur ditaruh di tray
e(29.2, "langkah", -12);                                                                                       // pembeli pindah
e(41.0, "napas", -10, 1.2);                                                                                    // Kusno mencium telur
e(51.55, "dum", -9);                                                                                          // "ada uji"
e(57.45, "tuing1", -11);                                                                                       // ikon ? warga bingung
e(58.75, "gemericik", -9, 1.6);                                                                               // diisi air
e(61.12, "plip", -10); e(61.2, "blub", -11, 1.2);                                                             // telur dicemplungin pelan, tenggelam
e(69.6, "splash", -8); e(69.7, "byurKecil", -10);                                                             // telur borongan ditumpahkan
e(74.55, "kacaKetuk1", -6); e(74.95, "kacaKetuk2", -5); e(74.98, "krek", -5);                              // ketuk ke bibir akuarium, krak
e(76.4, "terkesiap", -8); e(76.5, "whoosh", -12);                                                            // sepasar mundur
e(80.7, "dum", -9);                                                                                           // berdiri semua
e(82.62, "coret", -7); e(82.95, "coret", -7);                                                               // coret nama Kusno
e(85.85, "whoosh", -12); e(86.3, "kilau", -10);                                                               // masuk penjelas; pori menyala
e(89.1, "riser", -14);                                                                                        // rongga membesar
eBaru(98.55, "plip", -10);                                                                                     // v2.5: telur naik lalu ngambang (33a)
// 17 Des (analisis SFX): aksi yang tadinya bisu — langkah datang, benda diletakkan, gelembung, glek, pagi
eBaru(31.6, "langkah", -15);                                                                                     // 11a Bagas pulang senja
eBaru(43.4, "langkah", -14);                                                                                     // 14 Bu Ratmi berjalan
eBaru(48.3, "kertas", -6);                                                                                       // 15 buku pesanan dibuka
eBaru(53.35, "langkah", -13); eBaru(56.15, "langkah", -13);                                                     // 17–18 Kusno & Bagas datang membawa barang
eBaru(58.18, "tok", -13);                                                                                        // 19 akuarium ditaruh di meja
eBaru(71.4, "blub", -13, 1.4);                                                                                   // 23 telur Kusno ngambang
eBaru(79.5, "blub", -14, 1.2);                                                                                   // 26a sisa telur tenggelam
eBaru(96.3, "tik", -12);                                                                                         // 31 telur tengah berdiri
eBaru(101.95, "swish", -12);                                                                                     // 34 penampang ditegakkan
eBaru(105.0, "tegukLudah", -8);                                                                                  // 37 Kusno pucat: glek
eBaru(108.7, "burung", -24, 3.0);                                                                                // 40 pagi: burung tipis
eBaru(117.3, "srek", -12);                                                                                       // 42 lap keringat
eBaru(99.15, "whoosh", -12); eBaru(99.85, "swish", -9); eBaru(100.68, "kresek", -7);                          // v2.5: kilas balik hook, telur ngambang dibuang ke tong (33b)
e(103.7, "kainTarik", -9);                                                                                    // terpal tersibak
e(105.45, "whoosh", -12); e(105.6, "kilau", -10);                                                             // kilas kenangan
e(111.4, "kertas", -2); e(111.95, "kaching", -9);                                                           // buku pesanan: seribu butir
e(117.6, "langkah", -12);                                                                                      // Kusno nyamperin
e(123.95, "tak", -12);                                                                                         // akuarium disodorkan

{ const M = path.join(DIR, "musik_lama.wav"), f = [], X = 0.12;
  MUSIK_SEG.forEach(([nb, ol], i) => { const L = (i + 1 < MUSIK_SEG.length ? MUSIK_SEG[i + 1][0] : DUR) - nb + X, ms = Math.round(nb * 1000);
    f.push(`[0:a]atrim=${ol}:${Math.min(DUR_LAMA, ol + L).toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.08,afade=t=out:st=${Math.max(0, L - X).toFixed(3)}:d=${X},adelay=${ms}|${ms}[m${i}]`); });
  f.push(`${MUSIK_SEG.map((_, i) => `[m${i}]`).join("")}amix=inputs=${MUSIK_SEG.length}:duration=longest:normalize=0[out]`); fs.writeFileSync(path.join(DIR, "filter-musik.txt"), f.join(";"));
  ff(["-i", M, "-filter_complex_script", path.join(DIR, "filter-musik.txt"), "-map", "[out]", "-t", String(DUR), path.join(DIR, "musik.wav")]); }
const OUT = path.join(DIR, "sfx.wav"), inp = [], filt = [];
EV.forEach(([t, n, v, d, r], i) => { inp.push("-i", SAMPEL(n)); const ms = Math.round(t * 1000);
  filt.push(`[${i}:a]aresample=44100,aformat=channel_layouts=stereo,${r ? `asetrate=${Math.round(44100 * r)},aresample=44100,` : ""}${d ? `atrim=0:${d},afade=t=in:d=0.3,afade=t=out:st=${Math.max(0, d - 0.5)}:d=0.5,` : ""}volume=${v},adelay=${ms}|${ms}[e${i}]`); });
filt.push(`${EV.map((_, i) => `[e${i}]`).join("")}amix=inputs=${EV.length}:duration=longest:normalize=0[out]`); const FT = path.join(DIR, "filter-sfx.txt"); fs.writeFileSync(FT, filt.join(";"));
ff([...inp, "-filter_complex_script", FT, "-map", "[out]", "-t", String(DUR), OUT]);
// campur: musik tak putus (bagian sedih & penjelas sedikit lebih pelan), sidechain ke VO; master −15 LUFS
const CAMPUR = path.join(DIR, "campur.wav");
ff(["-i", VO, "-i", OUT, "-i", path.join(DIR, "musik.wav"), "-filter_complex", `[0:a]aresample=44100,aformat=channel_layouts=stereo,apad,atrim=0:${DUR},asplit=2[vo][sc];[2:a]atrim=0:${DUR},loudnorm=I=-22.5:TP=-6,volume=0.85:enable='between(t,29.4,37.67)+between(t,90.0,104.5)'[m];[m][sc]sidechaincompress=threshold=0.06:ratio=2.5:attack=20:release=400[md];[1:a]volume=0.7[sf];[vo][sf][md]amix=inputs=3:duration=first:normalize=0[out]`, "-map", "[out]", CAMPUR]);
const lufs = (f, af) => +/I:\s+(-?[0-9.]+) LUFS/.exec(spawnSync("ffmpeg", ["-hide_banner", "-i", f, "-af", af || "ebur128", "-f", "null", "-"]).stderr.toString().split("Summary:")[1])[1];
const I = lufs(CAMPUR);
ff(["-i", CAMPUR, "-af", `volume=${(-15 - I).toFixed(2)}dB,alimiter=limit=0.8:level=false`, "-c:a", "aac", "-b:a", "192k", path.join(__dirname, "audio-telur.m4a")]);
console.log("Selesai", EV.length, "SFX · loudness awal", I, "LUFS · akhir", lufs(path.join(__dirname, "audio-telur.m4a")), "LUFS");
