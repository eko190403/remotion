// REKAM VIDEO SHORTS EPISODE 2-5 (1080x1920, 30 fps, audio narasi) — waktu VIRTUAL yang deterministik.
// Pakai:  node rekam.js 2          -> episode2_shorts.mp4
//         node rekam.js 3 10 5     -> uji: mulai detik 10, durasi 5 detik (episode3_shorts_uji.mp4)
// Prasyarat: node, ffmpeg di PATH, npm i playwright && npx playwright install chromium
//
// Kenapa versi lama terlihat dipercepat: tiap frame video menjalankan beberapa requestAnimationFrame
// (double-rAF + screenshot), dan tiap rAF menambah waktu animasi 3D (ombak, kapal, karakter).
// Di sini jam browser dipalsukan (page.clock): per frame video jam maju TEPAT 1/30 detik,
// berapa pun rAF yang jalan dan selambat apa pun komputernya. Jadi gerakan = kecepatan asli.
const { chromium } = require("playwright");
const { spawn } = require("child_process");
const path = require("path");

const EP = {
  2: { html: "Kapal Bajak Laut/Kapal_Bajak_Laut_3D_Episode2.html", anim: "Episode2Animation", siap: ["Episode2Animation", "Episode1Visual"], audio: "Kapal Bajak Laut/narasi-ep2.mp3", dur: 95.8, sfx: "Kapal Bajak Laut/sfx-ep2.m4a" },
  3: { html: "Kapal Bajak Laut/Kapal_Bajak_Laut_3D_Episode3.html", anim: "Episode3Animation", siap: ["Episode3Animation", "Episode1Visual", "Episode3Visual"], audio: "Kapal Bajak Laut/narasi-ep3.mp3", dur: 61.1, sfx: "Kapal Bajak Laut/sfx-ep3.m4a", dialog: "Kapal Bajak Laut/dialog-ep3.m4a" },
  4: { html: "Kapal Bajak Laut/Kapal_Bajak_Laut_3D_Episode4.html", anim: "Episode4Animation", siap: ["Episode4Animation", "Episode4Visual"], audio: "Kapal Bajak Laut/narasi-ep4.mp3", dur: 60.0 },
  vasa: { html: "vasa/Vasa_Tenggelam_20_Menit.html", anim: "VasaAnimation", siap: ["VasaAnimation"], audio: "vasa/ElevenLabs_2026-11-18T11_08_49_Senja_pvc_s50_sim75_v4.mp3", dur: 63.48, sfx: "vasa/sfx-vasa.m4a", sfxVol: 0.8, out: "vasa_shorts" },
  ching: { html: "ching sih/Ching_Shih_Bajak_Laut.html", anim: "ChingAnimation", siap: ["ChingAnimation"], audio: "ching sih/ElevenLabs_2026-11-18T11_37_47_Senja_pvc_s50_sim75_v4.mp3", dur: 65.96, sfx: "ching sih/sfx-ching.m4a", sfxVol: 0.55, out: "ching_shih_shorts" },
  mary: { html: "Mary Celeste/Mary_Celeste_Kapal_Hantu.html", anim: "MaryAnimation", siap: ["MaryAnimation"], audio: "Mary Celeste/ElevenLabs_2026-11-18T12_42_16_Senja_pvc_s50_sim75_v4.mp3", dur: 71.55, sfx: "Mary Celeste/sfx-mary.m4a", sfxVol: 0.8, out: "mary_celeste_shorts" },
  kudis: { html: "produksi kudis/Kudis_Pembunuh_Pelaut.html", anim: "KudisAnimation", siap: ["KudisAnimation"], audio: "produksi kudis/ElevenLabs_2026-11-18T13_55_25_Senandika - Young, Confident and Clear_pvc_s50_sim75_v4.mp3", dur: 70.69, sfx: "produksi kudis/sfx-kudis.m4a", sfxVol: 0.9, out: "kudis_shorts" },
  pulau: { html: "Pulau Kecil di Maluku yang Ditukar dengan New York/Pulau_Run_Ditukar_New_York.html", anim: "PulauAnimation", siap: ["PulauAnimation"], audio: "Pulau Kecil di Maluku yang Ditukar dengan New York/ElevenLabs_2026-11-19T00_39_27_Senandika - Young, Confident and Clear_pvc_s50_sim75_v4.mp3", dur: 72.2, sfx: "Pulau Kecil di Maluku yang Ditukar dengan New York/sfx-pulau.m4a", sfxVol: 0.85, out: "pulau_run_shorts" },
  titanic: { html: "Dia Selamat dari Titanic/Violet_Selamat_Titanic.html", anim: "TitanicAnimation", siap: ["TitanicAnimation"], audio: "Dia Selamat dari Titanic/ElevenLabs_2026-11-19T02_09_19_Senandika - Young, Confident and Clear_pvc_s50_sim75_v4.mp3", dur: 51.96, sfx: "Dia Selamat dari Titanic/sfx-titanic.m4a", sfxVol: 0.5, out: "titanic_violet_shorts" },
  krakatau: { html: "Suara Paling Keras dalam Sejarah/Suara_Paling_Keras_Krakatau.html", anim: "KrakatauAnimation", siap: ["KrakatauAnimation"], audio: "Suara Paling Keras dalam Sejarah/ElevenLabs_2026-11-19T03_50_05_Senandika - Young, Confident and Clear_pvc_s50_sim75_v4.mp3", dur: 59.17, sfx: "Suara Paling Keras dalam Sejarah/sfx-krakatau.m4a", sfxVol: 0.6, out: "krakatau_suara_shorts" },
  baychimo: { html: "Kapal Hantu yang Berlayar Sendiri/Kapal_Hantu_Baychimo.html", anim: "BaychimoAnimation", siap: ["BaychimoAnimation"], audio: "Kapal Hantu yang Berlayar Sendiri/ElevenLabs_2026-11-19T06_20_10_Senandika - Young, Confident and Clear_pvc_s50_sim75_v4.mp3", dur: 55.64, sfx: "Kapal Hantu yang Berlayar Sendiri/sfx-baychimo.m4a", sfxVol: 0.9, out: "baychimo_shorts" },
  subuh1: { html: "Sebelum Subuh, Part 1/Sebelum_Subuh_Part1.html", anim: "SubuhAnimation", siap: ["SubuhAnimation"], audio: "Sebelum Subuh, Part 1/vo-part1-tanpa-cta.m4a", dur: 58.86, sfx: "Sebelum Subuh, Part 1/sfx-subuh.m4a", sfxVol: 0.55, out: "sebelum_subuh_part1_shorts" },
  menang: { html: "Menang 50 Juta, Sorenya Habis/Menang_50_Juta_Sorenya_Habis.html", anim: "MenangAnimation", siap: ["MenangAnimation"], audio: "Menang 50 Juta, Sorenya Habis/ElevenLabs_2026-11-19T16_08_28_Senandika - Young, Confident and Clear_pvc_s50_sim75_v4.mp3", dur: 44.12, sfx: "Menang 50 Juta, Sorenya Habis/sfx-menang.m4a", sfxVol: 0.4, out: "menang_50_juta_shorts" },
  balap: { html: "Joni Menang Balap Perahu/Joni_Menang_Balap_Perahu.html", anim: "BalapAnimation", siap: ["BalapAnimation"], audio: "Joni Menang Balap Perahu/ElevenLabs_2026-11-19T16_57_00_Senandika - Young, Confident and Clear_pvc_s50_sim75_v4.mp3", dur: 31.71, sfx: "Joni Menang Balap Perahu/sfx-balap.m4a", sfxVol: 0.5, out: "joni_balap_perahu_shorts" },
  pindang: { html: "Ikan Seharga Miliaran Jadi Pindang/Ikan_Miliaran_Jadi_Pindang.html", anim: "PindangAnimation", siap: ["PindangAnimation"], audio: "Ikan Seharga Miliaran Jadi Pindang/vo-pindang-rapat.m4a", dur: 31.48, sfx: "Ikan Seharga Miliaran Jadi Pindang/sfx-pindang.m4a", sfxVol: 0.5, out: "joni_ikan_pindang_shorts" },
  darto: { html: "Pak Darto Akhirnya Kena/Pak_Darto_Akhirnya_Kena.html", anim: "DartoAnimation", siap: ["DartoAnimation"], audio: "Pak Darto Akhirnya Kena/vo-darto-v2.m4a", dur: 36.6, sfx: "Pak Darto Akhirnya Kena/sfx-darto.m4a", sfxVol: 0.5, out: "pak_darto_kena_shorts" },
  sinyal: { html: "Cari Sinyal Demi Mak Ijah/Cari_Sinyal_Mak_Ijah.html", anim: "SinyalAnimation", siap: ["SinyalAnimation"], audio: "Cari Sinyal Demi Mak Ijah/vo-sinyal-jeda.m4a", dur: 30.25, sfx: "Cari Sinyal Demi Mak Ijah/sfx-sinyal.m4a", sfxVol: 0.5, out: "joni_cari_sinyal_shorts" },
  pura: { html: "Pura-Pura Sakit Biar Nggak Kerja Bakti/Pura_Pura_Sakit.html", anim: "PuraAnimation", siap: ["PuraAnimation"], audio: "Pura-Pura Sakit Biar Nggak Kerja Bakti/vo-pura-jeda.m4a", dur: 32.8, sfx: "Pura-Pura Sakit Biar Nggak Kerja Bakti/sfx-pura.m4a", sfxVol: 0.5, out: "joni_pura_pura_sakit_shorts" },
  pura2: { html: "Pura-Pura Sakit Biar Nggak Kerja Bakti/Pura_v2.html", anim: "PuraV2", siap: ["PuraV2"], audio: "Pura-Pura Sakit Biar Nggak Kerja Bakti/audio-v3.m4a", dur: 30.0, out: "joni_pura_pura_sakit_v4_shorts" },
  ember: { html: "Ember Bocor/Ember_Bocor.html", anim: "EmberBocor", siap: ["EmberBocor"], audio: "Ember Bocor/audio-ember.m4a", dur: 88.5, out: "joni_ember_bocor_shorts" },
  sandal: { html: "Sandal Masjid/Sandal_Masjid.html", anim: "SandalMasjid", siap: ["SandalMasjid"], audio: "Sandal Masjid/audio-sandal.m4a", dur: 99.8, out: "joni_sandal_masjid_shorts" },
  tawar: { html: "Tawar Diam/Tawar_Diam.html", anim: "TawarDiam", siap: ["TawarDiam"], audio: "Tawar Diam/audio-tawar.m4a", dur: 101.2, out: "joni_tawar_diam_shorts" },
  panci: { html: "Panci Sakti/Panci_Sakti.html", anim: "PanciSakti", siap: ["PanciSakti"], audio: "Panci Sakti/audio-panci.m4a", dur: 109.2, out: "joni_panci_sakti_shorts" },
  gorengan: { html: "Gorengan Gratis/Gorengan_Gratis.html", anim: "GorenganGratis", siap: ["GorenganGratis"], audio: "Gorengan Gratis/audio-gorengan.m4a", dur: 69.6, out: "joni_gorengan_gratis_shorts" },
  warung: { html: "Warung Gaib/Warung_Gaib.html", anim: "WarungGaib", siap: ["WarungGaib"], audio: "Warung Gaib/audio-warung.m4a", dur: 70.0, out: "joni_warung_gaib_shorts" },
  kunci: { html: "Kunci dari Kakek/Kunci_Dari_Kakek.html", anim: "KunciDariKakek", siap: ["KunciDariKakek"], audio: "Kunci dari Kakek/audio-kunci.m4a", dur: 57.4, out: "joni_kunci_dari_kakek_shorts" },
  kendi: { html: "Kendi Kebun/Kendi_Kebun.html", anim: "KendiKebun", siap: ["KendiKebun"], audio: "Kendi Kebun/audio-kendi.m4a", dur: 115.91, out: "kendi_kebun_shorts" },
  naga: { html: "Lampu Buah Naga/Lampu_Buah_Naga.html", anim: "LampuBuahNaga", siap: ["LampuBuahNaga"], audio: "Lampu Buah Naga/audio-naga.m4a", dur: 112.2, out: "lampu_buah_naga_shorts" },
  lampu: { html: "Lampu Botol/Lampu_Botol.html", anim: "LampuBotol", siap: ["LampuBotol"], audio: "Lampu Botol/audio-lampu.m4a", dur: 80.0, out: "joni_lampu_botol_shorts" },
  ban: { html: "Ban Kempes/Ban_Kempes.html", anim: "BanKempes", siap: ["BanKempes"], audio: "Ban Kempes/audio-ban.m4a", dur: 110.99, out: "ban_kempes_shorts" },
  mirip: { html: "Mirip Mantan/Mirip_Mantan.html", anim: "MiripMantan", siap: ["MiripMantan"], audio: "Mirip Mantan/audio-mirip.m4a", dur: 50.6, out: "mirip_mantan_shorts" },
  koin: { html: "Lempar Koin/Lempar_Koin.html", anim: "LemparKoin", siap: ["LemparKoin"], audio: "Lempar Koin/audio-koin.m4a", dur: 91.0, out: "lempar_koin_shorts" },
  jalan: { html: "Hukum Jalan Raya/Hukum_Jalan_Raya.html", anim: "HukumJalanRaya", siap: ["HukumJalanRaya"], audio: "Hukum Jalan Raya/audio-jalan.m4a", dur: 46.4, out: "hukum_jalan_raya_shorts" },
  menu: { html: "Menu Umpan/Menu_Umpan.html", anim: "MenuUmpan", siap: ["MenuUmpan"], audio: "Menu Umpan/audio-menu.m4a", dur: 100.34, out: "menu_umpan_shorts" },
  telur: { html: "Telur Ngambang/Telur_Ngambang.html", anim: "TelurNgambang", siap: ["TelurNgambang"], audio: "Telur Ngambang/audio-telur.m4a", dur: 125.0, out: "telur_ngambang_shorts", hd: { fps: 60, skala: 2, keluar: [1080, 1920], crf: 17, maxrate: "12M", jpeg: 95 } },
  kiper: { html: "Kiper Diam/Kiper_Diam.html", anim: "KiperDiam", siap: ["KiperDiam"], audio: "Kiper Diam/audio-kiper.m4a", dinamika: true, dur: 103.6, out: "kiper_diam_shorts", hd: { fps: 60, skala: 2, keluar: [1080, 1920], crf: 17, maxrate: "12M", jpeg: 95 } },
  ketuk: { html: "Ketuk Ember/Ketuk_Ember.html", anim: "KetukEmber", siap: ["KetukEmber"], audio: "Ketuk Ember/audio-ketuk.m4a", dur: 117.5, out: "ketuk_ember_shorts", hd: { fps: 60, skala: 2, keluar: [1080, 1920], crf: 17, maxrate: "12M", jpeg: 95 } },
  selimut: { html: "Selimut Panci/Selimut_Panci.html", anim: "SelimutPanci", siap: ["SelimutPanci"], audio: "Selimut Panci/audio-selimut.m4a", dur: 81.02, out: "selimut_panci_shorts" },
  kopimotor: { html: "Kopi Jadi Motor/Kopi_Jadi_Motor.html", anim: "KopiJadiMotor", siap: ["KopiJadiMotor"], audio: "Kopi Jadi Motor/audio-kopi.m4a", dur: 31.5, out: "joni_kopi_jadi_motor_shorts" },
  helm: { html: "Helm Maling/Helm_Maling.html", anim: "HelmMaling", siap: ["HelmMaling"], audio: "Helm Maling/audio-helm.m4a", dur: 59.55, out: "joni_helm_maling_shorts" },
  ayam: { html: "Ayam Pink/Ayam_Pink.html", anim: "AyamPink", siap: ["AyamPink"], audio: "Ayam Pink/audio-ayam.m4a", dur: 51.9, out: "joni_ayam_pink_shorts" },
  lelang: { html: "Lelang Uang/Lelang_Uang.html", anim: "LelangUang", siap: ["LelangUang"], audio: "Lelang Uang/audio-lelang.m4a", dur: 89.66, out: "joni_lelang_uang_shorts" },
  mangga: { html: "Mangga Gratis/Mangga_Gratis.html", anim: "ManggaGratis", siap: ["ManggaGratis"], audio: "Mangga Gratis/audio-mangga.m4a", dur: 94.36, out: "joni_mangga_gratis_shorts" },
  cctv: { html: "CCTV Maling Mangga/CCTV_Maling_Mangga.html", anim: "CctvAnimation", siap: ["CctvAnimation"], audio: "CCTV Maling Mangga/vo-cctv-rapat.m4a", dur: 33.72, sfx: "CCTV Maling Mangga/sfx-cctv.m4a", sfxVol: 0.5, out: "joni_cctv_maling_mangga_shorts" },
  renang: { html: "Jonni gabisa berenang/Joni_Nggak_Bisa_Berenang.html", anim: "RenangAnimation", siap: ["RenangAnimation"], audio: "Jonni gabisa berenang/vo-renang-rapat.m4a", dur: 35.43, sfx: "Jonni gabisa berenang/sfx-renang.m4a", sfxVol: 0.5, out: "joni_nggak_bisa_berenang_shorts" },
  beo: { html: "Beo Pak Darto Bongkar Rahasia/Beo_Pak_Darto.html", anim: "BeoAnimation", siap: ["BeoAnimation"], audio: "Beo Pak Darto Bongkar Rahasia/vo-beo-rapat.m4a", dur: 29.71, sfx: "Beo Pak Darto Bongkar Rahasia/sfx-beo.m4a", sfxVol: 0.5, out: "beo_pak_darto_shorts" },
  mall: { html: "Joni & Pak Darto ke Mall/Joni_Darto_Mall.html", anim: "MallAnimation", siap: ["MallAnimation"], audio: "Joni & Pak Darto ke Mall/vo-mall-rapat.m4a", dur: 32.77, sfx: "Joni & Pak Darto ke Mall/sfx-mall.m4a", sfxVol: 0.5, out: "joni_darto_mall_shorts" },
  kopi: { html: "Kenapa Warung Kopi Gratis Joni Bikin Pak Darto Bangkrut/Warung_Kopi_Gratis.html", anim: "KopiAnimation", siap: ["KopiAnimation"], audio: "Kenapa Warung Kopi Gratis Joni Bikin Pak Darto Bangkrut/vo-kopi-rapat.m4a", dur: 40.06, sfx: "Kenapa Warung Kopi Gratis Joni Bikin Pak Darto Bangkrut/sfx-kopi.m4a", sfxVol: 0.5, out: "warung_kopi_gratis_joni_shorts" },
  petir: { html: "Joni Disambar Petir 7 Kali/Joni_Disambar_Petir.html", anim: "PetirAnimation", siap: ["PetirAnimation"], audio: "Joni Disambar Petir 7 Kali/vo-petir-rapat.m4a", dur: 54.54, sfx: "Joni Disambar Petir 7 Kali/sfx-petir.m4a", sfxVol: 0.5, out: "joni_disambar_petir_shorts" },
  berouw: { html: "berow/Berouw_Kapal_Di_Hutan.html", anim: "BerouwAnimation", siap: ["BerouwAnimation"], audio: "berow/ElevenLabs_2026-11-18T10_14_15_Senja_pvc_s50_sim75_v4.mp3", dur: 51.4, sfx: "berow/sfx-berouw.m4a", sfxVol: 0.8, out: "berouw_shorts" },
  5: { html: "Kapal Bajak Laut/Kapal_Bajak_Laut_3D_Episode5.html", anim: "Episode5Animation", siap: ["Episode5Animation", "Episode5Visual"], audio: "Kapal Bajak Laut/narasi-ep5.mp3", dur: 60.0, sembunyi: ",#ep5-scene-banner" },
};
const n = process.argv[2];   // 2..5 atau 'berouw'
const cfg = EP[n];
if (!cfg) { console.log("Pakai: node rekam.js <2|3|4|5|berouw> [mulaiDetik] [durasiDetik]"); process.exit(1); }
const MULAI = Number(process.argv[3] || 0);
const UJI = process.argv[3] != null;
const DUR = Number(process.argv[4] || (cfg.dur - MULAI));
// cfg.hd (opsional, "super HD"): { fps, skala (render = 540x960 x skala), keluar: [w,h] (diperkecil lanczos = supersampling), crf, maxrate, jpeg }
const HD = cfg.hd || null, FPS = HD ? HD.fps : 30, W = 540, H = 960, SCALE = HD ? HD.skala : 2;
// hasil render otomatis masuk ke folder konten masing-masing (folder tempat file VO berada); seri episode lama -> "Kapal Bajak Laut"
const FOLDER = cfg.folder || (path.dirname(cfg.audio) !== "." ? path.dirname(cfg.audio) : "Kapal Bajak Laut");
require("fs").mkdirSync(FOLDER, { recursive: true });
const OUT_AKHIR = path.join(FOLDER, `${cfg.out || `episode${n}_shorts`}${UJI ? "_uji" : ""}.mp4`);
// tulis ke file _proses dulu: bila render dibatalkan, MP4 final lama tetap utuh (17 Des: render batal sempat merusak file jadi)
const OUT = OUT_AKHIR.replace(/\.mp4$/, "_proses.mp4");

