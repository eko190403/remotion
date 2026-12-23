// ==========================================
// TIMELINE ANIMASI EPISODE 3: ARMADA & SIDANG
// ==========================================
(() => {
  const TIMELINE_EPISODE_3 = [
    {
      mulai: 0.0,
      selesai: 8.5,
      caption: "Tertangkap basah armada Angkatan Laut, kapal diseret ke pengadilan militer.",
      panggung3D: { cam: 17 },
      sfx: "meriam"
    },
    {
      mulai: 8.5,
      selesai: 16.0,
      caption: "Semua kru pasrah menanti tali ganti nyawa, tapi juru tulis punya rencana.",
      panggung3D: { cam: 18 },
      sfx: "tegang"
    },
    {
      mulai: 16.0,
      selesai: 28.0,
      caption: "Buka buku akuntansi 500 halaman: Membuktikan aliran dana suap ke Angkatan Laut!",
      panggung3D: { cam: 19 },
      sfx: "flash"
    },
    {
      mulai: 28.0,
      selesai: 38.0,
      caption: "Hakim panik berkeringat dingin, sidang mendadak diskors!",
      panggung3D: { cam: 18 },
      sfx: "hit_stop"
    },
    {
      mulai: 38.0,
      selesai: 49.0,
      caption: "Bebas bersyarat! Asal rutin setor pajak bulanan ke markas besar.",
      panggung3D: { cam: 8 },
      sfx: "koin"
    },
    {
      mulai: 49.0,
      selesai: 62.0,
      caption: "Pilih jadi birokrat lautan atau pensiun dini.",
      panggung3D: { cam: 1 },
      sfx: "ending"
    }
  ];

  let indexBeatAktif = -1;
  const audio = document.getElementById("voiceover-audio");
  const caption = document.getElementById("caption-word");
  const karakterUtama = document.getElementById("main-char");
  const karakterKedua = document.getElementById("second-char");

  function renderKarakter(waktu, indexBeat) {
    if (typeof EjooverseCharacter === "undefined" || !karakterUtama) return;

    const cue = TIMELINE_EPISODE_3[indexBeat];
    const adeganArmada = indexBeat === 0;
    const hakimPanik = waktu >= 28.0 && waktu < 38.0;
    karakterUtama.innerHTML = EjooverseCharacter.renderCharacterSVG({
      outfit: "juru_tulis",
      expression: adeganArmada ? "syok" : (hakimPanik ? "kalem" : "fokus"),
      pose: adeganArmada ? "tutup_mulut" : "pegang_benda",
      motion: "napas",
      pegang: "pena_bulu",
      dir: 1,
      time: waktu,
      tAksi: waktu - cue.mulai
    });

    const tampilkanHakim = indexBeat >= 1 && indexBeat <= 3;
    if (!karakterKedua) return;
    karakterKedua.style.display = tampilkanHakim ? "block" : "none";
    if (tampilkanHakim) {
      karakterKedua.innerHTML = EjooverseCharacter.renderCharacterSVG({
        outfit: "sipir",
        expression: hakimPanik ? "ngeden" : "marah",
        pose: "pegang_benda",
        motion: "napas",
        pegang: "palu",
        atribut: ["topi_satpam"],
        dir: -1,
        time: waktu,
        tAksi: waktu - cue.mulai
      });
    }
  }

  function update(waktuAudioDetik) {
    if (!Number.isFinite(waktuAudioDetik)) return;
    const indexBerikutnya = TIMELINE_EPISODE_3.findIndex(
      (cue) => waktuAudioDetik >= cue.mulai && waktuAudioDetik < cue.selesai
    );
    if (indexBerikutnya < 0) return;

    const cue = TIMELINE_EPISODE_3[indexBerikutnya];
    if (indexBerikutnya !== indexBeatAktif) {
      indexBeatAktif = indexBerikutnya;
      if (caption) caption.textContent = cue.caption;
      if (cue.panggung3D && typeof window.setMode === "function") {
        window.setMode(cue.panggung3D.cam);
      }
    }
    renderKarakter(waktuAudioDetik, indexBerikutnya);
  }

  function reset() {
    indexBeatAktif = -1;
    update(0);
  }

  if (audio) {
    audio.addEventListener("play", () => update(audio.currentTime));
    audio.addEventListener("seeked", () => update(audio.currentTime));
  }

  const tombolMulai = document.getElementById("btn-mulai-episode3");
  if (audio && tombolMulai) {
    tombolMulai.addEventListener("click", () => {
      if (audio.paused) {
        if (audio.ended) audio.currentTime = 0;
        audio.play().catch((error) => console.error("Gagal memutar VO Episode 3:", error));
      } else {
        audio.pause();
      }
    });
    audio.addEventListener("play", () => { tombolMulai.textContent = "⏸ Jeda Episode 3"; });
    audio.addEventListener("pause", () => { tombolMulai.textContent = "▶ Putar Episode 3"; });
    audio.addEventListener("ended", () => { tombolMulai.textContent = "↻ Putar Ulang Episode 3"; });
  }

  window.tickAnimasi = update;
  window.Episode3Animation = Object.freeze({
    timeline: TIMELINE_EPISODE_3,
    update,
    reset
  });
  update(0);
})();