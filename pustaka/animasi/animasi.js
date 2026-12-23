/**
 * TIMELINE OTOMATIS TERKUNCI AUDIO VO (ELEVENLABS MP3)
 * Mengontrol Karakter 2D (karakter-rig.js), Kamera 3D (Kapal Bajak Laut 3D.html) & Auto SFX
 */

// ================= 0. KONFIGURASI FILE AUDIO VO =================
const VO_PATH = 'vo/vo_narator_part2.mp3'; // Ganti sesuai lokasi/nama file MP3 ElevenLabs kamu
const DURASI_DEFAULT = 95.8;

const voAudio = new Audio(VO_PATH);
voAudio.preload = 'auto';

// Mode fallback jika file MP3 belum ada atau sedang tes tanpa audio
let modeSimulasi = false;
let waktuSimulasiMulai = 0;
let waktuSimulasiPause = 0;
let sedangBerjalan = false;


// ================= 1. MESIN AUDIO & SFX OTOMATIS =================
const SFXEngine = (function () {
  let ctx = null;
  const cacheMP3 = {};

  const FILE_MP3 = {
    // Opsional: isi jika punya file SFX sendiri
    // pedang_beradu: 'sfx/pedang_clang.mp3',
    // peluit: 'sfx/peluit_wasit.mp3'
  };

  function initContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume();
    }
  }

  function bunyikanSynth(nama) {
    initContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (nama === 'pedang_beradu') {
      [820, 1480, 2240, 3150].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i % 2 === 0 ? 'triangle' : 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.85, now + 0.35);
        gain.gain.setValueAtTime(0.22 / (i + 1), now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.36);
      });
    } else if (nama === 'ayun_pedang') {
      const bufferSize = ctx.sampleRate * 0.18;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(300, now);
      filter.frequency.exponentialRampToValueAtTime(1400, now + 0.15);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
    } else if (nama === 'peluit') {
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2750, now);
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(42, now);
      lfoGain.gain.setValueAtTime(140, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.04);
      gain.gain.setValueAtTime(0.28, now + 0.45);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + 0.62);
      lfo.stop(now + 0.62);
    } else if (nama === 'koin') {
      [0, 0.1].forEach((delay, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(idx === 0 ? 2400 : 3200, now + delay);
        gain.gain.setValueAtTime(0.2, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + 0.36);
      });
    } else if (nama === 'kaget_jeng') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.28);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.32);
    } else if (nama === 'palu_sidang') {
      [0, 0.18].forEach((delay) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(190, now + delay);
        osc.frequency.exponentialRampToValueAtTime(55, now + delay + 0.09);
        gain.gain.setValueAtTime(0.35, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + 0.11);
      });
    } else if (nama === 'meriam') {
      const duration = 0.55;
      const noiseBuffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * duration), ctx.sampleRate);
      const noiseData = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseData.length; i++) noiseData[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      const noiseGain = ctx.createGain();
      noise.buffer = noiseBuffer;
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(90, now + duration);
      noiseGain.gain.setValueAtTime(0.35, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + duration);

      const thump = ctx.createOscillator();
      const thumpGain = ctx.createGain();
      thump.type = 'sawtooth';
      thump.frequency.setValueAtTime(85, now);
      thump.frequency.exponentialRampToValueAtTime(35, now + 0.4);
      thumpGain.gain.setValueAtTime(0.22, now);
      thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      thump.connect(thumpGain);
      thumpGain.connect(ctx.destination);
      thump.start(now);
      thump.stop(now + 0.46);
    } else if (nama === 'tegang') {
      [0, 0.32].forEach((delay, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(index === 0 ? 72 : 60, now + delay);
        gain.gain.setValueAtTime(0.001, now + delay);
        gain.gain.linearRampToValueAtTime(0.16, now + delay + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + 0.23);
      });
    } else if (nama === 'flash') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(900, now);
      osc.frequency.exponentialRampToValueAtTime(2400, now + 0.12);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.21);
    } else if (nama === 'hit_stop') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(120, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.16);
      gain.gain.setValueAtTime(0.34, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.21);
    } else if (nama === 'ending') {
      [523.25, 659.25, 783.99].forEach((frequency) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(frequency, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.1, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.76);
      });
    }
  }

  function mainkan(nama) {
    if (!nama) return;
    if (FILE_MP3[nama]) {
      if (!cacheMP3[nama]) cacheMP3[nama] = new Audio(FILE_MP3[nama]);
      const audio = cacheMP3[nama].cloneNode();
      audio.volume = 0.85;
      audio.play().catch(() => bunyikanSynth(nama));
    } else {
      bunyikanSynth(nama);
    }
  }

  return { mainkan, initContext };
})();


