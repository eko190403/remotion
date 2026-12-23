// VO "PANCI SAKTI" -> vo-panci-jeda.m4a + amplop. Hening JEDA dtk disisipkan di JEDA_DI (sesudah "Yang tangannya bersih...") agar shot Pak Wiryo menunduk tertahan.
const { execFileSync } = require("child_process"), path = require("path"), fs = require("fs");
const SRC = path.join(__dirname, fs.readdirSync(__dirname).find((f) => /^ElevenLabs.*\.mp3$/.test(f))), OUT = path.join(__dirname, "vo-panci-jeda.m4a");
const JEDA_DI = 104.8, JEDA = 0.7;
const f = `[0:a]aresample=44100,aformat=channel_layouts=mono,asplit=2[x][y];[x]atrim=0:${JEDA_DI},asetpts=PTS-STARTPTS[a];anullsrc=r=44100:cl=mono,atrim=0:${JEDA}[b];[y]atrim=start=${JEDA_DI},asetpts=PTS-STARTPTS[c];[a][b][c]concat=n=3:v=0:a=1[out]`;
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", SRC, "-filter_complex", f, "-map", "[out]", "-c:a", "aac", "-b:a", "160k", OUT]);
execFileSync("node", [path.join(__dirname, "..", "amplop-vo.js"), OUT, path.join(__dirname, "amplop-panci.js"), "AMPLOP_PANCI"], { stdio: "inherit" });
