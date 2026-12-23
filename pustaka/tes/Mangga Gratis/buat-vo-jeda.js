// VO "MANGGA GRATIS" -> vo-mangga-jeda.m4a + amplop. Kalimat "Sore itu anak-anak datang. Baca papan... saling pandang." tidak ada di rekaman,
// jadi disisipkan hening JEDA dtk di JEDA_DI (sesudah "Kita lihat nanti, Pak.") untuk beat bisu anak-anak datang. Jalankan: node buat-vo-jeda.js
const { execFileSync } = require("child_process"), path = require("path");
const SRC = path.join(__dirname, "vo-mangga.m4a"), OUT = path.join(__dirname, "vo-mangga-jeda.m4a");
const JEDA_DI = 50.4, JEDA = 4.0;   // harus sama dengan mangga.js
const f = `[0:a]atrim=0:${JEDA_DI},asetpts=PTS-STARTPTS,afade=t=out:st=${JEDA_DI - 0.012}:d=0.012[a];anullsrc=r=44100:cl=mono,atrim=0:${JEDA}[b];` +
  `[0:a]atrim=start=${JEDA_DI},asetpts=PTS-STARTPTS,afade=t=in:d=0.01[c];[a]aresample=44100,aformat=channel_layouts=mono[a2];[c]aresample=44100,aformat=channel_layouts=mono[c2];[a2][b][c2]concat=n=3:v=0:a=1[out]`;
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", SRC, "-filter_complex", f, "-map", "[out]", "-c:a", "aac", "-b:a", "160k", OUT]);
execFileSync("node", [path.join(__dirname, "..", "amplop-vo.js"), OUT, path.join(__dirname, "amplop-mangga.js"), "AMPLOP_MANGGA"], { stdio: "inherit" });
console.log("Selesai:", OUT);
