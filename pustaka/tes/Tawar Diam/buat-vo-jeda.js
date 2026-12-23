// VO "TAWAR DIAM" v2 -> vo-tawar-jeda.wav + vo/baris.json (waktu tiap baris di linimasa akhir). Jalankan: node buat-vo-jeda.js
const { execFileSync } = require("child_process"), fs = require("fs"), path = require("path");
const SRC = path.join(__dirname, "ElevenLabs_2026-11-28T15_39_03_Senja_pvc_s50_sim75_v4.mp3"), OUT = path.join(__dirname, "vo-tawar-jeda.wav");
// [nomor baris, mulai, akhir di VO asli, hening sesudahnya (dtk)]
const BARIS = [
  [1, 0, 10.45, 0.5],      // hook (1-3)
  [4, 10.45, 17.65, 0.8],  // Joni menawar
  [5, 17.65, 20.77, 0.6],  // penjual mentok
  [6, 20.77, 23.71, 1.0],  // narator: turun 5 ribu
  [7, 23.71, 26.4, 0.4],   // Joni pamer diskon
  [8, 26.4, 30.69, 0.6],   // Darto: kamu diam aja
  [9, 30.69, 32.65, 1.2],  // Joni bingung
  [10, 32.65, 33.92, 0.3], // berapa, Bang?
  [11, 33.92, 35.15, 3.0], // seratus ribu -> HENING 3
  [12, 35.15, 37.7, 2.0],  // 85 -> HENING 2
  [13, 37.7, 39.06, 2.5],  // 75 -> HENING 2,5
  [14, 39.06, 42.2, 0.4],  // 60, ambil!
  [15, 42.2, 43.2, 0.8],   // Oke.
  [16, 43.2, 45.47, 1.5],  // Joni berbisik
  [17, 45.47, 49.75, 0.8], // penjelasan 1
  [18, 49.75, 56.6, 0.8],  // penjelasan 2
  [19, 56.6, 60.09, 1.0],  // sambil senyum
  [20, 60.09, 64.76, 1.8], // PESAN
  [21, 64.76, 65.72, 2.0], // penjual 2: seratus -> HENING 2
  [22, 65.72, 68.37, 1.0], // Joni bayar seratus + siap (23)
  [24, 68.37, 73.43, 0.6], // dua detik lama sekali
  [25, 73.43, 76.434, 1.2] // CTA
];
const f = [], waktu = []; let n = 0, t = 0;
BARIS.forEach(([no, a, b, jeda]) => {
  waktu.push({ baris: no, mulai: +t.toFixed(3), asal: a, geser: +(t - a).toFixed(3) });
  f.push(`[0:a]atrim=${a}:${b},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st=${(b - a - 0.012).toFixed(3)}:d=0.012[s${n++}]`);
  f.push(`anullsrc=r=44100:cl=mono,atrim=0:${jeda}[s${n++}]`);
  t += b - a + jeda;
});
f.push(`${Array.from({ length: n }, (_, i) => `[s${i}]`).join("")}concat=n=${n}:v=0:a=1,aresample=44100,aformat=channel_layouts=mono[out]`);
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", SRC, "-filter_complex", f.join(";"), "-map", "[out]", OUT]);
fs.writeFileSync(path.join(__dirname, "vo", "baris.json"), JSON.stringify({ durasi: +t.toFixed(3), baris: waktu }, null, 1));
console.log("Selesai:", OUT, "durasi", t.toFixed(2), "dtk");
waktu.forEach((w) => console.log(w.baris, w.mulai));
