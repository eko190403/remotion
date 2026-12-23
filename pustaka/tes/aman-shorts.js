// PENGAMAN LAYAR SHORTS (dipakai semua konten Shorts; pasang setelah three.min.js)
// Area yang tertutup UI YouTube Shorts: atas ~8% (ikon cari), bawah ~25% (judul, nama channel, musik), kanan ~15% (tombol like/komentar/bagikan).
// 1) Kamera "mundur" otomatis: FOV diperlebar 12% saat layar potret -> objek di pinggir tidak terpotong.
// 3) Watermark @AkalSiJoni di kiri bawah (lihat bawah).
// 2) Subtitle dinaikkan ke 30% dari bawah dan dijauhkan dari tombol kanan; jam sudut digeser ke bawah ikon atas.
(() => {
  const ZOOM = 1.12;
  if (window.THREE) {
    const P = THREE.PerspectiveCamera.prototype, asli = P.updateProjectionMatrix;
    P.updateProjectionMatrix = function () {
      if (this.aspect < 1 && !this.userData.tanpaAman) { const f = this.fov; this.fov = 2 * Math.atan(Math.tan(f * Math.PI / 360) * ZOOM) * 180 / Math.PI; asli.call(this); this.fov = f; }
      else asli.call(this);
    };
  }
  const css = document.createElement("style");
  css.textContent = ".ov.sub{bottom:30%!important;padding:0 15% 0 7%!important}#jam{top:8.5%!important}";
  (document.head || document.documentElement).appendChild(css);
  // 3) Watermark channel: kiri bawah, di celah antara UI YouTube (25% bawah) dan subtitle (30%). Ganti/ matikan: window.WATERMARK = "..." / false sebelum skrip ini.
  const WM = window.WATERMARK === undefined ? "@AkalSiJoni" : window.WATERMARK;
  if (WM) { const pasang = () => { if (document.getElementById("watermark")) return; const d = document.createElement("div"); d.id = "watermark"; d.textContent = WM;
      d.style.cssText = "position:fixed;left:5%;bottom:26.3%;z-index:30;pointer-events:none;font:800 min(3.6vw,2.05vh) Arial,sans-serif;color:#fff;opacity:.85;letter-spacing:.02em;-webkit-text-stroke:.05em rgba(0,0,0,.75);paint-order:stroke fill;text-shadow:0 0 .3em rgba(0,0,0,.9),0 .06em .12em rgba(0,0,0,.95)";
      document.body.appendChild(d); };
    document.body ? pasang() : addEventListener("DOMContentLoaded", pasang); }
})();
