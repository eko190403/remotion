// State awal animasi karakter Bajak Laut
let state = {
  outfit: 'sipir',
  expression: 'pede',
  pose: 'kuda_kuda',
  motion: 'siaga',
  dir: 1
};

const mainChar = document.getElementById('main-char');
const captionWord = document.getElementById('caption-word');

// Fungsi untuk mengganti gaya karakter melalui tombol interaktif
function ubahGaya(tipe) {
  if (tipe === 'kapten') {
    state.outfit = 'sipir';
    state.expression = 'pede';
    state.pose = 'tangkis_pedang';
    state.motion = 'siaga';
    captionWord.textContent = "Kapten Bajak Laut Bersiap!";
  } else if (tipe === 'kru') {
    state.outfit = 'warga';
    state.expression = 'ngantuk';
    state.pose = 'idle';
    state.motion = 'napas';
    captionWord.textContent = "Kru Kapal Menunggu Perintah...";
  } else if (tipe === 'marah') {
    state.outfit = 'sipir';
    state.expression = 'marah';
    state.pose = 'kepal_marah';
    state.motion = 'getar_marah';
    captionWord.textContent = "Situasi Memanas di Dek Kapal!";
  } else if (tipe === 'aksi') {
    state.outfit = 'samurai';
    state.expression = 'teriak';
    state.pose = 'cabut_katana';
    state.motion = 'seruduk';
    captionWord.textContent = "Serbuuu!";
  }
}

// Loop render animasi real-time
const startTime = performance.now();
function tick(now) {
  const t = (now - startTime) / 1000;
  
  if (typeof EjooverseCharacter !== 'undefined' && mainChar) {
    mainChar.innerHTML = EjooverseCharacter.renderCharacterSVG({
      outfit: state.outfit,
      expression: state.expression,
      pose: state.pose,
      motion: state.motion,
      dir: state.dir,
      time: t,
      tAksi: t % 2.2,
      seedEfek: Math.floor(t / 2.2) + 1
    });
  }
  
  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);