(async () => {
  const GPU = !process.env.REKAM_CPU; const GL = GPU ? ["--force_high_performance_gpu", "--use-gl=angle", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] : ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];   // default kartu grafis RTX (~9x lebih cepat); REKAM_CPU=1 -> swiftshader lama
  const br = await chromium.launch({ headless: !GPU, args: [...GL, "--autoplay-policy=no-user-gesture-required"] });
  const pg = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE });
  pg.on("pageerror", (e) => console.log("pageerror:", e.message));

  // Jam palsu dipasang sebelum halaman dimuat (performance.now, Date, setTimeout, requestAnimationFrame)
  await pg.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await pg.goto("file://" + path.resolve(cfg.html));
  await pg.waitForFunction((nama) => nama.every((k) => window[k]), cfg.siap, { timeout: 60000 });
  await pg.keyboard.press("h");
  await pg.addStyleTag({ content: `#player,#pl-buka,#ui${cfg.sembunyi || ""}{display:none!important}` });
  await pg.clock.runFor(3000);                         // beri waktu (virtual) tekstur & setTimeout inisialisasi
  for (let coba = 0; ; coba++) {                        // mulai sekarang jam hanya maju saat kita suruh (ulang bila halaman berat & jam keburu lewat)
    const sekarang = await pg.evaluate(() => Date.now());
    try { await pg.clock.pauseAt(sekarang + 5000 + coba * 20000); break; } catch (e) { if (coba >= 4) throw e; }
  }

  // Pemanasan 1 detik sebelum MULAI agar kamera & transisi sudah mapan (tidak direkam)
  const setT = (t) => pg.evaluate(({ t, anim }) => {
    const a = document.getElementById("vo-narator");
    if (a) { a.pause(); a.currentTime = t; }
    if (window[anim]) window[anim].update(t);
  }, { t, anim: cfg.anim });
  const msFrame = (i) => Math.round((i + 1) * 1000 / FPS) - Math.round(i * 1000 / FPS);   // 33/34/33 ms, tanpa drift
  if (MULAI > 0) for (let k = FPS; k > 0; k--) { await setT(MULAI - k / FPS); await pg.clock.runFor(msFrame(k)); }

  // audio: narasi (+ track SFX bila ada, misal sfx-ep3.m4a dari buat-sfx-ep3.js), dicampur di bawah suara narator
  const fs = require("fs");
  const adaSfx = cfg.sfx && fs.existsSync(cfg.sfx);
  if (cfg.sfx && !adaSfx) console.log(`(SFX ${cfg.sfx} belum ada — jalankan dulu: node buat-sfx-ep${n}.js)`);
  const adaDialog = cfg.dialog && fs.existsSync(cfg.dialog) && adaSfx;
  const audioArgs = adaDialog
    ? ["-ss", String(MULAI), "-i", cfg.audio, "-ss", String(MULAI), "-i", cfg.sfx, "-ss", String(MULAI), "-i", cfg.dialog,
       "-filter_complex", "[1:a]aresample=44100,aformat=channel_layouts=stereo,volume=1.0[v];[3:a]aresample=44100,aformat=channel_layouts=stereo,asplit=2[dk][dm];" +
         "[v][dk]sidechaincompress=threshold=0.015:ratio=8:attack=15:release=280:makeup=1[vd];[2:a]aresample=44100,volume=" + (cfg.sfxVol || 0.55) + "[s];" +
         "[vd][s][dm]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.95,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[a]",
       "-map", "0:v", "-map", "[a]"]
    : adaSfx
    ? ["-ss", String(MULAI), "-i", cfg.audio, "-ss", String(MULAI), "-i", cfg.sfx,
       "-filter_complex", "[1:a]aresample=44100,acompressor=threshold=-24dB:ratio=3:attack=5:release=150:makeup=3,dynaudnorm=f=250:g=11:p=0.9:m=8[v0];[v0]asplit=2[v][vk];[2:a]aresample=44100,volume=" + (cfg.sfxVol || 0.55) + "[s0];[s0][vk]sidechaincompress=threshold=0.04:ratio=4:attack=30:release=350[s];[v][s]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95,aresample=44100[a]",
       "-map", "0:v", "-map", "[a]"]
    : ["-ss", String(MULAI), "-i", cfg.audio, "-af", cfg.dinamika ? "aresample=44100" : "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100"];   // kekerasan suara standar YouTube (-14 LUFS)
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
    ...audioArgs, "-t", String(DUR), ...(HD ? ["-vf", `scale=${HD.keluar[0]}:${HD.keluar[1]}:flags=lanczos`, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-profile:v", "high", "-crf", String(HD.crf), "-maxrate", HD.maxrate, "-bufsize", "64M", "-preset", "slow", "-tune", "animation", "-r", String(FPS), "-g", String(FPS / 2)]
          : ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-b:v", "7M", "-maxrate", "8M", "-bufsize", "14M", "-preset", "medium"]),
    "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", OUT], { stdio: ["pipe", "inherit", "inherit"] });

  await setT(MULAI); await pg.screenshot({ type: "jpeg", timeout: 300000 });   // pemanasan: kompilasi shader frame pertama bisa lama (tidak direkam)
  pg.setDefaultTimeout(120000);
  const total = Math.round(DUR * FPS), t0 = Date.now();
  for (let i = 0; i < total; i++) {
    const t = MULAI + i / FPS;
    await setT(t);
    await pg.clock.runFor(msFrame(i));                 // tepat 1/30 detik waktu animasi per frame
    const buf = await pg.screenshot({ type: "jpeg", quality: HD ? HD.jpeg : 92 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    if (i % 90 === 0) {
      const lalu = (Date.now() - t0) / 1000, sisa = i ? lalu / i * (total - i) : 0;
      console.log(`frame ${i}/${total}  (sisa ~${Math.round(sisa / 60)} menit)`);
    }
  }
  ff.stdin.end(); await new Promise((r) => ff.on("close", r)); await br.close();
  // loudness 2-pass: ukur (stderr ffmpeg), lalu gain ke -14 LUFS + limiter (true peak <= -1 dBTP); video disalin tanpa encode ulang
  try {
    const { spawnSync } = require("child_process");
    const ukurLUFS = (f) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-i", f, "-af", "loudnorm=print_format=json", "-f", "null", "-"]).stderr.toString(); return JSON.parse(e.slice(e.lastIndexOf("{"), e.lastIndexOf("}") + 1)); };
    for (let k = 0; k < 2; k++) {   // 2 putaran: limiter sedikit menurunkan loudness, putaran kedua mengoreksi
      const m = ukurLUFS(OUT), gain = (-14 - Number(m.input_i)).toFixed(2), TMP = OUT.replace(/\.mp4$/, "_ln.mp4");
      spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", OUT, "-c:v", "copy", "-af", `volume=${gain}dB,alimiter=limit=0.75:level=false,aresample=44100`, "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", TMP]);
      const fsx = require("fs"); try { fsx.renameSync(TMP, OUT); } catch (e) { fsx.copyFileSync(TMP, OUT); } if (fsx.existsSync(TMP)) fsx.unlinkSync(TMP);   // jangan tinggalkan file _ln
    }
    const c = ukurLUFS(OUT); console.log(`Loudness: ${c.input_i} LUFS, true peak ${c.input_tp} dBTP`);
  } catch (e) { console.log("(normalisasi loudness gagal:", e.message, ")"); }
  { const fsx = require("fs"); try { fsx.renameSync(OUT, OUT_AKHIR); } catch (e) { fsx.copyFileSync(OUT, OUT_AKHIR); fsx.unlinkSync(OUT); } }
  console.log("Selesai:", OUT_AKHIR);
})();