// ================= 2. PANEL KONTROL AUDIO VO DI LAYAR =================
let btnPlayVO = null;
let sliderVO = null;
let labelWaktuVO = null;

function buatPanelKontrolVO() {
  const panel = document.createElement('div');
  panel.id = 'vo-controller';
  panel.style.cssText = 'position:fixed; top:12px; left:50%; transform:translateX(-50%); display:flex; align-items:center; gap:10px; background:rgba(10,16,24,0.85); backdrop-filter:blur(8px); border:1px solid rgba(224,164,58,0.5); padding:8px 14px; border-radius:10px; z-index:999; font-family:system-ui,sans-serif; color:#f2e8d0; font-size:13px;';

  btnPlayVO = document.createElement('button');
  btnPlayVO.textContent = '▶ Putar VO & Animasi';
  btnPlayVO.style.cssText = 'background:#e0a43a; color:#1a1206; font-weight:700; border:none; padding:6px 12px; border-radius:6px; cursor:pointer;';
  btnPlayVO.onclick = togglePutarVO;

  sliderVO = document.createElement('input');
  sliderVO.type = 'range';
  sliderVO.min = '0';
  sliderVO.max = String(DURASI_DEFAULT);
  sliderVO.step = '0.05';
  sliderVO.value = '0';
  sliderVO.style.cssText = 'width:210px; cursor:pointer; accent-color:#e0a43a;';
  sliderVO.oninput = (e) => lompatKeDetik(parseFloat(e.target.value));

  labelWaktuVO = document.createElement('span');
  labelWaktuVO.textContent = '00:00.0 / 01:15.0';
  labelWaktuVO.style.cssText = 'font-family:monospace; font-size:12px; min-width:115px;';

  panel.appendChild(btnPlayVO);
  panel.appendChild(sliderVO);
  panel.appendChild(labelWaktuVO);
  document.body.appendChild(panel);

  // Ikut sembunyi saat pengguna menekan tombol 'H' untuk mulai rekam layar
  window.addEventListener('keydown', (e) => {
    if (e.key === 'h' || e.key === 'H') {
      panel.style.display = panel.style.display === 'none' ? 'flex' : 'none';
    }
    // Pintasan Spasi untuk Play/Pause
    if (e.code === 'Space' && document.activeElement.tagName !== 'BUTTON') {
      e.preventDefault();
      togglePutarVO();
    }
  });
}

// Perbarui durasi maksimal slider otomatis saat file MP3 selesai dimuat
voAudio.addEventListener('loadedmetadata', () => {
  if (sliderVO && voAudio.duration && isFinite(voAudio.duration)) {
    sliderVO.max = String(voAudio.duration.toFixed(2));
  }
});

voAudio.addEventListener('ended', () => {
  sedangBerjalan = false;
  if (btnPlayVO) btnPlayVO.textContent = '↻ Ulangi VO';
});

function formatMenitDetik(detik) {
  const m = Math.floor(detik / 60);
  const s = (detik % 60).toFixed(1).padStart(4, '0');
  return `${String(m).padStart(2, '0')}:${s}`;
}

function ambilWaktuSekarang() {
  if (!modeSimulasi) {
    return voAudio.currentTime || 0;
  }
  if (!sedangBerjalan) {
    return waktuSimulasiPause;
  }
  return ((performance.now() - waktuSimulasiMulai) / 1000) % DURASI_DEFAULT;
}

window.togglePutarVO = function () {
  SFXEngine.initContext();
  if (!sedangBerjalan) {
    voAudio.play().then(() => {
      modeSimulasi = false;
      sedangBerjalan = true;
      if (btnPlayVO) btnPlayVO.textContent = '⏸ Jeda';
    }).catch(() => {
      // Fallback: jika file vo_narator_part2.mp3 belum ada, jalankan timer simulasi
      modeSimulasi = true;
      sedangBerjalan = true;
      waktuSimulasiMulai = performance.now() - (waktuSimulasiPause * 1000);
      if (btnPlayVO) btnPlayVO.textContent = '⏸ Jeda (Mode Simulasi)';
    });
  } else {
    if (!modeSimulasi) {
      voAudio.pause();
    } else {
      waktuSimulasiPause = ambilWaktuSekarang();
    }
    sedangBerjalan = false;
    if (btnPlayVO) btnPlayVO.textContent = '▶ Lanjut';
  }
};

