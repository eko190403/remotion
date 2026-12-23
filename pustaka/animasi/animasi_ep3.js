// ==========================================
// TIMELINE ANIMASI EPISODE 3: ARMADA & SIDANG
// ==========================================
(() => {
  const TIMELINE_EPISODE_3 = [
    {
      mulai: 0.0,
      selesai: 4.5,
      caption: "Tertangkap basah armada Angkatan Laut!",
      panggung3D: { cam: 18, target: "armada" }, // Kamera 18 (index 17): Armada Diserbu
      sfx: "meriam",
      jenisAdegan: "armada_diserbu"
    },
    {
      mulai: 4.5,
      selesai: 8.5,
      caption: "Kapal diseret ke pengadilan militer pelabuhan.",
      panggung3D: { cam: 21, durasi: 2.2 }, // Kamera 22 (index 21): Kapal Diseret ke Pelabuhan
      sfx: "tegang",
      jenisAdegan: "kapal_diseret"
    },
    {
      mulai: 8.5,
      selesai: 16.0,
      caption: "Semua kru pasrah menanti tali ganti nyawa, tapi juru tulis punya rencana.",
      panggung3D: { cam: 17, target: "sidang" }, // Kamera 17 (index 18): Wide shot ruang sidang
      sfx: "tegang"
    },
    {
      mulai: 16.0,
      selesai: 28.0,
      caption: "Buka buku akuntansi 500 halaman: Membuktikan aliran dana suap ke Angkatan Laut!",
      panggung3D: { cam: 19, target: "buku" },   // Kamera 19: Close-up Buku Akuntansi
      sfx: "flash",
      aksiDramatis: true
    },
    {
      mulai: 28.0,
      selesai: 32.0,
      caption: "Hakim panik berkeringat dingin, sidang mendadak diskors!",
      panggung3D: { cam: 17, target: "sidang" }, // Kembali ke Wide shot ruang sidang
      sfx: "hit_stop"
    },
    {
      mulai: 32.0,
      selesai: 38.0,
      caption: "Berkas bukti langsung diamankan ke balik jeruji besi!",
      panggung3D: { cam: 20, target: "jeruji" }, // Kamera 21 (index 20): Ruang jeruji besi barang bukti
      sfx: "tegang"
    },
    {
      mulai: 38.0,
      selesai: 49.0,
      caption: "Bebas bersyarat! Asal rutin setor pajak bulanan ke markas besar.",
      panggung3D: { cam: 8 },  // Kamera 8: Meja kontrak & diskusi negosiasi
      sfx: "koin"
    },
    {
      mulai: 49.0,
      selesai: 62.0,
      caption: "Pilih jadi birokrat lautan atau pensiun dini.",
      panggung3D: { cam: 1 },  // Kamera 1: Sinematik penutup
      sfx: "ending"
    }
  ];

  let indexBeatAktif = -1;
  let sudahTriggerAksi = false;
  let sudahTriggerStempel = false;
  let sfxContext = null;
  let shakeFrame = 0;
  let flashTimer = 0;
  let freezeUntil = 0;
  let nextCannonShotAt = null;

  // SFX yang selalu dibuat sendiri (sintetis) tanpa SFXEngine
  const SFX_LOKAL = ["slam_book", "keramian_kaget", "keramian_sorak", "palu", "kertas", "pena", "langkah", "derit", "derit_tutup", "koin_klik", "koin_jatuh", "camar", "tetes", "derit_pelan"];

  // Turunkan volume narasi sebentar saat keramian berbunyi, lalu naik lagi pelan-pelan
  let redamTimer = 0, redamNaik = 0, volumeAsli = null;
  function redamNarasi(detik, level) {
    const audio = document.getElementById("vo-narator");
    if (!audio) return;
    clearTimeout(redamTimer);
    clearInterval(redamNaik);
    if (volumeAsli === null) volumeAsli = audio.volume;
    audio.volume = volumeAsli * level;
    redamTimer = setTimeout(() => {
      redamNaik = setInterval(() => {
        audio.volume = Math.min(volumeAsli, audio.volume + volumeAsli * 0.07);
        if (audio.volume >= volumeAsli) {
          audio.volume = volumeAsli;
          volumeAsli = null;
          clearInterval(redamNaik);
        }
      }, 50);
    }, detik * 1000);
  }

  // Suasana latar: ombak + camar (laut), dengung ruang + derit kayu (sidang), tetesan air (jeruji)
  const ambience = { mode: "none", src: null, gain: null, timer: 0 };
  function hentikanAmbience() {
    clearTimeout(ambience.timer);
    const { src, gain } = ambience;
    if (src && gain && sfxContext) {
      const t0 = sfxContext.currentTime;
      gain.gain.cancelScheduledValues(t0);
      gain.gain.setValueAtTime(gain.gain.value, t0);
      gain.gain.linearRampToValueAtTime(0.0001, t0 + 0.6);
      setTimeout(() => { try { src.stop(); } catch (e) {} }, 700);
    }
    ambience.src = null;
    ambience.gain = null;
  }
  function setAmbience(mode) {
    if (mode === ambience.mode) return;
    hentikanAmbience();
    ambience.mode = mode;
    if (mode === "none") return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!sfxContext) sfxContext = new AudioContextClass();
    if (sfxContext.state === "suspended") sfxContext.resume().catch(() => {});
    const ctx = sfxContext;

    const jumlah = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, jumlah, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let terakhir = 0;
    for (let i = 0; i < jumlah; i++) {
      terakhir = (terakhir + (Math.random() * 2 - 1) * 0.12) * 0.985; // derau cokelat (rumbling)
      data[i] = terakhir * 3;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const cfg = {
      laut:   { type: "lowpass",  freq: 700, q: 0.7, vol: 0.16 },
      sidang: { type: "bandpass", freq: 220, q: 0.6, vol: 0.09 },
      jeruji: { type: "bandpass", freq: 160, q: 0.5, vol: 0.11 }
    }[mode];
    if (!cfg) return;
    filter.type = cfg.type;
    filter.frequency.value = cfg.freq;
    filter.Q.value = cfg.q;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(cfg.vol, ctx.currentTime + 1.2);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    // Ombak: volume naik-turun pelan
    if (mode === "laut") {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.13;
      lfoGain.gain.value = cfg.vol * 0.55;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      lfo.start();
      src.addEventListener("ended", () => { try { lfo.stop(); } catch (e) {} });
    }
    src.start();
    ambience.src = src;
    ambience.gain = gain;

    // Suara kecil acak yang menyertai tiap suasana
    const acak = {
      laut:   { suara: "camar", min: 3500, max: 8000 },
      sidang: { suara: "derit", min: 5000, max: 10000 },
      jeruji: { suara: "tetes", min: 900, max: 2200 }
    }[mode];
    const jadwal = () => {
      ambience.timer = setTimeout(() => {
        if (ambience.mode !== mode) return;
        mainkanSFX(acak.suara === "derit" ? "derit_pelan" : acak.suara);
        jadwal();
      }, acak.min + Math.random() * (acak.max - acak.min));
    };
    jadwal();
  }

  function mainkanSFX(nama) {
    if (!SFX_LOKAL.includes(nama) && typeof SFXEngine !== "undefined") {
      SFXEngine.mainkan(nama);
      return;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!sfxContext) sfxContext = new AudioContextClass();
    if (sfxContext.state === "suspended") {
      sfxContext.resume().catch(() => {});
    }

    const now = sfxContext.currentTime;
    const playTone = (frequency, endFrequency, duration, delay = 0, type = "sine", volume = 0.16) => {
      const oscillator = sfxContext.createOscillator();
      const gain = sfxContext.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, now + delay);
      oscillator.frequency.exponentialRampToValueAtTime(endFrequency, now + delay + duration);
      gain.gain.setValueAtTime(volume, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + duration);
      oscillator.connect(gain);
      gain.connect(sfxContext.destination);
      oscillator.start(now + delay);
      oscillator.stop(now + delay + duration + 0.01);
    };

    // Jalur keluar keramian: dikuatkan + kompresor supaya terdengar jelas di atas narasi.
    let crowdOut = sfxContext.destination;
    if (nama === "keramian_kaget" || nama === "keramian_sorak") {
      const boost = sfxContext.createGain();
      boost.gain.value = 5;
      const comp = sfxContext.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.ratio.value = 6;
      boost.connect(comp);
      comp.connect(sfxContext.destination);
      crowdOut = boost;
    }
    // Keramian sintetis: derau disaring bandpass (formant vokal "aaah/ooh") + beberapa "suara orang" bervibrato.
    const playNoiseBand = (centerFreq, q, duration, delay, peakVol, attack = 0.15) => {
      const sampleCount = Math.floor(sfxContext.sampleRate * duration);
      const buffer = sfxContext.createBuffer(1, sampleCount, sfxContext.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) data[i] = Math.random() * 2 - 1;
      const source = sfxContext.createBufferSource();
      source.buffer = buffer;
      const filter = sfxContext.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(centerFreq, now + delay);
      filter.Q.value = q;
      const gain = sfxContext.createGain();
      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.exponentialRampToValueAtTime(peakVol, now + delay + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(crowdOut);
      source.start(now + delay);
      source.stop(now + delay + duration + 0.02);
    };
    const playVoice = (baseFreq, duration, delay, volume) => {
      const osc = sfxContext.createOscillator();
      const vibrato = sfxContext.createOscillator();
      const vibratoGain = sfxContext.createGain();
      const filter = sfxContext.createBiquadFilter();
      const gain = sfxContext.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(baseFreq, now + delay);
      osc.frequency.linearRampToValueAtTime(baseFreq * 0.82, now + delay + duration);
      vibrato.frequency.value = 5 + Math.random() * 2;
      vibratoGain.gain.value = baseFreq * 0.025;
      vibrato.connect(vibratoGain);
      vibratoGain.connect(osc.frequency);
      filter.type = "bandpass";
      filter.frequency.value = 700 + Math.random() * 500;
      filter.Q.value = 2.5;
      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.exponentialRampToValueAtTime(volume, now + delay + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(crowdOut);
      osc.start(now + delay);
      vibrato.start(now + delay);
      osc.stop(now + delay + duration + 0.02);
      vibrato.stop(now + delay + duration + 0.02);
    };

    const playCreak = (f0, f1, duration, delay, volume) => {
      const osc = sfxContext.createOscillator();
      const tremolo = sfxContext.createOscillator();
      const tremoloGain = sfxContext.createGain();
      const filter = sfxContext.createBiquadFilter();
      const gain = sfxContext.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(f0, now + delay);
      osc.frequency.linearRampToValueAtTime(f1, now + delay + duration);
      tremolo.frequency.value = 22;
      tremoloGain.gain.value = f0 * 0.05;
      tremolo.connect(tremoloGain);
      tremoloGain.connect(osc.frequency);
      filter.type = "lowpass";
      filter.frequency.value = 700;
      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.linearRampToValueAtTime(volume, now + delay + duration * 0.3);
      gain.gain.linearRampToValueAtTime(0.0001, now + delay + duration);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(sfxContext.destination);
      osc.start(now + delay);
      tremolo.start(now + delay);
      osc.stop(now + delay + duration + 0.02);
      tremolo.stop(now + delay + duration + 0.02);
    };
    const klikKoin = (delay) => {
      const f = 2800 + Math.random() * 1600;
      playTone(f, f * 0.7, 0.14, delay, "sine", 0.07);
      playTone(f * 1.5, f * 1.1, 0.09, delay, "sine", 0.035);
    };

    switch (nama) {
      case "palu":
        // Ketukan palu kayu: "tok!" tajam + gema kayu berongga
        playTone(320, 120, 0.06, 0, "square", 0.14);
        playTone(170, 70, 0.16, 0, "triangle", 0.4);
        playNoiseBand(2000, 1.2, 0.07, 0, 0.7, 0.002);
        break;
      case "kertas":
        // Halaman buku dibalik cepat (~3 detik)
        for (let i = 0; i < 13; i++) {
          playNoiseBand(2800 + Math.random() * 1500, 0.7, 0.17, i * 0.24 + Math.random() * 0.04, 0.5, 0.03);
        }
        break;
      case "pena":
        // Goresan pena bulu di kertas
        for (let i = 0; i < 16; i++) {
          playNoiseBand(5000 + Math.random() * 1800, 1.5, 0.06, i * 0.13 + Math.random() * 0.05, 0.45, 0.005);
        }
        break;
      case "langkah":
        // Langkah sepatu sipir di lantai batu: berjalan lalu berhenti lalu berjalan lagi
        [0, 0.35, 0.7, 1.05, 1.4, 1.75, 2.1, 2.9, 3.2, 3.5].forEach((d) => {
          playTone(120, 55, 0.13, d, "sine", 0.3);
          playNoiseBand(350, 0.8, 0.09, d, 0.5, 0.004);
        });
        break;
      case "derit":
        playCreak(140, 290, 0.85, 0, 0.12);
        break;
      case "derit_tutup":
        playCreak(290, 150, 0.4, 0, 0.12);
        break;
      case "derit_pelan":
        playCreak(110 + Math.random() * 60, 150 + Math.random() * 80, 0.5, 0, 0.035);
        break;
      case "koin_klik":
        klikKoin(0);
        break;
      case "koin_jatuh":
        for (let i = 0; i < 10; i++) klikKoin(Math.random() * 1.6);
        break;
      case "camar":
        playTone(1500, 2200, 0.14, 0, "triangle", 0.05);
        playTone(2200, 1300, 0.38, 0.15, "triangle", 0.05);
        break;
      case "tetes":
        playTone(1600, 700, 0.09, 0, "sine", 0.06);
        playTone(1500, 650, 0.12, 0.17, "sine", 0.03);
        break;
      case "keramian_sorak": {
        redamNarasi(4.2, 0.45);
        // Riuh cemooh + sorak 4,5 detik: gemuruh dasar, "huuu" rendah, seruan tinggi, dan tepuk tangan acak
        playNoiseBand(450, 0.7, 4.5, 0, 0.26, 0.5);
        playNoiseBand(1000, 1.0, 4.4, 0.1, 0.2, 0.6);
        playNoiseBand(2400, 1.4, 4.0, 0.2, 0.09, 0.8);
        for (let i = 0; i < 22; i++) {
          const delay = Math.random() * 3.6;
          const boo = Math.random() < 0.55;
          playVoice(boo ? 105 + Math.random() * 90 : 230 + Math.random() * 220,
            0.5 + Math.random() * 0.8, delay, 0.04 + Math.random() * 0.035);
        }
        for (let i = 0; i < 26; i++) {
          playNoiseBand(3200 + Math.random() * 2500, 0.8, 0.07, 0.4 + Math.random() * 3.8, 0.22, 0.004);
        }
        break;
      }
      case "keramian_kaget": {
        redamNarasi(3.2, 0.5);
        // Fase 1: tarikan napas serentak ("hah!") dari seluruh ruang sidang
        playNoiseBand(1800, 1.2, 0.35, 0, 0.16, 0.05);
        playNoiseBand(900, 1.0, 0.5, 0.05, 0.2, 0.08);
        // Fase 2: gumaman riuh yang membesar (suara orang berbisik/berseru ramai-ramai)
        playNoiseBand(500, 0.8, 3.2, 0.25, 0.22, 0.6);
        playNoiseBand(1100, 1.2, 3.0, 0.3, 0.16, 0.7);
        playNoiseBand(2200, 1.5, 2.4, 0.4, 0.07, 0.8);
        // Fase 3: beberapa "orang" berseru ("ooooh!", "apa?!") di waktu acak
        for (let i = 0; i < 9; i++) {
          const delay = 0.15 + Math.random() * 2.4;
          const baseFreq = 130 + Math.random() * 190;
          playVoice(baseFreq, 0.5 + Math.random() * 0.6, delay, 0.035 + Math.random() * 0.03);
        }
        break;
      }
      case "meriam":
        playTone(100, 38, 0.48, 0, "sawtooth", 0.28);
        break;
      case "tegang":
        playTone(72, 56, 0.2, 0, "sine", 0.18);
        playTone(62, 48, 0.2, 0.3, "sine", 0.18);
        break;
      case "flash":
        playTone(900, 2400, 0.16, 0, "sine", 0.16);
        break;
      case "hit_stop":
      case "slam_book":
        playTone(130, 48, 0.18, 0, "triangle", 0.32);
        break;
      case "koin":
        playTone(2400, 1800, 0.24, 0, "sine", 0.12);
        break;
      case "ending":
        [523.25, 659.25, 783.99].forEach((frequency) => {
          playTone(frequency, frequency * 0.98, 0.65, 0, "triangle", 0.08);
        });
        break;
      default:
        break;
    }
  }

  function tampilkanFlash() {
    let overlay = document.getElementById("beat-flash-overlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "beat-flash-overlay";
      overlay.style.cssText = "position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:12;";
      document.body.appendChild(overlay);
    }

    if (flashTimer) clearTimeout(flashTimer);
    overlay.style.transition = "none";
    overlay.style.opacity = "0.85";
    flashTimer = setTimeout(() => {
      overlay.style.transition = "opacity 0.35s ease-out";
      overlay.style.opacity = "0";
      flashTimer = 0;
    }, 50);
  }

  function triggerDramatisBuku(durasiShakeMs = 400, intensitas = 15, durasiHitStopMs = 80, mainkanEfekSuara = true) {
    const startTime = performance.now();
    freezeUntil = Math.max(freezeUntil, startTime + durasiHitStopMs);
    window.__episode3HitStopUntil = freezeUntil;
    window.dispatchEvent(new CustomEvent("episode3:hit-stop", {
      detail: { until: freezeUntil }
    }));

    tampilkanFlash();
    if (mainkanEfekSuara) mainkanSFX("slam_book");

    const canvasEl = document.querySelector("#c") || document.querySelector("canvas") || document.body;
    const priorTransform = canvasEl.style.transform;
    if (shakeFrame) cancelAnimationFrame(shakeFrame);

    function shakeLoop(currentTime) {
      const elapsed = currentTime - startTime;
      if (elapsed < durasiShakeMs) {
        const redam = 1 - elapsed / durasiShakeMs;
        const offsetX = (Math.random() - 0.5) * intensitas * redam;
        const offsetY = (Math.random() - 0.5) * intensitas * redam;
        canvasEl.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
        shakeFrame = requestAnimationFrame(shakeLoop);
      } else {
        canvasEl.style.transform = priorTransform;
        shakeFrame = 0;
      }
    }
    shakeFrame = requestAnimationFrame(shakeLoop);
  }

  // Mengatur Properti 3D Kapal (Kontrak, Peti, Bendera, Voting) sesuai adegan
  function sinkronisasiProperti3D(waktuAudioDetik) {
    const ST = window.__sceneState;
    if (!ST) return;

    if (waktuAudioDetik >= 38.0 && waktuAudioDetik < 49.0) {
      // Adegan Kontrak & Setor Pajak: Gulungan kontrak terbuka, Peti kuitansi terbuka, Koin naik
      ST.cT = 1;
      ST.oT = 1;
      ST.kT = 1;
    } else if (waktuAudioDetik >= 49.0) {
      // Adegan Penutup: Bendera berganti jadi Bendera Birokrat Merah
      ST.cT = 1;
      ST.oT = 1;
      ST.fT = 1;
    } else {
      ST.cT = 0;
      ST.oT = 0;
      ST.fT = 0;
      ST.kT = 0;
    }
  }

  // Render Karakter Sesuai Adegan (Armada, Sidang, Buku, Kontrak, Penutup)
  function renderKarakterEpisode3(waktuAudioDetik) {
    window.__episode3ArmadaActive = waktuAudioDetik >= 0.0 && waktuAudioDetik < 4.5;
    if (typeof EjooverseCharacter === "undefined") return;

    const wadahUtama = document.getElementById("main-char");
    const karakterKedua = document.getElementById("second-char");
    const runner1 = document.getElementById("crew-main-1");
    const runner2 = document.getElementById("crew-main-2");
    const runner3 = document.getElementById("crew-main-3");

    // =========================================================================
    // ADEGAN 1: ARMADA DISERBU (0.0s - 4.5s) -> Semua kapal penuh kru & berlarian panik
    // =========================================================================
    if (waktuAudioDetik >= 0.0 && waktuAudioDetik < 4.5) {
      const arah1 = Math.cos(waktuAudioDetik * 5.5) >= 0 ? 1 : -1;
      const arah2 = - Math.sin(waktuAudioDetik * 4.8) >= 0 ? 1 : -1;
      const arah3 = Math.cos(waktuAudioDetik * 6.2 + 1.5) >= 0 ? 1 : -1;

      // Juru Tulis panik memeluk buku besar sambil berlari kecil di dek
      if (wadahUtama) {
        wadahUtama.innerHTML = EjooverseCharacter.renderCharacterSVG({
          outfit: "juru_tulis",
          expression: "takut",
          pose: "catat_buku",
          motion: "lari",
          pegang: "pena_bulu",
          pegangKiri: "buku_besar",
          efek: ["keringat", "garis_kaget"],
          dir: arah1,
          time: waktuAudioDetik,
          tAksi: waktuAudioDetik
        });
      }

      // Kapten panik membentak di buritan kapal utama
      if (karakterKedua) {
        karakterKedua.innerHTML = EjooverseCharacter.renderCharacterSVG({
          outfit: "kapten_bajak_laut",
          expression: "teriak",
          pose: "angkat_tangan",
          motion: "kaget",
          efek: ["seru", "keringat"],
          dir: -1,
          time: waktuAudioDetik,
          tAksi: waktuAudioDetik % 1.2
        });
      }

      // 3 Kru Kapal Utama berlarian panik bolak-balik
      if (runner1) {
        runner1.innerHTML = EjooverseCharacter.renderCharacterSVG({
          outfit: "kru_bajak_laut",
          expression: "takut",
          pose: "angkat_tangan",
          motion: "lari",
          efek: ["keringat", "garis_kaget", "debu"],
          dir: arah1,
          time: waktuAudioDetik,
          tAksi: waktuAudioDetik
        });
      }
      if (runner2) {
        runner2.innerHTML = EjooverseCharacter.renderCharacterSVG({
          outfit: "kru_bajak_laut",
          expression: "syok",
          pose: "tutup_mulut",
          motion: "lari",
          atribut: ["penutup_mata", "perban_kepala"],
          efek: ["keringat", "debu"],
          dir: arah2,
          time: waktuAudioDetik,
          tAksi: waktuAudioDetik
        });
      }
      if (runner3) {
        runner3.innerHTML = EjooverseCharacter.renderCharacterSVG({
          outfit: "kru_bajak_laut",
          expression: "teriak",
          pose: "garuk_kepala",
          motion: "lari",
          atribut: ["penutup_mata"],
          efek: ["seru", "debu"],
          dir: arah3,
          time: waktuAudioDetik,
          tAksi: waktuAudioDetik
        });
      }

      // Kru Angkatan Laut di semua 3 kapal musuh
      const poseMusuh = ["tunjuk_jelaskan", "tangan_pinggang", "kepal_marah"];
      for (let i = 1; i <= 3; i++) {
        const enemy = document.getElementById(`crew-enemy-${i}`);
        if (enemy) {
          enemy.innerHTML = EjooverseCharacter.renderCharacterSVG({
            outfit: i === 2 ? "hakim_militer" : "sipir",
            expression: i === 2 ? "teriak" : "waspada",
            pose: poseMusuh[i - 1],
            motion: "siaga",
            dir: 1,
            time: waktuAudioDetik,
            tAksi: waktuAudioDetik
          });
        }
      }
      return;
    }

    // =========================================================================
    // ADEGAN 1B: KAPAL DISERET KE PELABUHAN MILITER (4.5s - 8.5s)
    // Kostum, ekspresi, pose & benda mengikuti preset katalog (juru tulis, kapten & rum, kru berperban)
    // =========================================================================
    if (waktuAudioDetik >= 4.5 && waktuAudioDetik < 8.5) {
      const t = waktuAudioDetik;
      const giliran = Math.floor(t * 1.5) % 2 === 0;

      // Katalog "1. Juru Tulis": syok sambil mencatat di buku besar
      if (wadahUtama) {
        wadahUtama.innerHTML = EjooverseCharacter.renderCharacterSVG({
          outfit: "juru_tulis",
          expression: "syok",
          pose: "catat_buku",
          motion: "napas",
          pegang: "pena_bulu",
          pegangKiri: "buku_besar",
          efek: ["keringat"],
          dir: 1,
          time: t,
          tAksi: t
        });
      }

      // Katalog "3. Kapten & Rum": marah, botol rum di tangan kanan, palu di kiri, badan bergetar
      if (karakterKedua) {
        karakterKedua.innerHTML = EjooverseCharacter.renderCharacterSVG({
          outfit: "kapten_bajak_laut",
          expression: giliran ? "marah" : "teriak",
          pose: "pegang_benda",
          motion: "getar_marah",
          pegang: "botol_rum",
          pegangKiri: "palu",
          efek: ["garis_kaget"],
          dir: -1,
          time: t,
          tAksi: t
        });
      }

      // Katalog "2. Klaim Asuransi": kru berpenutup mata + perban, pasrah ditarik
      if (runner1) {
        runner1.innerHTML = EjooverseCharacter.renderCharacterSVG({
          outfit: "kru_bajak_laut",
          expression: "takut",
          pose: "angkat_tangan",
          motion: "gemetar",
          atribut: ["penutup_mata", "perban_kepala"],
          efek: ["keringat"],
          dir: 1,
          time: t,
          tAksi: t
        });
      }
      if (runner2) {
        runner2.innerHTML = EjooverseCharacter.renderCharacterSVG({
          outfit: "kru_bajak_laut",
          expression: "bingung",
          pose: "garuk_kepala",
          motion: "napas",
          efek: ["tanya"],
          dir: -1,
          time: t,
          tAksi: t
        });
      }
      if (runner3) {
        runner3.innerHTML = EjooverseCharacter.renderCharacterSVG({
          outfit: "kru_bajak_laut",
          expression: "syok",
          pose: "tutup_mulut",
          motion: "gemetar",
          efek: ["keringat"],
          dir: giliran ? 1 : -1,
          time: t,
          tAksi: t
        });
      }

      // Kru Angkatan Laut di 3 kapal penarik
      const poseNavy = ["tangan_pinggang", "tunjuk_jelaskan", "tangan_pinggang"];
      for (let i = 1; i <= 3; i++) {
        const enemy = document.getElementById(`crew-enemy-${i}`);
        if (enemy) {
          enemy.innerHTML = EjooverseCharacter.renderCharacterSVG({
            outfit: i === 2 ? "hakim_militer" : "sipir",
            expression: i === 2 ? "pede" : "datar",
            pose: poseNavy[i - 1],
            motion: "napas",
            dir: 1,
            time: t,
            tAksi: t
          });
        }
      }

      // Pelabuhan: hakim militer menunggu di tangga gedung, dua penjaga kastil bertombak di dermaga
      const hakim = document.getElementById("port-guard-1");
      if (hakim) {
        hakim.innerHTML = EjooverseCharacter.renderCharacterSVG({
          outfit: "hakim_militer",
          expression: "datar",
          pose: "pegang_benda",
          pegang: "palu",
          motion: "napas",
          dir: -1,
          time: t,
          tAksi: t
        });
      }
      [2, 3].forEach((n) => {
        const penjaga = document.getElementById(`port-guard-${n}`);
        if (!penjaga) return;
        penjaga.innerHTML = EjooverseCharacter.renderCharacterSVG({
          outfit: "penjaga",
          expression: "waspada",
          pose: "siaga_tombak",
          motion: "siaga",
          dir: n === 2 ? 1 : -1,
          time: t,
          tAksi: t
        });
      });
      return;
    }

    // =========================================================================
    // ADEGAN 2, 3, 4: SIDANG PENGADILAN & BUKU AKUNTANSI (8.5s - 38.0s)
    // =========================================================================
    if (waktuAudioDetik >= 8.5 && waktuAudioDetik < 38.0) {
      const sedangBukaBuku = waktuAudioDetik >= 16.0 && waktuAudioDetik < 28.0;
      const isHakimPanik = waktuAudioDetik >= 28.0 && waktuAudioDetik < 38.0;
      // Buat efek berdiskusi/berdebat bergantian tiap 1.5 detik
      const giliranBicara = Math.floor(waktuAudioDetik * 1.5) % 2 === 0;

      // Juru Tulis: Awalnya fokus menyiapkan rencana -> Buka buku & menunjuk bukti -> Pede/Girang saat Hakim panik
      if (wadahUtama) {
        wadahUtama.innerHTML = EjooverseCharacter.renderCharacterSVG({
          outfit: "juru_tulis",
          expression: isHakimPanik ? "girang" : sedangBukaBuku ? "pede" : (waktuAudioDetik > 12.5 ? "pede" : "fokus"),
          pose: sedangBukaBuku ? (giliranBicara ? "tunjuk_jelaskan" : "catat_buku") : (isHakimPanik ? "tangan_pinggang" : "catat_buku"),
          motion: sedangBukaBuku || isHakimPanik ? "bicara" : "duduk_samping",
          sit: "kantor",
          pegang: "pena_bulu",
          pegangKiri: "buku_besar",
          efek: sedangBukaBuku ? ["seru"] : [],
          dir: -1,
          time: waktuAudioDetik,
          tAksi: waktuAudioDetik
        });
      }

      // Hakim Militer: Awalnya membentak & ketok palu -> Saat 28s panik luar biasa, garuk kepala & keringat dingin
      if (karakterKedua) {
        karakterKedua.innerHTML = EjooverseCharacter.renderCharacterSVG({
          outfit: "hakim_militer",
          expression: isHakimPanik ? "takut" : (giliranBicara ? "teriak" : "marah"),
          pose: isHakimPanik ? (giliranBicara ? "tutup_mulut" : "garuk_kepala") : (giliranBicara ? "bicara" : "pegang_benda"),
          motion: isHakimPanik ? "gemetar" : "duduk_samping",
          sit: "kantor",
          pegang: isHakimPanik ? "" : "palu",
          efek: isHakimPanik ? ["keringat", "garis_kaget"] : (giliranBicara ? ["seru"] : []),
          dir: -1,
          time: waktuAudioDetik,
          tAksi: waktuAudioDetik
        });
      }

      // 3 Kru di Bangku Terdakwa: Saling berdiskusi/berbisik panik di awal, lalu bersorak saat hakim kena skakmat
      const penonton = [
        {
          id: "court-audience-1",
          outfit: "kapten_bajak_laut",
          expression: isHakimPanik ? "ketawa" : "syok",
          pose: isHakimPanik ? "tangan_pinggang" : (giliranBicara ? "bicara" : "tutup_mulut"),
          dir: 1
        },
        {
          id: "court-audience-2",
          outfit: "kru_bajak_laut",
          expression: isHakimPanik ? "girang" : "takut",
          pose: isHakimPanik ? "angkat_tangan" : (!giliranBicara ? "bicara" : "garuk_kepala"),
          dir: giliranBicara ? -1 : 1 // Menoleh kiri-kanan berdiskusi dengan temannya
        },
        {
          id: "court-audience-3",
          outfit: "kru_bajak_laut",
          expression: isHakimPanik ? "pede" : "bingung",
          pose: isHakimPanik ? "lambai" : "idle",
          dir: -1
        }
      ];
      penonton.forEach(({ id, outfit, expression, pose, dir }) => {
        const wadahPenonton = document.getElementById(id);
        if (!wadahPenonton) return;
        wadahPenonton.innerHTML = EjooverseCharacter.renderCharacterSVG({
          outfit,
          expression,
          pose,
          motion: "duduk_samping",
          sit: "kantor",
          efek: isHakimPanik ? [] : ["keringat"],
          dir,
          time: waktuAudioDetik,
          tAksi: waktuAudioDetik
        });
      });
      return;
    }

    // =========================================================================
    // ADEGAN 5: MEJA KONTRAK & SETOR PAJAK (38.0s - 49.0s) -> Diskusi & Negosiasi Kontrak
    // =========================================================================
    if (waktuAudioDetik >= 38.0 && waktuAudioDetik < 49.0) {
      const giliran = Math.floor(waktuAudioDetik * 1.6) % 2 === 0;

      // Juru Tulis di sisi kiri meja kontrak menyerahkan kantong koin & menunjuk kontrak
      if (wadahUtama) {
        wadahUtama.innerHTML = EjooverseCharacter.renderCharacterSVG({
          outfit: "juru_tulis",
          expression: "pede",
          pose: giliran ? "serahkan" : "bicara",
          motion: "bicara",
          pegang: "kantong_koin",
          pegangKiri: "buku_besar",
          dir: 1,
          time: waktuAudioDetik,
          tAksi: waktuAudioDetik
        });
      }

      // Hakim / Perwira Angkatan Laut di sisi kanan meja menerima setoran pajak dengan senyum licik
      if (karakterKedua) {
        karakterKedua.innerHTML = EjooverseCharacter.renderCharacterSVG({
          outfit: "hakim_militer",
          expression: "kalem",
          pose: !giliran ? "serahkan" : "tangan_pinggang",
          motion: "bicara",
          pegang: "kantong_koin",
          dir: -1,
          time: waktuAudioDetik,
          tAksi: waktuAudioDetik
        });
      }

      // Kapten & Kru ikut berdiskusi melihat kontrak panjang di meja
      if (runner1) {
        runner1.innerHTML = EjooverseCharacter.renderCharacterSVG({
          outfit: "kapten_bajak_laut",
          expression: "curiga",
          pose: "garuk_kepala",
          motion: "napas",
          efek: ["tanya"],
          dir: 1,
          time: waktuAudioDetik,
          tAksi: waktuAudioDetik
        });
      }
      if (runner2) {
        runner2.innerHTML = EjooverseCharacter.renderCharacterSVG({
          outfit: "kru_bajak_laut",
          expression: "kaget",
          pose: "tunjuk_jelaskan",
          motion: "bicara",
          dir: 1,
          time: waktuAudioDetik,
          tAksi: waktuAudioDetik
        });
      }
      return;
    }

    // =========================================================================
    // ADEGAN 6: PENUTUP SINEMATIK KAPAL BIROKRAT (49.0s - 62.0s)
    // =========================================================================
    if (wadahUtama) {
      wadahUtama.innerHTML = EjooverseCharacter.renderCharacterSVG({
        outfit: "juru_tulis",
        expression: "pede",
        pose: "catat_buku",
        motion: "napas",
        pegang: "pena_bulu",
        pegangKiri: "buku_besar",
        dir: 1,
        time: waktuAudioDetik,
        tAksi: waktuAudioDetik
      });
    }
    if (karakterKedua) {
      karakterKedua.innerHTML = EjooverseCharacter.renderCharacterSVG({
        outfit: "kapten_bajak_laut",
        expression: "datar",
        pose: "tangan_pinggang",
        motion: "napas",
        dir: -1,
        time: waktuAudioDetik,
        tAksi: waktuAudioDetik
      });
    }
    if (runner1) {
      runner1.innerHTML = EjooverseCharacter.renderCharacterSVG({
        outfit: "kru_bajak_laut",
        expression: "kalem",
        pose: "lambai",
        motion: "napas",
        dir: 1,
        time: waktuAudioDetik,
        tAksi: waktuAudioDetik
      });
    }
    if (runner2) {
      runner2.innerHTML = EjooverseCharacter.renderCharacterSVG({
        outfit: "kru_bajak_laut",
        expression: "santai",
        pose: "bicara",
        motion: "bicara",
        dir: -1,
        time: waktuAudioDetik,
        tAksi: waktuAudioDetik
      });
    }
  }

  function transisiKameraSplineDinamis(panggung3D) {
    if (!panggung3D) return;

    const cam = panggung3D.cam;
    const modeKamera = cam === 18 ? 17 : cam === 17 ? 18 : cam;
    const targetObjek = panggung3D.target === "buku"
      ? window.groupBukuAkuntansi
      : panggung3D.target === "armada"
      ? window.groupArmadaTarget
      : panggung3D.target === "sidang"
      ? window.groupSidangTarget || window.groupSidang
      : panggung3D.target === "jeruji"
      ? window.groupJerujiTarget || window.groupJeruji
      : panggung3D.target === "kapal"
        ? window.groupKapalUtama || window.kapalBajakLaut
        : null;

    if (typeof window.setMode === "function") {
      window.setMode(modeKamera, {
        splineMid: panggung3D.splineMid,
        targetObject: targetObjek,
        duration: panggung3D.durasi
      });
    } else if (typeof window.pindahKeKameraPreset === "function") {
      window.pindahKeKameraPreset(modeKamera);
    }
  }

  function update(waktuAudioDetik) {
    if (!Number.isFinite(waktuAudioDetik)) return;
    if (performance.now() < freezeUntil) return;

    const indexBerikutnya = TIMELINE_EPISODE_3.findIndex(
      (cue) => waktuAudioDetik >= cue.mulai && waktuAudioDetik < cue.selesai
    );
    if (indexBerikutnya < 0) return;

    const cueAktif = TIMELINE_EPISODE_3[indexBerikutnya];
    if (indexBerikutnya !== indexBeatAktif) {
      indexBeatAktif = indexBerikutnya;
      sudahTriggerAksi = false;
      sudahTriggerStempel = false;
      nextCannonShotAt = indexBerikutnya === 0 ? cueAktif.mulai : null;
      
      if (indexBerikutnya !== 0 && typeof window.bersihkanBolaMeriam === "function") {
        window.bersihkanBolaMeriam();
      }

      const caption = document.getElementById("caption-word");
      if (caption) caption.textContent = cueAktif.caption;

      transisiKameraSplineDinamis(cueAktif.panggung3D);
      mainkanSFX(cueAktif.sfx);
    }

    // Aktifkan animasi properti 3D (Meja Kontrak, Peti Kuitansi, Bendera)
    sinkronisasiProperti3D(waktuAudioDetik);

    // Render visual karakter sesuai alur waktu
    renderKarakterEpisode3(waktuAudioDetik);

    // Trigger serangan meriam berulang saat di adegan armada diserbu
    if (indexBerikutnya === 0 && nextCannonShotAt !== null && waktuAudioDetik >= nextCannonShotAt) {
      if (typeof window.triggerSeranganArmada === "function") {
        window.triggerSeranganArmada();
        nextCannonShotAt = waktuAudioDetik + 1.4;
      }
    }

    // Efek gebrak buku saat awal buka buku (16.0s)
    if (cueAktif.aksiDramatis && !sudahTriggerAksi && waktuAudioDetik >= cueAktif.mulai) {
      sudahTriggerAksi = true;
      triggerDramatisBuku(350, 12, 60, true);
    }

    // Efek hentakan kedua tepat saat stempel "TERBUKTI SUAP" menghantam halaman buku (~18.0s)
    if (indexBerikutnya === 3 && !sudahTriggerStempel && waktuAudioDetik >= cueAktif.mulai + 2.0) {
      sudahTriggerStempel = true;
      triggerDramatisBuku(450, 18, 90, true);
    }
  }

  function reset() {
    setAmbience("none");
    indexBeatAktif = -1;
    sudahTriggerAksi = false;
    sudahTriggerStempel = false;
    nextCannonShotAt = null;
    freezeUntil = 0;
    window.__episode3HitStopUntil = 0;
    window.__episode3ArmadaActive = false;
    if (window.__sceneState) {
      window.__sceneState.cT = 0;
      window.__sceneState.oT = 0;
      window.__sceneState.fT = 0;
      window.__sceneState.kT = 0;
    }
    if (shakeFrame) cancelAnimationFrame(shakeFrame);
    shakeFrame = 0;
    const canvasEl = document.querySelector("#c") || document.querySelector("canvas");
    if (canvasEl) canvasEl.style.transform = "none";
    ["main-char", "second-char", "court-audience-1", "court-audience-2", "court-audience-3", "crew-main-1", "crew-main-2", "crew-main-3", "crew-enemy-1", "crew-enemy-2", "crew-enemy-3", "port-guard-1", "port-guard-2", "port-guard-3"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.replaceChildren();
        el.style.display = "none";
      }
    });
  }

  function connectAudio() {
    const audioElement = document.getElementById("vo-narator");
    if (!audioElement || audioElement.dataset.episode3Connected === "true") return;

    const updateFromAudio = () => update(audioElement.currentTime);
    audioElement.addEventListener("timeupdate", updateFromAudio);
    audioElement.addEventListener("seeked", updateFromAudio);
    audioElement.addEventListener("play", updateFromAudio);
    audioElement.dataset.episode3Connected = "true";
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", connectAudio, { once: true });
  } else {
    connectAudio();
  }

  window.Episode3Animation = Object.freeze({
    timeline: TIMELINE_EPISODE_3,
    update,
    reset,
    triggerDramatisBuku,
    renderKarakter: renderKarakterEpisode3,
    playSFX: mainkanSFX,
    setAmbience
  });
  window.tickAnimasi = update;
})();