(() => {
  "use strict";
  if (window.EpisodeMode !== 5) return;
  if (typeof THREE === "undefined" || !window.groupKapalUtama) {
    console.error("Episode5Visual: Three.js atau kapal utama belum tersedia.");
    return;
  }

  const T3 = THREE;
  const ship = window.groupKapalUtama;
  const deckY = typeof DECK === "number" ? DECK : 1.3;
  const wood = new T3.MeshStandardMaterial({ color: 0x68401f, roughness: 0.9 });
  const woodLight = new T3.MeshStandardMaterial({ color: 0x936333, roughness: 0.9 });
  const iron = new T3.MeshStandardMaterial({ color: 0x282b2c, metalness: 0.72, roughness: 0.36 });
  const gold = new T3.MeshStandardMaterial({ color: 0xd9a92e, metalness: 0.78, roughness: 0.28 });
  const sackMat = new T3.MeshStandardMaterial({ color: 0x7a5a36, roughness: 1 });
  const dark = new T3.MeshBasicMaterial({ color: 0x080604 });
  const paper = new T3.MeshStandardMaterial({ color: 0xe7d5a7, roughness: 1 });
  const sceneProps = new T3.Group();
  ship.add(sceneProps);

  // Geometri box dipakai ulang (hemat memori)
  const geoCache = new Map();
  const box = (parent, w, h, d, material, x, y, z) => {
    const key = w + "|" + h + "|" + d;
    let geo = geoCache.get(key);
    if (!geo) { geo = new T3.BoxGeometry(w, h, d); geoCache.set(key, geo); }
    const mesh = new T3.Mesh(geo, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  // ---------- PALKA: coaming terangkat + rongga gelap bercahaya + tangga + tutup bersandar ----------
  // Posisi digeser ke x=1.9, z=-7.7 supaya tidak menabrak tiang belakang (x=0, z=-8.5) dan meja buku.
  const hatch = new T3.Group();
  hatch.position.set(1.9, deckY, -7.7);
  sceneProps.add(hatch);
  [-0.8, 0.8].forEach((x) => box(hatch, 0.16, 0.3, 1.8, woodLight, x, 0.15, 0));
  [-0.8, 0.8].forEach((z) => box(hatch, 1.6, 0.3, 0.16, woodLight, 0, 0.15, z));
  box(hatch, 1.46, 0.04, 1.66, dark, 0, 0.04, 0);

  const glowCanvas = document.createElement("canvas");
  glowCanvas.width = glowCanvas.height = 128;
  const gctx = glowCanvas.getContext("2d");
  const grad = gctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, "rgba(255,170,80,0.9)");
  grad.addColorStop(0.5, "rgba(190,90,30,0.4)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, 128, 128);
  const glow = new T3.Mesh(
    new T3.PlaneGeometry(1.5, 1.7),
    new T3.MeshBasicMaterial({
      map: new T3.CanvasTexture(glowCanvas), transparent: true, depthWrite: false,
      blending: T3.AdditiveBlending, opacity: 0.55
    })
  );
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = 0.075;
  hatch.add(glow);

  // tangga yang menyembul dari lubang
  const ladder = new T3.Group();
  ladder.position.set(0, 0, 0.35);
  ladder.rotation.x = 0.14;
  hatch.add(ladder);
  [-0.4, 0.4].forEach((x) => box(ladder, 0.07, 1.0, 0.07, wood, x, 0.2, 0));
  [0.05, 0.3, 0.55].forEach((y) => box(ladder, 0.8, 0.055, 0.06, woodLight, 0, y, 0));

  // tutup palka terbuka, bersandar di sisi belakang
  const cover = new T3.Group();
  cover.position.set(0, 0.3, -0.9);
  cover.rotation.x = 1.1;
  hatch.add(cover);
  box(cover, 1.6, 0.09, 1.2, wood, 0, 0, -0.6);
  [-0.35, 0.35].forEach((x) => box(cover, 0.1, 0.07, 1.2, woodLight, x, 0.07, -0.6));
  box(cover, 0.2, 0.12, 0.1, iron, 0, 0.02, 0);

  // ---------- PETI KARGO ----------
  const crate = new T3.Group();
  crate.position.set(-2.2, deckY, -5.1);
  sceneProps.add(crate);
  box(crate, 1.7, 0.95, 1.35, wood, 0, 0.5, 0);
  for (let y = 0.18; y < 1.02; y += 0.22) {
    box(crate, 1.78, 0.12, 1.4, woodLight, 0, y, 0);
    box(crate, 0.12, 0.12, 1.42, woodLight, -0.82, y, 0);
    box(crate, 0.12, 0.12, 1.42, woodLight, 0.82, y, 0);
  }
  [-0.55, 0.55].forEach((x) => {
    box(crate, 0.12, 1.1, 1.48, iron, x, 0.52, 0);
    box(crate, 1.82, 0.12, 0.12, iron, 0, 0.52, -0.67);
  });
  const lid = new T3.Group();
  lid.position.set(0, 1.05, -0.6);
  crate.add(lid);
  box(lid, 1.82, 0.18, 1.5, wood, 0, 0, 0.72);
  for (let x = -0.62; x <= 0.62; x += 0.31) box(lid, 0.26, 0.2, 1.48, woodLight, x, 0.01, 0.72);
  box(lid, 0.2, 0.22, 0.08, gold, 0, -0.08, 1.42);

  const labelCanvas = document.createElement("canvas");
  labelCanvas.width = 512;
  labelCanvas.height = 192;
  const labelContext = labelCanvas.getContext("2d");
  labelContext.fillStyle = "#d8c18d";
  labelContext.fillRect(0, 0, 512, 192);
  labelContext.strokeStyle = "#493015";
  labelContext.lineWidth = 12;
  labelContext.strokeRect(10, 10, 492, 172);
  labelContext.fillStyle = "#3e2111";
  labelContext.textAlign = "center";
  labelContext.font = "bold 46px Georgia";
  labelContext.fillText("KARGO SUAP", 256, 83);
  labelContext.font = "bold 34px Georgia";
  labelContext.fillText("PETI KOSONG", 256, 139);
  const labelTexture = new T3.CanvasTexture(labelCanvas);
  labelTexture.encoding = T3.sRGBEncoding;
  const label = new T3.Mesh(
    new T3.PlaneGeometry(0.96, 0.36),
    new T3.MeshBasicMaterial({ map: labelTexture, side: T3.DoubleSide })
  );
  // z=0.76: di depan papan (0.70) dan band besi (0.74), lebar dikecilkan agar tidak menimpa band (x=+-0.49)
  label.position.set(0, 0.64, 0.76);
  crate.add(label);

  // ---------- MEJA + BUKU BESAR + KUNCI ----------
  const TABLE_TOP = deckY + 1.04;
  const table = new T3.Group();
  table.position.set(0.25, deckY, -6.35);
  sceneProps.add(table);
  box(table, 1.3, 0.08, 1.0, wood, 0, 1.0, 0);
  [-0.55, 0.55].forEach((x) => [-0.4, 0.4].forEach((z) => box(table, 0.1, 1.0, 0.1, woodLight, x, 0.5, z)));
  box(table, 1.1, 0.06, 0.08, woodLight, 0, 0.25, 0.4);
  box(table, 1.1, 0.06, 0.08, woodLight, 0, 0.25, -0.4);

  const ledger = new T3.Group();
  ledger.position.set(0.25, TABLE_TOP + 0.05, -6.35);
  sceneProps.add(ledger);
  box(ledger, 1.25, 0.11, 0.88, wood, 0, 0.03, 0);
  box(ledger, 1.16, 0.035, 0.79, paper, 0, 0.1, 0);
  for (let row = 0; row < 5; row += 1) {
    box(ledger, 0.72, 0.012, 0.018, woodLight, -0.05, 0.125, -0.25 + row * 0.11);
  }
  const key = new T3.Group();
  key.position.set(0.9, 0.18, 0.1);
  ledger.add(key);
  const keyRing = new T3.Mesh(new T3.TorusGeometry(0.13, 0.025, 8, 20), gold);
  keyRing.rotation.x = Math.PI / 2;
  key.add(keyRing);
  const keyStem = new T3.Mesh(new T3.CylinderGeometry(0.025, 0.025, 0.42, 8), gold);
  keyStem.rotation.z = Math.PI / 2;
  keyStem.position.x = 0.25;
  key.add(keyStem);
  box(key, 0.09, 0.08, 0.08, gold, 0.42, -0.08, 0);
  box(key, 0.08, 0.08, 0.08, gold, 0.34, -0.08, 0);

  // ---------- KARUNG + KOIN (beat 2) ----------
  const COIN_CX = 0.15, COIN_CZ = -6.2;
  const sack = new T3.Group();
  sack.position.set(COIN_CX + 0.45, deckY, COIN_CZ - 0.1);
  sack.rotation.z = 0.5;
  sceneProps.add(sack);
  const sackBody = new T3.Mesh(new T3.SphereGeometry(0.28, 14, 10), sackMat);
  sackBody.scale.set(1, 0.75, 1.2);
  sackBody.position.y = 0.2;
  sackBody.castShadow = true;
  sack.add(sackBody);
  const sackNeck = new T3.Mesh(new T3.CylinderGeometry(0.12, 0.17, 0.22, 10), sackMat);
  sackNeck.position.set(-0.2, 0.3, 0);
  sackNeck.rotation.z = 1.2;
  sack.add(sackNeck);

  const coinGeo = new T3.CylinderGeometry(0.12, 0.12, 0.035, 16);
  const coins = [];
  for (let i = 0; i < 12; i += 1) {
    const coin = new T3.Mesh(coinGeo, gold);
    coin.castShadow = true;
    coin.userData = { landing: 0.12 + (i % 4) * 0.11, startH: 1.6 + (i % 4) * 0.15, r: 0.1 + (i % 5) * 0.13 };
    sceneProps.add(coin);
    coins.push(coin);
  }

  // ---------- UI ----------
  let banner = document.getElementById("ep5-scene-banner");
  if (!banner) {
    banner = document.createElement("div");
    banner.id = "ep5-scene-banner";
    banner.setAttribute("aria-live", "polite");
    banner.style.cssText = "position:fixed;z-index:20;top:12vh;left:50%;transform:translateX(-50%);width:max-content;max-width:84vw;" +
      "padding:10px 20px;border:1px solid rgba(232,190,103,.8);border-radius:8px;background:linear-gradient(110deg,rgba(24,13,7,.9),rgba(66,36,14,.82));" +
      "box-shadow:0 6px 24px rgba(0,0,0,.4);color:#ffe5a7;text-align:center;text-transform:uppercase;letter-spacing:.11em;" +
      "font:700 clamp(13px,2.1vw,22px) Georgia,serif;pointer-events:none;";
    document.body.appendChild(banner);
  }

  let choice = document.getElementById("ep5-choice");
  if (!choice) {
    choice = document.createElement("div");
    choice.id = "ep5-choice";
    choice.style.cssText = "display:none;position:fixed;z-index:20;left:50%;top:43%;transform:translate(-50%,-50%);gap:14px;width:min(760px,88vw);" +
      "justify-content:center;pointer-events:none;text-align:center;font:700 clamp(15px,2.4vw,27px) Georgia,serif;";
    choice.innerHTML =
      '<div style="flex:1;padding:20px 12px;border:2px solid #d59a42;border-radius:12px;background:rgba(31,18,8,.88);color:#ffe3a3;box-shadow:0 8px 26px #0008">HUKUM RIMBA</div>' +
      '<div style="align-self:center;color:#fff4d7;text-shadow:0 3px 8px #000">ATAU</div>' +
      '<div style="flex:1;padding:20px 12px;border:2px solid #a95045;border-radius:12px;background:rgba(45,17,15,.9);color:#ffd2c9;box-shadow:0 8px 26px #0008">SANKSI BIROKRASI</div>';
    document.body.appendChild(choice);
  }

  const labels = [
    "Gudang bawah dek | Peti kargo kosong",
    "Jejak arsip | Siapa memegang kunci gudang?",
    "Bukti ditemukan | Auditor tertangkap membawa koin",
    "Keputusan kru | Hukum rimba atau sanksi birokrasi?"
  ];

  function update(waktu) {
    if (!Number.isFinite(waktu)) return;
    const beat = waktu < 12 ? 0 : waktu < 30 ? 1 : waktu < 48 ? 2 : 3;
    banner.style.display = "block";
    if (banner.textContent !== labels[beat]) banner.textContent = labels[beat];
    choice.style.display = beat === 3 ? "flex" : "none";

    crate.visible = beat === 0 || beat === 2;
    const lidOpen = beat === 0 ? Math.min(1, Math.max(0, (waktu - 0.5) / 2.2)) : beat === 2 ? 1 : 0;
    lid.rotation.x = -1.32 * lidOpen;

    // meja + buku + kunci hanya di beat 1 (buku tidak lagi melayang)
    table.visible = beat === 1;
    ledger.visible = beat === 1;
    key.visible = beat === 1;
    sack.visible = beat === 2;

    // koin jatuh ke geladak, memantul kecil, lalu diam
    const et = (waktu - 30) / 3;
    const restY = deckY + 0.03;
    coins.forEach((coin, i) => {
      coin.visible = beat === 2;
      if (!coin.visible) return;
      const d = coin.userData;
      const fall = Math.max(0, Math.min(1, (et - d.landing) * 2.2));
      const angle = i * 2.4;
      const radius = 0.12 + fall * d.r;
      const tl = (et - d.landing) - 1 / 2.2; // detik sejak mendarat
      const bounce = tl > 0 ? 0.07 * Math.abs(Math.sin(tl * 14)) * Math.exp(-tl * 9) : 0;
      const y = restY + (i % 3) * 0.002 + d.startH * (1 - fall * fall) + bounce;
      coin.position.set(
        COIN_CX + Math.cos(angle) * radius,
        y,
        COIN_CZ + Math.sin(angle) * radius
      );
      coin.rotation.set((1 - fall) * (Math.PI * 2 + i * 0.7), angle, (1 - fall) * i * 0.9);
    });
  }

  window.Episode5Visual = Object.freeze({ update });
  update(0);

  // Sinkronkan dengan audio narator tiap frame (timeupdate hanya ~4x/detik, bikin koin patah-patah)
  if (!window.__ep5VisualLoop) {
    window.__ep5VisualLoop = true;
    const tick = () => {
      const audio = document.getElementById("vo-narator");
      if (audio) update(audio.currentTime);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
})(); 