window.lompatKeDetik = function (detik) {
  SFXEngine.initContext();
  const target = Math.max(0, detik);
  if (!modeSimulasi && voAudio.readyState >= 1) {
    voAudio.currentTime = target;
  } else {
    waktuSimulasiPause = target;
    waktuSimulasiMulai = performance.now() - (target * 1000);
  }
  indexBeatAktif = -1;
  idBenturanTerakhir = '';
  idAyunanTerakhir = '';
};

window.putarUlangTimeline = function () {
  window.lompatKeDetik(0);
  if (!sedangBerjalan) window.togglePutarVO();
};


// ================= 3. STATE KARAKTER & PANGGUNG 3D =================
function buatStateDefault() {
  return {
    aktif: false,
    outfit: 'juru_tulis',
    expression: 'fokus',
    pose: 'idle',
    poseDari: 'idle',
    tPose: 0,
    tEkspresi: 0,
    motion: 'napas',
    sit: 'kantor',
    atribut: [],
    efek: [],
    pegang: '',
    pegangKiri: '',
    dir: 1
  };
}

let state1 = buatStateDefault();
let state2 = buatStateDefault();

const charStage = document.getElementById('char-stage');
const mainChar = document.getElementById('main-char');
const secondChar = document.getElementById('second-char');
const captionWord = document.getElementById('caption-word');
const canvas3D = document.getElementById('c');

let daftarKataVO = [];
function ambilDataKataVO(path) {
  return fetch(path).then((response) => {
    if (!response.ok) throw new Error(`HTTP ${response.status} saat memuat ${path}`);
    return response.json();
  });
}

function normalisasiKataVO(data) {
  if (!Array.isArray(data)) throw new TypeError('Data subtitle harus berupa array.');

  const kataValid = data.map((item) => {
    if (!item || typeof item !== 'object') return null;
    const start = typeof item.start === 'number' ? item.start : item.s;
    const end = typeof item.end === 'number' ? item.end : item.e;
    const word = typeof item.word === 'string' ? item.word : item.w;
    if (!Number.isFinite(start) || !Number.isFinite(end) || end < start || typeof word !== 'string' || !word.trim()) {
      return null;
    }
    return { start, end, word };
  }).filter(Boolean).sort((a, b) => a.start - b.start);

  if (!kataValid.length) throw new Error('Tidak ada timing kata valid dalam file subtitle.');
  if (kataValid.length !== data.length) {
    console.warn(`Mengabaikan ${data.length - kataValid.length} entri timing kata yang tidak valid.`);
  }
  return kataValid;
}

ambilDataKataVO('vo/kata.json')
  .then(normalisasiKataVO)
  .catch((error) => {
    console.warn('vo/kata.json tidak dapat digunakan; mencoba vo/.json.', error);
    return ambilDataKataVO('vo/.json').then(normalisasiKataVO);
  })
  .then((kataValid) => {
    daftarKataVO = kataValid;
    console.log('Data subtitle kata-per-kata berhasil dimuat:', daftarKataVO.length, 'kata');
  })
  .catch((error) => {
    console.warn('Gagal memuat timing kata; kembali ke caption per-beat.', error);
  });

function updateSubtitleKataPerKata(tVO) {
  if (!daftarKataVO.length || !captionWord) return false;

  const aktif = daftarKataVO.find((item) => tVO >= item.start && tVO <= item.end);
  if (!aktif) return false;

  captionWord.textContent = aktif.word;
  return true;
}

function aturPanggung3D(opsi = {}) {
  if (typeof setMode === 'function' && typeof opsi.cam === 'number') setMode(opsi.cam);
  if (typeof tod !== 'undefined' && typeof opsi.tod === 'number') {
    tod = opsi.tod;
    if (typeof tb !== 'undefined' && Array.isArray(tb)) {
      tb.forEach((btn, idx) => btn.classList.toggle('on', idx === opsi.tod));
    }
  }
  if (typeof ST !== 'undefined') {
    if (opsi.kontrak !== undefined) ST.cT = opsi.kontrak;
    if (opsi.peti !== undefined) ST.oT = opsi.peti;
    if (opsi.bendera !== undefined) ST.fT = opsi.bendera;
    if (opsi.voting !== undefined) ST.vT = opsi.voting;
    if (opsi.koin !== undefined) ST.kT = opsi.koin;
    if (opsi.dagangPanik !== undefined) ST.mT = opsi.dagangPanik;
    if (opsi.dagangMenyerah !== undefined) ST.aT = opsi.dagangMenyerah;
    if (opsi.lilin !== undefined) ST.fl = opsi.lilin;
  }
}


