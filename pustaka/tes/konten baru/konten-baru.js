/* Joni Pura-Pura Bisa Meramal — animatic 3D, VO akan disambungkan setelah direkam. */
(() => {
  "use strict";
  const K = Kerangka.buat(), { T3, cl, ss, v3, scene, add, tk, kepala, CAM, cam, ikut } = K;
  const P = Math.PI, G = GerakLucu, R = GerakRamalan, M = (hex, roughness) => new T3.MeshStandardMaterial({
    color: new T3.Color(hex).convertSRGBToLinear(), roughness: roughness == null ? 0.82 : roughness
  });
  const materials = {
    wall: M("#79604b"), wood: M("#60452f"), roof: M("#303840"), ground: M("#34343a"),
    blue: M("#31577a"), red: M("#b73e32"), metal: M("#68747c", 0.42), warm: M("#ffc95c", 0.35),
    oil: M("#b47729", 0.3), cloth: M("#3e7d79"), white: M("#f2e8d2")
  };
  const box = (par, w, h, d, mat, x, y, z) => {
    const o = new T3.Mesh(new T3.BoxGeometry(w, h, d), mat);
    o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o;
  };
  const cyl = (par, rt, rb, h, mat, x, y, z, sides) => {
    const o = new T3.Mesh(new T3.CylinderGeometry(rt, rb, h, sides || 20), mat);
    o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o;
  };
  const sphere = (par, r, mat, x, y, z, sx, sy, sz) => {
    const o = new T3.Mesh(new T3.SphereGeometry(r, 18, 12), mat);
    o.position.set(x, y, z); if (sx) o.scale.set(sx, sy, sz); o.castShadow = true; par.add(o); return o;
  };
  const glowMat = (color, intensity) => new T3.MeshStandardMaterial({
    color: new T3.Color(color).convertSRGBToLinear(), emissive: new T3.Color(color).convertSRGBToLinear(),
    emissiveIntensity: intensity, roughness: 0.25
  });
  const boardText = (parent, text, x, y, z, w, h, bg, fg, fontSize) => {
    const c = document.createElement("canvas"); c.width = 512; c.height = 192;
    const ctx = c.getContext("2d"); ctx.fillStyle = bg; ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = fg; ctx.font = `900 ${fontSize || 82}px Arial`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(text, 256, 96, 480);
    const tx = new T3.CanvasTexture(c); tx.encoding = T3.sRGBEncoding;
    const m = new T3.MeshBasicMaterial({ map: tx, side: T3.DoubleSide });
    const o = new T3.Mesh(new T3.PlaneGeometry(w, h), m); o.position.set(x, y, z); parent.add(o); return o;
  };

  const KAMPUNG = SetKampung.jalan(scene, v3(0, 0, 0), { bersih: [[-6, 6]], celah: [[-5, 5]] });
  const STAGE = {};
  function stage(name, center, kind) {
    const root = new T3.Group(); root.position.x = center; root.visible = false; scene.add(root);
    const floorMat = kind === "kitchen" ? M("#67615b") : materials.ground;
    box(root, 12, 0.14, 9, floorMat, 0, -0.07, -0.7);
    const back = box(root, 12, 4.5, 0.22, kind === "street" ? materials.wall : materials.wood, 0, 2.15, -4.7);
    back.name = `${name}-background`;
    const roof = box(root, 12.5, 0.18, 3.2, materials.roof, 0, 4.4, -3.2); roof.rotation.x = 0.04;
    for (const x of [-5.5, 5.5]) box(root, 0.18, 4.3, 0.18, materials.wood, x, 2.05, -2.7);
    const fill = new T3.PointLight(0xffc777, 0.22, 13, 1.5); fill.position.set(0, 3.5, 1.0); root.add(fill);
    const set = { root, fill, center, kind };
    STAGE[name] = set;
    return set;
  }
  const street = stage("street", 0, "street");
  const rooftop = stage("rooftop", 16, "roof");
  const stall = stage("stall", 32, "stall");
  const kitchen = stage("kitchen", 48, "kitchen");
  const fence = stage("fence", 64, "fence");
  const switchroom = stage("switchroom", 80, "switch");
  const shop = stage("shop", 96, "shop");

  function buildStreet(s) {
    const { root: r } = s;
    for (const x of [-4.6, -2.3, 2.5, 4.8]) {
      box(r, 1.9, 2.5, 0.45, x < 0 ? materials.wall : materials.blue, x, 1.25, -3.9);
      box(r, 2.1, 0.14, 0.65, materials.roof, x, 2.56, -3.9);
      box(r, 0.38, 0.82, 0.06, materials.wood, x + 0.35, 0.72, -3.64);
      for (const wx of [-0.45, 0.48]) box(r, 0.42, 0.48, 0.06, materials.warm, x + wx, 1.62, -3.62);
    }
    for (const x of [-3.8, 3.9]) {
      cyl(r, 0.06, 0.09, 4.8, materials.wood, x, 2.4, 1.9, 10);
      box(r, 0.1, 0.1, 7.5, materials.metal, x * 0.55, 4.7, -1.5);
    }
    const lamp = cyl(r, 0.16, 0.1, 0.32, glowMat("#ffbf55", 1.2), 0, 4.36, 1.9);
    const lampLight = new T3.PointLight(0xffb64d, 0.0, 9, 1.7); lampLight.position.set(0, 4.0, 1.9); r.add(lampLight);
    const bulbMat = lamp.material;
    return { lamp, lampLight, bulbMat };
  }
  function buildUmbrella(s) {
    const r = s.root, stand = box(r, 0.16, 2.1, 0.16, materials.wood, 0.9, 3.2, -2.8);
    const pivot = new T3.Group(); pivot.position.set(0.9, 4.22, -2.8); r.add(pivot);
    const canopy = new T3.Mesh(new T3.SphereGeometry(0.95, 24, 14, 0, P * 2, 0, P / 2), M("#be4433"));
    canopy.scale.y = 0.42; canopy.position.y = 0.18; canopy.castShadow = true; pivot.add(canopy);
    cyl(pivot, 0.04, 0.04, 1.05, materials.metal, 0, -0.34, 0, 10).rotation.x = P / 2;
    const rope = cyl(r, 0.018, 0.018, 2.1, materials.white, 0.7, 3.35, -1.55, 6);
    const hook = sphere(r, 0.08, materials.warm, 0.7, 2.27, -1.55);
    return { stand, pivot, canopy, rope, hook };
  }
  function buildStall(s) {
    const r = s.root;
    box(r, 4.8, 0.16, 2.0, materials.wood, 0, 0.9, 0.3);
    for (const x of [-2.1, 2.1]) box(r, 0.16, 1.8, 0.16, materials.wood, x, 0, 0.3);
    box(r, 5.2, 0.16, 2.6, materials.red, 0, 3.4, -0.1);
    for (const x of [-2.2, 0, 2.2]) box(r, 0.1, 2.5, 0.1, materials.wood, x, 2.15, -0.95);
    const lamp = sphere(r, 0.22, glowMat("#ffcb68", 1.5), 0, 2.85, 0.35);
    const lampLight = new T3.PointLight(0xffc166, 0.65, 8, 1.6); lampLight.position.set(0, 2.7, 0.3); r.add(lampLight);
    boardText(r, "WARUNG", -1.55, 2.7, 1.44, 1.9, 0.6, "#194b63", "#fff4d0", 76);
    return { lamp, lampLight };
  }
  function buildKitchen(s) {
    const r = s.root;
    box(r, 3.4, 0.16, 1.5, materials.wood, 0, 0.82, 0.2);
    box(r, 0.24, 1.6, 0.24, materials.metal, -0.9, 0, 0.25);
    box(r, 0.24, 1.6, 0.24, materials.metal, 0.9, 0, 0.25);
    const pot = cyl(r, 0.72, 0.58, 0.88, materials.metal, 0, 1.36, 0.1, 32);
    const oil = cyl(r, 0.63, 0.63, 0.05, materials.oil, 0, 1.83, 0.1, 32);
    const stove = box(r, 1.8, 0.3, 1.25, materials.red, 0, 0.93, 0.1);
    const fritter = sphere(r, 0.22, M("#dc9c3d", 0.5), -1.25, 1.05, 0.45, 1.4, 0.45, 1.0);
    const dial = cyl(r, 0.32, 0.32, 0.12, materials.white, 2.0, 1.35, 0.2, 32);
    const hand = box(r, 0.055, 0.35, 0.05, materials.red, 2.0, 1.52, 0.27); hand.rotation.z = 0.2;
    boardText(r, "03", 2.0, 2.1, 0.45, 1.05, 0.62, "#20242b", "#ffcb68", 110);
    const lampLight = new T3.PointLight(0xffa94d, 0.4, 8, 1.5); lampLight.position.set(0, 2.9, 1.0); r.add(lampLight);
    return { pot, oil, stove, fritter, dial, hand, lampLight };
  }
  function buildFence(s) {
    const r = s.root;
    for (let x = -4.8; x <= 4.81; x += 0.8) box(r, 0.12, 1.5, 0.15, materials.wood, x, 0.75, -1.1);
    box(r, 10, 0.16, 0.18, materials.wood, 0, 1.18, -1.1);
    box(r, 10, 0.16, 0.18, materials.wood, 0, 0.42, -1.1);
    const rack = new T3.Group(); rack.position.set(0.35, 2.55, -1.0); r.add(rack);
    const sticks = [];
    for (let i = 0; i < 3; i++) {
      const k = cyl(rack, 0.15, 0.15, 1.05, materials.wood, -0.75 + i * 0.72, 0, 0, 18);
      k.rotation.z = P / 2; sticks.push(k);
      const cord = cyl(rack, 0.018, 0.018, 0.72, materials.white, -0.75 + i * 0.72, -0.72, 0.1, 6);
      cord.rotation.x = P / 2;
    }
    const loose = cyl(r, 0.15, 0.15, 1.05, materials.wood, 1.25, 0.5, -0.15, 18);
    loose.rotation.z = P / 2;
    const lampLight = new T3.PointLight(0xffbc66, 0.32, 8, 1.6); lampLight.position.set(-2.8, 3, 1); r.add(lampLight);
    return { rack, sticks, loose, lampLight };
  }
  function buildSwitch(s) {
    const r = s.root;
    box(r, 2.7, 2.3, 0.28, materials.blue, 0, 1.8, -3.7);
    box(r, 2.1, 1.7, 0.08, materials.metal, 0, 1.8, -3.5);
    const lever = box(r, 0.16, 0.88, 0.16, materials.red, 0, 1.85, -3.32); lever.rotation.z = -0.48;
    const knob = sphere(r, 0.17, materials.warm, 0, 2.29, -3.3);
    boardText(r, "SAKLAR", 0, 3.15, -3.29, 1.55, 0.4, "#172b43", "#f7e3b2", 58);
    const meter = boardText(r, "TAGIHAN", 0, 0.88, -3.29, 1.75, 0.48, "#462b1f", "#ffcb68", 54);
    const light = new T3.PointLight(0xffd074, 0.08, 12, 1.7); light.position.set(0, 3.1, 1.0); r.add(light);
    return { lever, knob, light, meter };
  }
  const STREET = buildStreet(street), UMBRELLA = buildUmbrella(rooftop), STALL = buildStall(stall),
    KITCH = buildKitchen(kitchen), FENCE = buildFence(fence), SWITCH = buildSwitch(switchroom);
  const SENTER = new T3.Group(); street.root.add(SENTER);
  const senterBody = cyl(SENTER, 0.075, 0.095, 0.48, materials.metal, 0, 0, 0, 16);
  senterBody.rotation.x = P / 2;
  const senterLens = sphere(SENTER, 0.078, glowMat("#fff0b0", 2.2), 0, 0, 0.25);
  const senterLight = new T3.PointLight(0xffe6a1, 1.5, 5, 1.6); senterLight.position.set(0, 0, 0.35); SENTER.add(senterLight);
  const shopRoot = shop.root;
  box(shopRoot, 4.8, 0.16, 1.5, materials.wood, 0, 0.85, 0.25);
  for (const x of [-2.05, 2.05]) box(shopRoot, 0.18, 1.7, 0.18, materials.wood, x, 0, 0.25);
  boardText(shopRoot, "WARUNG KOPI", 0, 2.75, 1.1, 3.6, 0.75, "#27596e", "#fff1d2", 68);
  const COFFEE = cyl(shopRoot, 0.18, 0.14, 0.22, materials.wood, -0.2, 1.04, 0.35, 20);
  const coffeeTop = cyl(shopRoot, 0.145, 0.145, 0.018, materials.oil, -0.2, 1.16, 0.35, 20);
  const shopLight = new T3.PointLight(0xffc77a, 0.75, 9, 1.5); shopLight.position.set(0, 2.8, 1.0); shopRoot.add(shopLight);

  const joni = tk("joni"), rt = tk("pak_rt"), ijah = tk("mak_ijah");
  const teen = tk("warga_pemuda"), mother = tk("warga_ibu_ungu"), neighbor = tk("warga_peci"), child = tk("anak_sd1");
  const ALL = [joni, rt, ijah, teen, mother, neighbor, child];
  const place = (k, t, x, z, a, expr, look) => {
    k.root.visible = true; Gerak.diam(k, t, { asal: [x, z], arah: a || 0 });
    if (expr) k.setEkspresiLangsung(expr); if (look) k.lihat(look);
  };
  const gesture = (k, side, target, s, t) => {
    const p = k.root.position;
    R.tunjuk(k, t, s, { asal: [p.x, p.z], arah: k.root.rotation.y, target, s: side });
  };
  const activeStage = (name) => {
    Object.keys(STAGE).forEach((key) => { STAGE[key].root.visible = key === name; });
  };
  const reset = () => {
    Object.keys(STAGE).forEach((key) => { STAGE[key].root.visible = false; });
    for (const k of ALL) k.root.visible = false;
    STREET.lampLight.intensity = 0.0; STALL.lampLight.intensity = 0.0;
    KITCH.lampLight.intensity = 0.0; FENCE.lampLight.intensity = 0.0;
    SWITCH.light.intensity = 0.08; shopLight.intensity = 0.0; SENTER.visible = false;
  };
  const c = (cx, p0, p1, l0, l1, lens0, lens1) =>
    cam([cx + p0[0], p0[1], p0[2]], [cx + p1[0], p1[1], p1[2]],
      [cx + l0[0], l0[1], l0[2]], [cx + l1[0], l1[1], l1[2]], lens0, lens1, 0.1);
  const toward = (k, offset0, offset1, mm) => ikut((s, u) => {
    const h = kepala(k); return { p: h.clone().add(v3(...offset0).lerp(v3(...offset1), ss(u))), l: h.clone(), mm, gg: 0.1 };
  });

  const SHOT = [
    { t: 0, n: "Kampung mendadak gelap", w: "malam", m: "malam", lebar: true, teks: [[0, 4.3, "RAMALAN JONI"]], a(s, t) {
      activeStage("street"); STREET.lampLight.intensity = 0.03; STREET.lamp.material.emissiveIntensity = 0.08;
      place(joni, t, 0, 0.45, 0, "curiga"); place(rt, t, -1.65, 1.1, 0.25, "kaget", kepala(joni));
      place(neighbor, t, 1.7, 1.2, -0.35, "kaget", kepala(joni));
      R.siaga(joni, t, s, { asal: [0, 0.45], arah: 0, petunjuk: v3(0.3, 2.3, 0.8) });
      SENTER.visible = true; joni.root.updateMatrixWorld(true); SENTER.position.copy(joni.posisi("tanganR"));
      SENTER.quaternion.copy(joni.root.quaternion); SENTER.rotateX(P / 2);
    }, c: c(0, [-3.9, 2.1, 6.7], [-2.7, 1.8, 5.6], [0, 1.2, 0.1], [0, 1.15, 0.2], 27, 30) },
    { t: 4.5, n: "Teras rumah: tali di atap", w: "malam", m: "malam", lebar: true, a(s, t) {
      activeStage("rooftop"); UMBRELLA.pivot.rotation.z = -0.04; UMBRELLA.rope.rotation.z = 0.05;
      place(joni, t, 15.1, 0.2, 0, "licik", v3(16.9, 3.8, -2.6)); place(rt, t, 17.0, 0.8, P, "kalem", kepala(joni));
      R.meramal(joni, t, s, { asal: [15.1, 0.2], arah: 0, petunjuk: v3(16.9, 3.8, -2.6) });
      R.tahan(rt, t, s, { asal: [17.0, 0.8], arah: P });
    }, c: c(16, [3.7, 2.6, 7], [2.4, 2.0, 5.7], [0.2, 2.6, -1.6], [0.3, 2.7, -1.8], 28, 31) },
    { t: 9, n: "Payung jatuh karena talinya", w: "malam", m: "tegang", punch: 0.12, a(s, t) {
      activeStage("rooftop"); const fall = ss((s - 0.6) / 1.0);
      UMBRELLA.pivot.rotation.z = -0.08 - 0.9 * fall; UMBRELLA.pivot.position.y = 4.22 - 1.55 * fall;
      UMBRELLA.rope.rotation.z = 0.35 * Math.sin(s * 7); UMBRELLA.hook.position.y = 2.27 - 0.35 * fall;
      place(joni, t, 15.15, 0.2, 0, "senang"); place(rt, t, 17.1, 0.8, P, fall > 0.6 ? "kaget" : "kalem", kepala(joni));
      R.kaget(rt, t, s, { asal: [17.1, 0.8], arah: P, tunggu: 0.55, target: UMBRELLA.pivot.position.clone().add(v3(16, 0, 0)) });
      joni.lihat(UMBRELLA.pivot.position.clone().add(v3(16, 0, 0)));
    }, c: c(16, [2.4, 2.0, 5.8], [1.8, 1.8, 4.5], [1.1, 3.0, -2.4], [1.0, 2.3, -2.5], 30, 34) },
    { t: 13.5, n: "Warga mulai percaya", w: "malam", m: "malam", lebar: true, a(s, t) {
      activeStage("stall"); STALL.lampLight.intensity = 0.7;
      place(joni, t, 32, 0.4, 0, "licik"); place(ijah, t, 30.7, 1.0, 0.3, "curiga", kepala(joni));
      place(neighbor, t, 33.6, 1.2, -0.3, "kaget", kepala(joni)); place(child, t, 34.1, 1.9, -0.5, "senang", kepala(joni));
      R.meramal(joni, t, s, { asal: [32, 0.4], arah: 0, petunjuk: v3(33, 2.0, 0.2) });
      R.kaget(neighbor, t, s, { asal: [33.6, 1.2], arah: -0.3, tunggu: 0.75, target: kepala(joni) });
    }, c: c(32, [0.0, 1.8, 5.8], [0.6, 1.55, 5.1], [0.2, 1.1, 0.0], [0.2, 1.15, 0], 26, 29) },
    { t: 18, n: "Dapur: gorengan dan timer", w: "malam", m: "hangat", a(s, t) {
      activeStage("kitchen"); KITCH.lampLight.intensity = 0.9;
      KITCH.hand.rotation.z = -0.3 + Math.sin(s * 5) * 0.15;
      KITCH.oil.material.emissive = new T3.Color("#87420b"); KITCH.oil.material.emissiveIntensity = 0.12 + 0.12 * Math.abs(Math.sin(s * 8));
      place(ijah, t, 47.1, 0.55, 0.1, "senang"); place(joni, t, 49.1, 1.35, P, "curiga", KITCH.dial.position.clone().add(v3(48, 0, 0)));
      R.meramal(joni, t, s, { asal: [49.1, 1.35], arah: P, petunjuk: v3(50, 1.7, 0.5) });
    }, c: c(48, [3.4, 1.7, 5.2], [2.7, 1.5, 4.4], [0, 1.5, 0.25], [0.25, 1.5, 0.25], 29, 33) },
    { t: 22.5, n: "Tiga detik", w: "malam", m: "hangat", a(s, t) {
      activeStage("kitchen"); KITCH.lampLight.intensity = 0.75;
      const tick = Math.floor(s * 1.15) % 4; KITCH.hand.rotation.z = -0.1 - tick * (P / 2);
      KITCH.fritter.position.y = 1.03 + 0.08 * Math.sin(s * 9);
      place(ijah, t, 47.1, 0.55, 0.1, "senang"); place(joni, t, 49.0, 1.35, P, "senang");
      R.tunjuk(joni, t, s, { asal: [49.0, 1.35], arah: P, target: KITCH.fritter.position.clone().add(v3(48, 0, 0)), s: "R" });
    }, c: c(48, [1.2, 1.7, 3.2], [0.5, 1.35, 2.7], [2.0, 1.7, 0.35], [1.0, 1.5, 0.35], 34, 38) },
    { t: 27, n: "Pagar: kentongan dan remaja", w: "malam", m: "malam", lebar: true, a(s, t) {
      activeStage("fence"); FENCE.lampLight.intensity = 0.38;
      place(joni, t, 63.0, 0.35, 0, "curiga"); place(teen, t, 65.2, 0.95, P, "curiga", v3(64.4, 2.55, -1));
      place(rt, t, 66.2, 1.3, P, "kalem", kepala(joni)); gesture(teen, "L", v3(65, 1.0, 0.1), s, t);
      R.kaget(joni, t, s, { asal: [63.0, 0.35], arah: 0, tunggu: 0.5, target: v3(65, 1.0, 0.1) });
    }, c: c(64, [-2.9, 1.8, 6.4], [-2.2, 1.55, 5.2], [0, 1.1, -0.1], [0.3, 1.1, -0.2], 27, 30) },
    { t: 31.5, n: "Kentongan jatuh berurutan", w: "malam", m: "tegang", punch: 0.1, a(s, t) {
      activeStage("fence"); FENCE.lampLight.intensity = 0.5;
      FENCE.sticks.forEach((stick, i) => { const w = ss((s - 0.25 - i * 0.22) / 0.5); stick.rotation.z = P / 2 - w * 0.9; stick.position.y = -0.45 * w; });
      FENCE.loose.rotation.z = P / 2 - 0.8 * ss((s - 0.8) / 0.5); FENCE.loose.position.y = 0.5 - 0.7 * ss((s - 0.8) / 0.5);
      place(joni, t, 63.1, 0.35, 0, "senang"); place(teen, t, 65.2, 0.95, P, "kaget", kepala(joni)); place(rt, t, 66.2, 1.3, P, "kaget");
      R.kaget(joni, t, s, { asal: [63.1, 0.35], arah: 0, tunggu: 0.55, target: FENCE.loose.position.clone().add(v3(64, 0, 0)) });
      R.kaget(teen, t, s, { asal: [65.2, 0.95], arah: P, tunggu: 0.2, target: kepala(joni) });
      R.kaget(rt, t, s, { asal: [66.2, 1.3], arah: P, tunggu: 0.4, target: kepala(joni) });
    }, c: c(64, [-1.4, 1.8, 4.2], [-0.8, 1.55, 3.6], [0.4, 1.5, -1], [0.4, 1.0, -1], 32, 35) },
    { t: 36, n: "Warga melongo", w: "malam", m: "malam", lebar: true, a(s, t) {
      activeStage("street"); STREET.lampLight.intensity = 0.1;
      place(joni, t, 0.2, 0.45, 0, "licik"); place(rt, t, -1.6, 1.15, 0.35, "kaget", kepala(joni));
      place(neighbor, t, 1.5, 1.3, -0.3, "kaget", kepala(joni)); place(child, t, 2.1, 2.0, -0.4, "senang", kepala(joni));
      gesture(joni, "R", v3(0.8, 2.1, 0.4), s, t);
      R.kaget(rt, t, s, { asal: [-1.6, 1.15], arah: 0.35, tunggu: 0.35, target: kepala(joni) });
    }, c: c(0, [-3.2, 2.0, 6.4], [-2.4, 1.65, 5.6], [0.2, 1.15, 0.2], [0.2, 1.15, 0.2], 26, 29) },
    { t: 40.5, n: "Atap: RT memeriksa tali", w: "malam", m: "tegang", a(s, t) {
      activeStage("rooftop"); UMBRELLA.pivot.rotation.z = -0.98; UMBRELLA.pivot.position.y = 2.67;
      UMBRELLA.rope.rotation.z = 0.05;
      place(rt, t, 17.2, 0.8, P, "curiga"); place(joni, t, 15.1, 0.2, 0, "kaget", kepala(rt));
      gesture(rt, "R", v3(16.7, 2.9, -2.6), s, t);
      R.kaget(joni, t, s, { asal: [15.1, 0.2], arah: 0, tunggu: 0.25, target: kepala(rt) });
    }, c: c(16, [3.3, 2.8, 5.4], [2.2, 2.0, 4.7], [1.0, 2.8, -2.3], [0.6, 2.4, -2.4], 29, 33) },
    { t: 45, n: "Saklar di ruang belakang", w: "malam", m: "malam", a(s, t) {
      activeStage("switchroom"); SWITCH.light.intensity = 0.12;
      SWITCH.lever.rotation.z = -0.48 + 0.78 * ss((s - 1.0) / 0.45);
      SWITCH.knob.position.x = 0.42 * ss((s - 1.0) / 0.45);
      place(joni, t, 79.0, 0.45, P, "curiga"); place(rt, t, 81.1, 0.9, P, "kaget", kepala(joni));
      R.tarik(joni, t, s, { asal: [79.0, 0.45], arah: P, target: v3(80.0, 1.9, -3.32) });
      R.tahan(rt, t, s, { asal: [81.1, 0.9], arah: P });
    }, c: c(80, [2.8, 1.9, 5.0], [2.0, 1.6, 4.3], [0, 1.7, -3.2], [0, 1.7, -3.2], 30, 34) },
    { t: 49.5, n: "Lampu kampung menyala", w: "malam", m: "sorot", punch: 0.08, lebar: true, a(s, t) {
      activeStage("street"); STREET.lampLight.intensity = 1.2; STREET.lamp.material.emissiveIntensity = 2.2;
      place(joni, t, 0, 0.45, 0, "senang"); place(rt, t, -1.65, 1.1, 0.25, "kaget", kepala(joni));
      place(neighbor, t, 1.7, 1.2, -0.35, "senang", kepala(joni));
      R.kaget(rt, t, s, { asal: [-1.65, 1.1], arah: 0.25, tunggu: 0.15, target: kepala(joni) });
      R.kaget(neighbor, t, s, { asal: [1.7, 1.2], arah: -0.35, tunggu: 0.3, target: kepala(joni) });
      R.tahan(joni, t, s, { asal: [0, 0.45], arah: 0 });
    }, c: c(0, [-3.6, 2.3, 6.6], [-2.6, 1.8, 5.4], [0, 1.1, 0.2], [0, 1.15, 0.2], 27, 30) },
    { t: 54, n: "Bukti timer di dapur", w: "malam", m: "hangat", a(s, t) {
      activeStage("kitchen"); KITCH.lampLight.intensity = 0.7;
      KITCH.hand.rotation.z = -P / 2 * ss(s / 1.1); KITCH.fritter.position.y = 1.0 + 0.12 * ss(s / 0.7);
      place(ijah, t, 47.1, 0.55, 0.1, "senang"); place(joni, t, 49.2, 1.3, P, "licik");
      joni.lihat(KITCH.dial.position.clone().add(v3(48, 0, 0)));
    }, c: c(48, [2.8, 1.7, 4.1], [1.6, 1.55, 3.5], [1.7, 1.3, 0.4], [2.0, 1.55, 0.35], 32, 37) },
    { t: 58.5, n: "Petunjuk tali di pagar", w: "malam", m: "tegang", a(s, t) {
      activeStage("fence"); FENCE.lampLight.intensity = 0.5;
      FENCE.sticks.forEach((stick, i) => { const w = ss((s - 0.4 - i * 0.15) / 0.55); stick.rotation.z = P / 2 - w * 0.8; });
      place(teen, t, 65.2, 0.95, P, "kaget"); place(joni, t, 63.0, 0.35, 0, "licik");
      gesture(joni, "L", v3(65.0, 2.5, -1), s, t);
    }, c: c(64, [2.2, 1.7, 4.0], [1.4, 1.35, 3.3], [0.4, 1.4, -0.8], [0.2, 1.1, -0.8], 34, 38) },
    { t: 63, n: "Ternyata Joni menyiapkan petunjuk", w: "malam", m: "sorot", a(s, t) {
      activeStage("switchroom"); SWITCH.light.intensity = 0.55;
      SWITCH.lever.rotation.z = 0.3; SWITCH.knob.position.x = 0.42;
      place(joni, t, 79.0, 0.45, P, "licik"); place(rt, t, 81.1, 0.9, P, "curiga", kepala(joni));
      gesture(joni, "R", v3(80.3, 2.0, -3.1), s, t); joni.st.mulutTambah = 0.08 * Math.abs(Math.sin(s * 4));
    }, c: c(80, [2.0, 1.8, 4.3], [1.0, 1.5, 3.6], [0.2, 1.75, -3.0], [0.2, 1.65, -3.0], 29, 33) },
    { t: 67.5, n: "Warga menghubungkan kejadian", w: "malam", m: "malam", lebar: true, a(s, t) {
      activeStage("street"); STREET.lampLight.intensity = 0.95; STREET.lamp.material.emissiveIntensity = 1.8;
      place(rt, t, -1.6, 1.15, 0.35, "curiga"); place(neighbor, t, 1.5, 1.3, -0.3, "senang");
      place(joni, t, 0.1, 0.45, 0, "senang", kepala(rt)); gesture(rt, "L", v3(0.1, 1.4, 0.4), s, t);
    }, c: c(0, [-4.2, 2.8, 7.2], [-3.2, 2.2, 6.1], [0, 1.15, 0.1], [0, 1.2, 0.1], 24, 27) },
    { t: 72, n: "Joni masuk warung", w: "malam", m: "hangat", a(s, t) {
      activeStage("shop"); shopLight.intensity = 0.95; COFFEE.rotation.z = Math.sin(s * 2) * 0.05; coffeeTop.rotation.z = COFFEE.rotation.z;
      place(joni, t, 98.8, 3.0, 0, "senang");
      gesture(joni, "R", v3(96.0, 1.1, 0.35), s, t);
    }, c: c(96, [4.1, 2.0, 6.0], [3.3, 1.8, 5.5], [2.8, 1.2, 2.8], [2.8, 1.2, 2.8], 28, 31) },
    { t: 76.5, n: "Besok lampu mati lagi?", w: "malam", m: "tegang", a(s, t) {
      activeStage("shop"); shopLight.intensity = 0.85;
      place(joni, t, 95.1, -0.65, 0, "curiga"); place(rt, t, 97.0, 0.9, 0, "kaget", kepala(joni));
      joni.st.mulutTambah = s < 2.5 ? 0.12 * Math.abs(Math.sin(s * 6)) : 0;
      rt.lihat(kepala(joni));
    }, c: toward(rt, [0.65, 0.0, 1.5], [0.42, -0.02, 1.2], 32) },
    { t: 81, n: "Tagihan belum dibayar", w: "malam", m: "malam", a(s, t) {
      activeStage("switchroom"); SWITCH.light.intensity = 0.18;
      place(joni, t, 79.0, 0.45, P, "datar"); place(rt, t, 81.1, 0.9, P, "kalem", kepala(joni));
      SWITCH.meter.material.map.needsUpdate = true;
      gesture(joni, "R", v3(80.0, 0.9, -3.0), s, t);
    }, c: c(80, [2.3, 1.75, 4.4], [1.7, 1.45, 3.8], [0.1, 1.15, -3.1], [0.1, 1.05, -3.1], 31, 35) },
    { t: 85.5, n: "Punchline dan ajakan komentar", w: "malam", m: "sorot", lebar: true, teks: [[0, 4.2, "SIAPA YANG PALING TAHU?"]], a(s, t) {
      activeStage("street"); STREET.lampLight.intensity = 1.1; STREET.lamp.material.emissiveIntensity = 2.0;
      place(joni, t, 0, 0.45, 0, "senang"); gesture(joni, "R", CAM(), s, t);
    }, c: c(0, [-2.9, 1.8, 5.8], [-2.0, 1.65, 4.8], [0, 1.15, 0.1], [0, 1.15, 0.15], 29, 32) }
  ];

  const DUR = 90;
  const GRADE = {
    malam: { sat: 0.9, kon: 1.12, suhu: -0.06, exp: 0.84, vig: 0.34 },
    hangat: { sat: 1.06, kon: 1.05, suhu: 0.12, exp: 1.02, vig: 0.24 },
    tegang: { sat: 0.84, kon: 1.13, suhu: -0.08, exp: 0.86, vig: 0.4 },
    sorot: { sat: 1.04, kon: 1.09, suhu: 0.05, exp: 1.0, vig: 0.26 }
  };
  const EFEK = [
    { t: 10.1, d: 0.9, jenis: "ledak", teks: "PLOK!", di: () => UMBRELLA.pivot.position.clone().add(v3(16, 0, 0)), geser: [0, -0.06], besar: 0.09 },
    { t: 33.0, d: 0.85, jenis: "ledak", teks: "DUNG!", di: () => FENCE.loose.position.clone().add(v3(64, 0, 0)), geser: [0, -0.05], besar: 0.1 },
    { t: 49.5, d: 0.75, jenis: "garis", warna: EfekKomik.WARNA.kuning },
    { t: 82.1, d: 0.9, jenis: "ledak", teks: "TAGIHAN!", di: () => v3(80, 1.0, -3.0), geser: [0.22, -0.12], besar: 0.085 }
  ];
  K.mulai({
    nama: "KontenBaru", DUR, SHOT, GRADE, KATA: [], BENDA: [], env: ["malam"],
    EFEK, flash: [[49.5, 0.16]],
    reset(t) { reset(); if (KAMPUNG.update) KAMPUNG.update(t); },
    setelahAksi(t) { if (KAMPUNG.update) KAMPUNG.update(t); }
  });
})();
