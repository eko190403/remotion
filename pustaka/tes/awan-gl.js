// AWAN-GL.JS — adaptor render di komputer cloud Linux (tanpa kartu grafis). Di Windows (PC rumah) TIDAK melakukan apa-apa.
// Semua skrip (rekam-cek.js, cuplik.js, cek-kamera.js, tonton.js, ...) memanggil Chromium dengan setelan RTX/Direct3D.
// Adaptor ini menukar setelan itu dengan SwiftShader (WebGL lewat prosesor) + headless, tanpa mengubah skrip aslinya.
// Dipasang otomatis oleh ../../siapkan-awan.sh lewat NODE_OPTIONS="--require <path>/awan-gl.js".
"use strict";
if (process.platform !== "win32" || process.env.AWAN_PAKSA) {   // AWAN_PAKSA=1: uji mode cloud di PC Windows
  const Module = require("module"), asli = Module.prototype.require;
  const BUANG = /^--(use-gl|use-angle|force_high_performance_gpu|enable-gpu$|enable-gpu=)/;
  const tambal = (pw) => {
    if (!pw || !pw.chromium || pw.chromium.__awan) return pw;
    const luncur = pw.chromium.launch.bind(pw.chromium);
    pw.chromium.launch = (o = {}) => {
      const args = (o.args || []).filter((a) => !BUANG.test(a));
      args.push("--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--no-sandbox");
      const opsi = { ...o, headless: true, args };
      if (!opsi.executablePath && process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH) opsi.executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
      return luncur(opsi);
    };
    pw.chromium.__awan = true;
    return pw;
  };
  Module.prototype.require = function (id) {
    const m = asli.apply(this, arguments);
    return id === "playwright" || id === "playwright-core" || id === "@playwright/test" ? tambal(m) : m;
  };
}