// ================= 4. JADWAL TIMELINE (00:00 - 01:36) =================
const TIMELINE = [
  // BEAT 1: HOOK (00:00 - 00:10)
  {
    mulai: 0.0, selesai: 3.67,
    caption: "Ekspektasi: Berenang di Tumpukan Emas!",
    sfxMulai: 'koin',
    panggung3D: { cam: 15, tod: 0, kontrak: 0, koin: 0 },
    karakter: {
      outfit: 'juru_tulis', expression: 'girang', pose: 'angkat_tangan',
      motion: 'duduk_samping', sit: 'kantor', pegang: 'kantong_koin', pegangKiri: 'kantong_koin', dir: 1
    },
    karakter2: null
  },
  {
    mulai: 3.67, selesai: 9.73,
    caption: "Realita: Dikepung Antrean Klaim Asuransi!",
    panggung3D: { cam: 15, tod: 0 },
    benturan: {
      waktuHit: 0.15, durasiTahan: 0.08, kuatGuncang: 14,
      sfxHit: 'kaget_jeng'
    },
    karakter: {
      outfit: 'juru_tulis', expression: 'syok', pose: 'catat_buku',
      motion: 'kaget', efek: ['keringat', 'garis_kaget'], pegang: 'pena_bulu', pegangKiri: 'buku_besar', dir: 1
    },
    karakter2: {
      outfit: 'raksasa', expression: 'merem', pose: 'tangan_pinggang',
      motion: 'napas', atribut: ['perban_kepala', 'penutup_mata'], efek: ['seru'], dir: -1
    }
  },

  // BEAT 2: TARIF GANTI RUGI (00:10 - 00:21)
  {
    mulai: 9.73, selesai: 18.66,
    caption: "Kehilangan 1 Mata = 100 Keping Perak!",
    sfxMulai: 'koin',
    panggung3D: { cam: 9, tod: 0 },
    karakter: {
      outfit: 'juru_tulis', expression: 'fokus', pose: 'serahkan',
      motion: 'napas', pegang: 'kantong_koin', pegangKiri: 'buku_besar', dir: 1
    },
    karakter2: {
      outfit: 'raksasa', expression: 'pede', pose: 'tunjuk_jelaskan',
      motion: 'napas', atribut: ['penutup_mata', 'perban_kepala'], dir: -1
    }
  },
  {
    mulai: 18.66, selesai: 20.96,
    caption: "Kaki Putus = 600 Keping Perak!",
    sfxMulai: 'koin',
    panggung3D: { cam: 9, tod: 0 },
    karakter: {
      outfit: 'juru_tulis', expression: 'syok', pose: 'serahkan',
      motion: 'napas', efek: ['keringat'], pegang: 'kantong_koin', pegangKiri: 'buku_besar', dir: 1
    },
    karakter2: {
      outfit: 'kru_bajak_laut', expression: 'girang', pose: 'pegang_benda',
      motion: 'lompat', atribut: ['perban_kepala'], pegang: 'kaki_kayu', pegangKiri: 'kantong_koin', dir: -1
    }
  },

  // BEAT 3: AUDIT & KRISIS RUM (00:21 - 00:32)
  {
    mulai: 20.96, selesai: 24.63,
    caption: "Audit Kas Kapal: Anggaran Menipis...",
    panggung3D: { cam: 8, tod: 0, kontrak: 1 },
    karakter: {
      outfit: 'juru_tulis', expression: 'fokus', pose: 'catat_buku',
      motion: 'napas', efek: ['keringat'], pegang: 'pena_bulu', pegangKiri: 'buku_besar', dir: 1
    },
    karakter2: {
      outfit: 'kapten_bajak_laut', expression: 'santai', pose: 'minum',
      motion: 'jalan', pegang: 'botol_rum', dir: -1
    }
  },
  {
    mulai: 24.63, selesai: 31.76,
    caption: "Jatah Rum Dipotong 50% Buat Beli Mesiu?!",
    sfxMulai: 'kaget_jeng',
    panggung3D: { cam: 8, tod: 0, kontrak: 1 },
    karakter: {
      outfit: 'juru_tulis', expression: 'fokus', pose: 'tunjuk_jelaskan',
      motion: 'bicara', pegang: 'pena_bulu', pegangKiri: 'buku_besar', dir: 1
    },
    karakter2: {
      outfit: 'kapten_bajak_laut', expression: 'kaget', pose: 'pegang_benda',
      motion: 'kaget', efek: ['garis_kaget', 'seru'], pegang: 'botol_rum', dir: -1
    }
  },

  // BEAT 4: KAPTEN NGAMUK VS ATURAN (00:32 - 00:41)
  {
    mulai: 31.76, selesai: 35.55,
    caption: "Kapten Ngamuk Mau Pecat Juru Tulis!",
    panggung3D: { cam: 8, tod: 0, kontrak: 1 },
    benturan: {
      siklus: 1.5,
      waktuAyun: 0.25,
      sfxAyun: 'ayun_pedang',
      waktuHit: 0.55,
      sfxHit: 'pedang_beradu',
      durasiTahan: 0.12,
      kuatGuncang: 26,
      efekKorban: ['hantam', 'serpihan', 'debu_hantam']
    },
    karakter: {
      outfit: 'juru_tulis', expression: 'takut', pose: 'tangkis_pedang',
      motion: 'kena', efek: ['keringat'], pegang: 'gulungan_sumpah', pegangKiri: 'buku_besar', dir: 1
    },
    karakter2: {
      outfit: 'kapten_bajak_laut', expression: 'marah', pose: 'ayun',
      motion: 'seruduk', efek: ['jejak_tebasan'], pegang: 'gladius', pegangKiri: 'botol_rum', dir: -1
    }
  },
  {
    mulai: 35.55, selesai: 41.49,
    caption: "Kalah Telak Sama Pasal Demokrasi Kapal!",
    sfxMulai: 'peluit',
    panggung3D: { cam: 8, tod: 0, kontrak: 1 },
    karakter: {
      outfit: 'juru_tulis', expression: 'pede', pose: 'pegang_benda',
      motion: 'napas', pegang: 'gulungan_sumpah', pegangKiri: 'buku_besar', dir: 1
    },
    karakter2: {
      outfit: 'kapten_bajak_laut', expression: 'datar', pose: 'idle',
      motion: 'napas', efek: ['tanya'], dir: -1
    }
  },

  // BEAT 5: RAPAT VOTING DARURAT (00:41 - 00:52)
  {
    mulai: 41.49, selesai: 47.02,
    caption: "Rapat Darurat: Tanpa Mesiu Nggak Bisa Merampok!",
    sfxMulai: 'palu_sidang',
    panggung3D: { cam: 14, tod: 0, voting: 1 },
    karakter: {
      outfit: 'juru_tulis', expression: 'teriak', pose: 'tunjuk_jelaskan',
      motion: 'bicara', efek: ['seru'], pegangKiri: 'buku_besar', dir: 1
    },
    karakter2: {
      outfit: 'kru_bajak_laut', expression: 'curiga', pose: 'garuk_kepala',
      motion: 'napas', dir: -1
    }
  },
  {
    mulai: 47.02, selesai: 52.45,
    caption: "Semua Kru Kompak Setuju! Kapten Cemberut...",
    sfxMulai: 'palu_sidang',
    panggung3D: { cam: 14, tod: 0, voting: 1 },
    karakter: {
      outfit: 'kru_bajak_laut', expression: 'girang', pose: 'angkat_tangan',
      motion: 'lompat', dir: 1
    },
    karakter2: {
      outfit: 'kapten_bajak_laut', expression: 'merem', pose: 'tangan_pinggang',
      motion: 'napas', efek: ['keringat'], dir: -1
    }
  },

  // BEAT 6: BAWAH DEK & ULAT BISKUIT (00:52 - 01:05)
  {
    mulai: 52.45, selesai: 57.43,
    caption: "Cek Gudang Makanan di Bawah Dek...",
    panggung3D: { cam: 16, tod: 2, lilin: 4.5 },
    karakter: {
      outfit: 'juru_tulis', expression: 'curiga', pose: 'catat_buku',
      motion: 'jalan', efek: ['tanya'], pegang: 'pena_bulu', pegangKiri: 'buku_besar', dir: 1
    },
    karakter2: null
  },
  {
    mulai: 57.43, selesai: 65.28,
    caption: "Penuh Ulat! Matiin Lilin, Pura-Pura Nggak Lihat!",
    sfxMulai: 'kaget_jeng',
    panggung3D: { cam: 16, tod: 2, lilin: 0 },
    karakter: {
      outfit: 'juru_tulis', expression: 'merem', pose: 'tutup_mulut',
      motion: 'gemetar', efek: ['keringat'], pegangKiri: 'buku_besar', dir: 1
    },
    karakter2: null
  },

  // BEAT 7: SIDAK KAPAL DAGANG (01:05 - 01:16)
  {
    mulai: 65.28, selesai: 76.14,
    caption: "Sita Dokumen Kargo Biar Rampasan Cepat Dijual!",
    panggung3D: { cam: 12, tod: 0, bendera: 1, dagangMenyerah: 1 },
    karakter: {
      outfit: 'juru_tulis', expression: 'pede', pose: 'catat_buku',
      motion: 'siaga', pegang: 'pena_bulu', pegangKiri: 'buku_besar', dir: 1
    },
    karakter2: {
      outfit: 'sipir', expression: 'takut', pose: 'serahkan',
      motion: 'gemetar', efek: ['keringat'], pegang: 'gulungan_peta', pegangKiri: 'kartu_absen', dir: -1
    }
  },

  // BEAT 8: GAJI BESAR VS TIANG GANTUNG (01:16 - 01:28)
  {
    mulai: 76.14, selesai: 81.09,
    caption: "Gaji Berkali-kali Lipat & Asuransi Terjamin...",
    sfxMulai: 'koin',
    panggung3D: { cam: 14, tod: 1, koin: 1, voting: 0 },
    karakter: {
      outfit: 'juru_tulis', expression: 'girang', pose: 'angkat_tangan',
      motion: 'lompat', pegang: 'kantong_koin', pegangKiri: 'kantong_koin', dir: 1
    },
    karakter2: null
  },
  {
    mulai: 81.09, selesai: 88.04,
    caption: "Tapi Ketahuan Angkatan Laut = Langsung Digantung!",
    sfxMulai: 'kaget_jeng',
    panggung3D: { cam: 15, tod: 1 },
    karakter: {
      outfit: 'juru_tulis', expression: 'takut', pose: 'tutup_mulut',
      motion: 'gemetar', efek: ['keringat', 'garis_kaget'], dir: -1
    },
    karakter2: null
  },

  // BEAT 9: ENDING & CTA PILIHAN (01:28 - 01:36)
  {
    mulai: 88.04, selesai: 95.8,
    caption: "Pilih: Budak Korporat Darat atau Akuntan Bajak Laut?",
    panggung3D: { cam: 15, tod: 1 },
    karakter: {
      outfit: 'juru_tulis', expression: 'bingung', pose: 'garuk_kepala',
      motion: 'napas', efek: ['tanya'], pegang: 'buku_besar', pegangKiri: 'kantong_koin', dir: 1
    },
    karakter2: null
  }
];

// Episode 3 disimpan terpisah sampai VO khusus episodenya tersedia.
const TIMELINE_EPISODE_3 = [
  { mulai: 0.0, selesai: 8.0, caption: "Tertangkap basah armada Angkatan Laut, diseret ke pengadilan militer!", panggung3D: { cam: 17 }, sfxMulai: "meriam" },
  { mulai: 8.0, selesai: 16.0, caption: "Kru pasrah menanti tali ganti nyawa, tapi juru tulis punya rencana.", panggung3D: { cam: 18 }, sfxMulai: "tegang" },
  { mulai: 16.0, selesai: 28.0, caption: "Buka buku akuntansi: Membuktikan aliran dana suap ke Angkatan Laut!", panggung3D: { cam: 19, peti: 1 }, sfxMulai: "flash" },
  { mulai: 28.0, selesai: 40.0, caption: "Hakim panik berkeringat dingin, sidang mendadak diskors!", panggung3D: { cam: 18, peti: 0 }, sfxMulai: "hit_stop" },
  { mulai: 40.0, selesai: 55.0, caption: "Bebas bersyarat! Asal rutin setor pajak bulanan ke markas besar.", panggung3D: { cam: 8 }, sfxMulai: "koin" },
  { mulai: 55.0, selesai: 75.0, caption: "Bajak laut sejati bukan soal pedang, tapi siapa yang pegang pembukuan!", panggung3D: { cam: 1 }, sfxMulai: "ending" }
];


// ================= 5. LOOP SINKRONISASI REAL-TIME =================
let indexBeatAktif = -1;
let idBenturanTerakhir = '';
let idAyunanTerakhir = '';

// ================= 6. EFEK VISUAL TAMBAHAN =================
function buatEfekPartikelDebu() {
  if (document.getElementById('dust-canvas')) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'dust-canvas';
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:10;';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is unavailable for dust particles.');

  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;
  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const partikel = [];
  for (let i = 0; i < 45; i++) {
    partikel.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 2.2 + 0.6,
      kecepatanX: (Math.random() - 0.5) * 0.4,
      kecepatanY: -Math.random() * 0.7 - 0.2,
      alpha: Math.random() * 0.6 + 0.2
    });
  }

  function renderPartikel() {
    ctx.clearRect(0, 0, width, height);
    partikel.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(242, 232, 208, ${p.alpha})`;
      ctx.fill();

      p.x += p.kecepatanX + Math.sin(p.y * 0.01) * 0.2;
      p.y += p.kecepatanY;
      if (p.y < -10) {
        p.y = height + 10;
        p.x = Math.random() * width;
      }
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;
    });
    requestAnimationFrame(renderPartikel);
  }

  renderPartikel();
}

function buatEfekVignette() {
  if (document.getElementById('cinematic-vignette')) return;

  const vignette = document.createElement('div');
  vignette.id = 'cinematic-vignette';
  vignette.style.cssText = [
    'position:fixed',
    'inset:0',
    'pointer-events:none',
    'z-index:8',
    'background:radial-gradient(circle, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 80%, rgba(0,0,0,0.75) 100%)'
  ].join(';');
  document.body.appendChild(vignette);
}

function buatEfekFlashBeat() {
  if (document.getElementById('beat-flash-overlay')) return;

  const flash = document.createElement('div');
  flash.id = 'beat-flash-overlay';
  flash.style.cssText = 'position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:12;transition:opacity 0.35s ease-out;';
  document.body.appendChild(flash);
}

let flashBeatTimer = null;
function picuFlashBeat() {
  const flash = document.getElementById('beat-flash-overlay');
  if (!flash) return;

  if (flashBeatTimer !== null) clearTimeout(flashBeatTimer);
  flash.style.transition = 'none';
  flash.style.opacity = '0.65';
  flashBeatTimer = setTimeout(() => {
    flash.style.transition = 'opacity 0.35s ease-out';
    flash.style.opacity = '0';
    flashBeatTimer = null;
  }, 25);
}

buatEfekPartikelDebu();
buatEfekVignette();
buatEfekFlashBeat();

function salinKeState(targetState, dataBaru, t) {
  if (!dataBaru) {
    targetState.aktif = false;
    return;
  }
  targetState.aktif = true;
  if (targetState.pose !== dataBaru.pose) {
    targetState.poseDari = targetState.pose;
    targetState.tPose = t;
  }
  if (targetState.expression !== dataBaru.expression) {
    targetState.tEkspresi = t;
  }
  targetState.outfit = dataBaru.outfit || 'juru_tulis';
  targetState.expression = dataBaru.expression || 'fokus';
  targetState.pose = dataBaru.pose || 'idle';
  targetState.motion = dataBaru.motion || 'napas';
  targetState.sit = dataBaru.sit || 'kantor';
  targetState.atribut = dataBaru.atribut || [];
  targetState.efek = dataBaru.efek || [];
  targetState.pegang = dataBaru.pegang || '';
  targetState.pegangKiri = dataBaru.pegangKiri || '';
  targetState.dir = dataBaru.dir !== undefined ? dataBaru.dir : 1;
}

function terapkanCue(cue, t) {
  salinKeState(state1, cue.karakter, t);
  salinKeState(state2, cue.karakter2, t);

  picuFlashBeat();

  if (secondChar) {
    secondChar.style.display = state2.aktif ? 'block' : 'none';
  }
  if (captionWord) {
    captionWord.textContent = cue.caption;
  }
  if (cue.panggung3D) {
    aturPanggung3D(cue.panggung3D);
  }
  if (cue.sfxMulai && sedangBerjalan) {
    SFXEngine.mainkan(cue.sfxMulai);
  }
}

function hitungEfekBenturan(cue, tSejakBeat, tSumber) {
  const hasil = {
    tAnimasi: tSumber,
    tAksiKorban: tSejakBeat,
    efekTambahanKorban: [],
    seed: indexBeatAktif + 1
  };

  const b = cue.benturan;
  if (!b) {
    if (charStage) charStage.style.transform = 'translateX(-50%)';
    if (canvas3D) canvas3D.style.transform = 'none';
    return hasil;
  }

  const d = b.siklus ? (tSejakBeat % b.siklus) : tSejakBeat;
  const siklusKe = b.siklus ? Math.floor(tSejakBeat / b.siklus) : 0;
  const HIT = b.waktuHit || 0.55;
  const TAHAN = b.durasiTahan || 0.1;
  const KUAT = b.kuatGuncang || 22;

  if (sedangBerjalan && b.sfxAyun && d >= (b.waktuAyun || 0.25) && d < HIT) {
    const idAyun = `${indexBeatAktif}_ayun_${siklusKe}`;
    if (idAyunanTerakhir !== idAyun) {
      idAyunanTerakhir = idAyun;
      SFXEngine.mainkan(b.sfxAyun);
    }
  }

  const dEfektif = d < HIT ? d : (d < HIT + TAHAN ? HIT : d - TAHAN);
  const selisihBeku = d - dEfektif;
  hasil.tAnimasi = tSumber - selisihBeku;

  const sejakHit = d - HIT;
  if (sejakHit >= 0) {
    const idHit = `${indexBeatAktif}_hit_${siklusKe}`;
    if (sedangBerjalan && idBenturanTerakhir !== idHit) {
      idBenturanTerakhir = idHit;
      if (b.sfxHit) SFXEngine.mainkan(b.sfxHit);
    }

    const redam = Math.exp(-sejakHit * 12);
    const dx = (redam * KUAT * Math.cos(sejakHit * 70)).toFixed(1);
    const dy = (redam * (KUAT * 0.3) * Math.sin(sejakHit * 55)).toFixed(1);
    const rot = (redam * 1.6 * Math.sin(sejakHit * 60)).toFixed(2);

    if (charStage) {
      charStage.style.transform = `translate(calc(-50% + ${dx}px), ${dy}px) rotate(${rot}deg)`;
    }
    if (canvas3D) {
      canvas3D.style.transform = `translate(${(dx * 0.4).toFixed(1)}px, ${(dy * 0.4).toFixed(1)}px)`;
    }

    hasil.tAksiKorban = sejakHit;
    if (b.efekKorban) hasil.efekTambahanKorban = b.efekKorban;
    hasil.seed = (indexBeatAktif + 1) * 10 + siklusKe;
  } else {
    if (charStage) charStage.style.transform = 'translateX(-50%)';
    if (canvas3D) canvas3D.style.transform = 'none';
    hasil.tAksiKorban = 0;
  }

  return hasil;
}

function renderSatuKarakter(elemen, st, tAnim, tAksi, efekEkstra, seed) {
  if (!elemen || !st.aktif || typeof EjooverseCharacter === 'undefined') return;
  const gabunganEfek = [...st.efek, ...(efekEkstra || [])];

  elemen.innerHTML = EjooverseCharacter.renderCharacterSVG({
    outfit: st.outfit,
    expression: st.expression,
    pose: st.pose,
    poseDari: st.poseDari,
    tPose: Math.max(0, tAnim - st.tPose),
    tEkspresi: Math.max(0, tAnim - st.tEkspresi),
    motion: st.motion,
    sit: st.sit,
    atribut: st.atribut,
    efek: gabunganEfek,
    pegang: st.pegang,
    pegangKiri: st.pegangKiri,
    dir: st.dir,
    time: tAnim,
    tAksi: tAksi,
    seedEfek: seed
  });
}

// Inisialisasi Panel Kontrol & Cue Pertama (00:00)
buatPanelKontrolVO();
terapkanCue(TIMELINE[0], 0);

function tick(now) {
  // Waktu utama dikunci ke currentTime dari MP3 ElevenLabs
  const tVO = ambilWaktuSekarang();
  // Saat dipause, karakter tetap bernapas halus memakai waktu kontinu `now`
  const tRender = sedangBerjalan ? tVO : (now / 1000);

  // Update tampilan slider & angka waktu
  if (sliderVO && document.activeElement !== sliderVO) {
    sliderVO.value = String(tVO);
  }
  if (labelWaktuVO) {
    const total = (voAudio.duration && isFinite(voAudio.duration)) ? voAudio.duration : DURASI_DEFAULT;
    labelWaktuVO.textContent = `${formatMenitDetik(tVO)} / ${formatMenitDetik(total)}`;
  }

  // Cek perpindahan Beat berdasarkan detik Audio VO
  const idx = TIMELINE.findIndex(item => tVO >= item.mulai && tVO < item.selesai);
  if (idx !== -1 && idx !== indexBeatAktif) {
    indexBeatAktif = idx;
    terapkanCue(TIMELINE[idx], tRender);
  }

  const cueAktif = TIMELINE[indexBeatAktif] || TIMELINE[0];
  const subtitleKataAktif = daftarKataVO.length > 0 && updateSubtitleKataPerKata(tVO);
  if (!subtitleKataAktif && captionWord) {
    captionWord.textContent = cueAktif.caption;
  }
  const tSejakBeat = Math.max(0, tVO - cueAktif.mulai);
  const infoBenturan = hitungEfekBenturan(cueAktif, tSejakBeat, tRender);

  renderSatuKarakter(
    mainChar,
    state1,
    infoBenturan.tAnimasi,
    cueAktif.benturan ? infoBenturan.tAksiKorban : tSejakBeat,
    infoBenturan.efekTambahanKorban,
    infoBenturan.seed
  );

  if (state2.aktif) {
    renderSatuKarakter(
      secondChar,
      state2,
      infoBenturan.tAnimasi,
      tSejakBeat,
      [],
      infoBenturan.seed + 50
    );
  }

  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);