// ==========================================================================
// KARAKTER 3D MANDIRI — rig 3D yang sama dengan seri Kapal Bajak Laut (episode1-visual.js),
// dipisahkan agar bisa dipakai konten lain tanpa mesin kapal (ship/scene2).
// Butuh: three.min.js + episode1-karakter-rig.js (EjooverseCharacter). Dipakai: window.Karakter3D({ outfit, scale })
// Kostum baru cukup ditambahkan ke EjooverseCharacter.OUTFITS (SVG badan, penutup kepala, atribut).
// Kode inti DISALIN dari episode1-visual.js baris 31-177 (jangan diubah di sini tanpa menyamakan di sana).
// ==========================================================================
(() => {
  "use strict";
  if (typeof THREE === "undefined" || typeof EjooverseCharacter === "undefined") { console.error("Karakter3D: THREE / EjooverseCharacter belum dimuat"); return; }
  const T3 = THREE, V = T3.Vector3, E = EjooverseCharacter, PI = Math.PI;
  const S = .01, G = 128;
  const BLK = new T3.MeshBasicMaterial({ color: new T3.Color(0x141414).convertSRGBToLinear() });
  const texFrom = (c) => { const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 4; return t; };
  const rast = (inner, x, y, w, h, px) => new Promise((res) => {
    const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${px}" height="${Math.round(px * h / w)}">${inner}</svg>`;
    const im = new Image();
    im.onload = () => { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; c.getContext("2d").drawImage(im, 0, 0); res(c); };
    im.onerror = () => res(null);
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
  });
  const uvMap = (g, fx) => { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const a = fx(p.getX(i) / S, p.getY(i) / S); uv.setXY(i, a[0], a[1]); } uv.needsUpdate = true; return g; };
  const decal = (side) => new T3.MeshLambertMaterial({ transparent: true, alphaTest: .04, side: side || T3.FrontSide });
  const setTex = (m, c) => { if (!c) return; if (m.map) m.map.dispose(); m.map = texFrom(c); m.needsUpdate = true; };
  const ARM = /<path d="M\s*(-?[\d.]+)\s+(-?[\d.]+)\s+Q\s*(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)"\s+stroke="#141414"\s+stroke-width="5\.5"[^>]*\/>/g;
  const HND = /<circle cx="(-?[\d.]+)"\s+cy="(-?[\d.]+)"\s+r="6(?:\.5)?"\s+fill="#141414"\s*\/>/g;
  const parseArms = (s) => { const arms = [], hands = []; const rest = s.replace(ARM, (m, ...a) => { arms.push(a.slice(0, 6).map(Number)); return ""; }).replace(HND, (m, x, y) => { hands.push([+x, +y]); return ""; }); return { arms, hands, rest }; };
  const kill = (o) => o.traverse((n) => { if (n.geometry) n.geometry.dispose(); });
  const PUCAT = new T3.Color(0xdcebe6).convertSRGBToLinear(), tmpC = new T3.Color();

  function Karakter3D(opt) {
    const st = { e: "kalem", p: "idle", m: "napas", b: "", bk: "", f: "", tE: 0, fT: performance.now() / 1000, pucat: 0, talk: false, nohat: false, mulut: -1 };
    const root = new T3.Group(), ch = new T3.Group(); root.add(ch); root.scale.setScalar(opt.scale || .95);
    const Pt = (x, y, z = 0) => new V(x * S, (G - y) * S, z * S);
    const tube = (pts, r, m) => new T3.Mesh(new T3.TubeGeometry(new T3.QuadraticBezierCurve3(pts[0], pts[1], pts[2]), 14, r * S, 6), m);
    const addTube = (pts, m, r) => { const o = tube(pts, r, m); ch.add(o); return o; };
    let K = {}, ver = 0, tPropLast = -9;

    function build() {
      while (ch.children.length) { const c = ch.children[0]; ch.remove(c); kill(c); }
      const o = E.OUTFITS[opt.outfit], w = o.bodyWidth, h = o.bodyHeight, ww = o.waistWidth || w;
      const legLen = o.legLength || (G - h), neck = o.neck == null ? 8 : o.neck;
      const skin = o.skin || "#FFFFFF", shoe = o.shoe || "#141414", limb = o.limbColor || null;
      const D = Math.max(10, Math.min(w, 60) * .42), headY = -(44 + neck) + 4, hipX = Math.max(10, ww * .26);
      K = { o, w, h, ww, legLen, neck, D, headY, hipX, ver: ++ver, faceKey: "", propKey: "", propBusy: false };
      const X0 = -w / 2 - 45, Wt = w + 90, Y0 = -10, Hh = h + 20;
      const bm = decal(T3.FrontSide);
      const bg = uvMap(new T3.SphereGeometry(w / 2 * .98 * S, 32, 24), (x, y) => [(x - X0) / Wt, 1 - ((h / 2 - y) - Y0) / Hh]);
      bg.scale(1, h / w * .98, D / (w / 2 * .98));
      uvMap(bg, (x, y) => [(x - X0) / Wt, 1 - ((h / 2 - y / (h / w * .98)) - Y0) / Hh]);
      K.bodyG = new T3.Group(); ch.add(K.bodyG);
      const bmesh = new T3.Mesh(bg, bm); bm.side = T3.DoubleSide; K.bodyG.add(bmesh);
      const slab = new T3.Mesh(new T3.PlaneGeometry(Wt * S, Hh * S), bm); slab.position.set((X0 + Wt / 2) * S, -(Y0 + Hh / 2 - h / 2) * S, 0); K.bodyG.add(slab);
      K.neckM = new T3.Mesh(new T3.CylinderGeometry(3.5 * S, 3.5 * S, (neck + 6) * S, 8), BLK); ch.add(K.neckM);
      const hp = new T3.Group(); ch.add(hp); K.hp = hp; const hc = new T3.Group(); hc.position.y = 40 * S; hp.add(hc); K.hc = hc;
      K.headCol = new T3.MeshLambertMaterial(); K.headCol.color.set(o.headFill || "#FFFFFF").convertSRGBToLinear();
      hc.add(new T3.Mesh(new T3.SphereGeometry(44 * S, 48, 32), K.headCol));
      hc.add(new T3.Mesh(new T3.SphereGeometry(44 * S * 1.055, 32, 24), new T3.MeshBasicMaterial({ color: new T3.Color(0x141414).convertSRGBToLinear(), side: T3.BackSide })));
      const hu = (x, y) => [(x + 70) / 140, (y + 70) / 140];
      K.faceMat = decal(); K.backMat = decal(); K.gearMat = decal(T3.DoubleSide);
      hc.add(new T3.Mesh(uvMap(new T3.SphereGeometry(44.6 * S, 48, 32, 0, PI), hu), K.faceMat));
      hc.add(new T3.Mesh(uvMap(new T3.SphereGeometry(44.6 * S, 48, 32, PI, PI), hu), K.backMat));
      hc.add(new T3.Mesh(new T3.PlaneGeometry(140 * S, 140 * S), K.gearMat));
      K.legs = [0, 1].map(() => ({ tube: null, shoe: new T3.Mesh(new T3.SphereGeometry(8 * S, 16, 12), new T3.MeshLambertMaterial({ color: new T3.Color(o.barefoot ? skin : shoe).convertSRGBToLinear() })) }));
      K.legs.forEach((l) => { l.shoe.scale.set(.9, .6, 1.7); ch.add(l.shoe); });
      K.legMat = o.barefoot ? new T3.MeshLambertMaterial({ color: new T3.Color(skin).convertSRGBToLinear() }) : BLK;
      K.armMat = limb ? new T3.MeshLambertMaterial({ color: new T3.Color(limb).convertSRGBToLinear() }) : BLK;
      K.hands = [0, 1, 2].map(() => { const m = new T3.Mesh(new T3.SphereGeometry(6.5 * S, 14, 10), K.armMat); m.visible = false; ch.add(m); return m; });
      K.armMeshes = [];
      K.propMat = decal(T3.DoubleSide); K.propMesh = new T3.Mesh(new T3.PlaneGeometry(220 * S, 220 * S), K.propMat);
      K.propMesh.position.set(0, 0, (D + 12) * S); K.propMesh.visible = false; ch.add(K.propMesh);
      const at = (o.atributBawaan || []).filter((k) => E.ATRIBUT[k] && E.ATRIBUT[k].lapis === "badan").map((k) => E.ATRIBUT[k].render(w, h)).join("");
      let inner = ""; try { inner = o.renderBody(w, h, o, 0, "napas", 1) + at; } catch (e) {}
      const v = K.ver; rast(inner, X0, Y0, Wt, Hh, 640).then((c) => { if (v === K.ver) setTex(bm, c); });
    }

    function faceTex(blink, mouth = 0) {
      const o = K.o, ex = E.EXPRESSIONS[st.e], reda = ex.reda && !st.mb && st.tE >= (ex.lamaMelotot || .5);
      const key = st.e + blink + reda + "m" + mouth + (st.nohat ? "h" : ""); if (key === K.faceKey) return; K.faceKey = key;
      const ats = (o.atributBawaan || []).map((k) => E.ATRIBUT[k]).filter(Boolean);
      const A = (l) => ats.filter((a) => a.lapis === l).map((a) => a.render()).join("");
      let face = reda ? ex.reda(blink) : ex.renderFace(blink);
      if (mouth > 0) { const hf = o.headFill || "#FFFFFF", ry = [0, 2.5, 5, 7.5][mouth];
        face += `<ellipse cx="0" cy="15" rx="14" ry="${ry + 3.5}" fill="${hf}"/><ellipse cx="0" cy="16" rx="8.5" ry="${ry}" fill="#141414"/>` + (mouth > 1 ? `<ellipse cx="0" cy="${16 + ry * .5}" rx="5" ry="${ry * .4}" fill="#d8667a"/>` : ""); }
      let gear = ""; try { gear = st.nohat ? "" : o.renderHeadGear(.3, "napas", 1); } catch (e) {}
      let back = ""; try { back = o.renderHairBack ? o.renderHairBack(.3, "napas", 1) : ""; } catch (e) {}
      const v = K.ver, k = key;
      rast(A("bawahWajah") + face + gear + A("kepala"), -70, -70, 140, 140, 512).then((c) => { if (v === K.ver && k === K.faceKey) { setTex(K.faceMat, c); setTex(K.gearMat, c); } });
      rast(back, -70, -70, 140, 140, 384).then((c) => { if (v === K.ver) setTex(K.backMat, c); });
    }

    function update(t, dt) {
      const { o, w, h, legLen, D, headY, hipX, neck } = K, m = st.m;
      const walking = m === "jalan" || m === "lari", run = m === "lari", float = m === "melayang" || o.alwaysFloat;
      const ph = t * PI * 2 * (run ? 1.7 : 1), stride = run ? Math.min(28, legLen * .3) : Math.min(18, legLen * .2), lift = run ? Math.min(24, legLen * .24) : Math.min(14, legLen * .14);
      const hop = m === "lompat" ? Math.abs(Math.sin(t * 5)) * 22 : m === "joget" ? Math.abs(Math.sin(t * 4)) * 8 : 0, hover = float ? 24 + Math.sin(t * 2) * 6 : 0;
      const bob = walking ? -(1 - Math.abs(Math.sin(ph))) * (run ? 7 : 3.5) : 0, breathe = walking || float ? 0 : Math.sin(t * 3.2) * 2.5;
      const shake = m === "getar_marah" ? Math.sin(t * 35) * 2.5 : 0;
      const crouch = m === "lompat" ? (1 - Math.min(1, Math.abs(Math.sin(t * 5)) * 3)) * 6 : 0;
      const sit = m === "duduk" ? Math.max(0, legLen - (st.kursi || 45)) : 0, bodyTop = G - legLen - h + bob + crouch + sit, lean = run ? 10 : walking ? 3 : 0;
      ch.position.set(shake * S, (hover + hop) * S, 0); ch.rotation.y = m === "joget" ? Math.sin(t * 4) * .45 : 0;
      K.bodyG.position.copy(Pt(0, bodyTop + breathe + h / 2)); K.bodyG.rotation.x = lean * PI / 180;
      st.tE += dt;
      const ex = E.EXPRESSIONS[st.e], b = ex.kepala || {}, pg = 1 - Math.exp(-st.tE * 9) * Math.cos(st.tE * 22);
      const sx = 1 + ((b.sx || 1) - 1) * pg, sy = 1 + ((b.sy || 1) - 1) * pg, hy = bodyTop + breathe + headY;
      K.hp.position.copy(Pt(0, hy + 40, lean * .5)); K.hp.rotation.z = -((b.miring || 0) * pg) * PI / 180;
      // Bicara: kepala mengangguk-angguk ritmis (deterministik dari waktu) sebagai pengganti lip-sync
      const tk = st.talk ? Math.abs(Math.sin(t * 11)) : 0;
      K.hc.position.set(0, (40 - tk * 1.2) * S, 0); K.hc.scale.set(sx * (1 + tk * .018), sy * (1 - tk * .05), sx);
      K.hp.rotation.x = st.talk ? Math.sin(t * 5.5) * .05 : 0;
      K.neckM.position.copy(Pt(0, bodyTop + breathe - neck / 2));
      { const q = Math.floor(t * 9), rr = Math.abs(Math.sin(q * 12.9898 + 1.7) * 43758.5453) % 1, lv = rr < .15 ? 0 : rr < .45 ? 1 : rr < .8 ? 2 : 3;
        faceTex((t % 3.4) > 3.22 ? 1 : 0, st.talk ? (st.mulut >= 0 ? st.mulut : lv) : 0); }
      tmpC.set(ex.tint || o.headFill || "#FFFFFF").convertSRGBToLinear().lerp(PUCAT, st.pucat); K.headCol.color.copy(tmpC);
      const hipY = bodyTop + h - 4;
      [-1, 1].forEach((sd, i) => {
        const L = K.legs[i]; if (L.tube) { ch.remove(L.tube); kill(L.tube); }
        const ph2 = ph + (sd > 0 ? 0 : PI);
        const fz = walking ? Math.sin(ph2) * stride : float ? Math.sin(t * 2 + i * 1.6) * 3 : 0, lf = walking ? Math.max(0, Math.cos(ph2)) * lift : (m === "lompat" ? hop * .45 : 0);
        const fy = G - lf, kneeZ = 8 + lf * .6;
        if (m === "duduk") { const kz = Math.min(legLen * .5, 30); L.tube = addTube([Pt(sd * hipX, hipY, 0), Pt(sd * (hipX + 2), hipY + 2, kz), Pt(sd * (hipX + 2), G - 3, kz + 2)], K.legMat, o.barefoot ? 3.6 : 2.75); L.shoe.position.copy(Pt(sd * (hipX + 2), G - 4, kz + 8)); L.shoe.rotation.x = 0; return; }
        L.tube = addTube([Pt(sd * hipX, hipY, 0), Pt(sd * (hipX + 4), (hipY + fy) / 2, kneeZ + fz * .5), Pt(sd * (hipX + 2), fy - 3, fz)], K.legMat, o.barefoot ? 3.6 : 2.75);
        L.shoe.position.copy(Pt(sd * (hipX + 2), fy - 4, fz + 6)); L.shoe.rotation.x = -lf * .02;
      });
      const ps = E.ARM_POSES[st.p] || E.ARM_POSES.idle, ao = o.armOffset || { x: 0, y: 0 }; let pr = { arms: [], hands: [], rest: "" };
      try { pr = parseArms(ps.render(w + 2 * ao.x, t, walking ? Math.sin(ph) * (run ? 18 : 10) : 0, { dir: 1, pegang: st.b || undefined, pegangKiri: st.bk || undefined })); } catch (e) {}
      K.armMeshes.forEach((a) => { ch.remove(a); kill(a); }); K.armMeshes = [];
      const zf = (x) => { const q = Math.max(0, 1 - (x / (w / 2)) ** 2); return D * Math.sqrt(q) + 5; };
      pr.arms.forEach((a) => { const y0 = bodyTop + breathe + ao.y, pt = (x, y) => Pt(x, y0 + y, zf(x)); K.armMeshes.push(addTube([pt(a[0], a[1]), pt(a[2], a[3]), pt(a[4], a[5])], K.armMat, 2.75)); });
      K.hands.forEach((hm, i) => { const hd = pr.hands[i]; hm.visible = !!hd; if (hd) hm.position.copy(Pt(hd[0], bodyTop + breathe + ao.y + hd[1], zf(hd[0]) + 2)); });
      if (opt.lite && !st.b) return;      // kru "lite" tidak menggambar properti, kecuali sedang memegang senjata
      const anNow = pr.hands.length ? [pr.hands.reduce((s, q) => s + q[0], 0) / pr.hands.length, pr.hands.reduce((s, q) => s + q[1], 0) / pr.hands.length] : [0, 0];
      const hasProp = /<(path|rect|circle|ellipse|polygon|line|g\s)/.test(pr.rest);
      const PH = ps.propTinggi || 220;
      if (!K.propBusy && Math.abs(t - tPropLast) > (ps.halus ? .025 : .09) && (hasProp || st.f)) {
        let ov = ""; try { ov = o.renderOverArms ? o.renderOverArms(w, h, o, t, "napas", 1) : ""; } catch (e) {}
        const tA = (performance.now() / 1000 - st.fT) % 2.2;
        const fx = st.f && E.EFEK[st.f] ? (() => { const e = E.EFEK[st.f]; let s = ""; try { s = e.render(tA, w, 0, tA); } catch (x) {} return e.lapis === "kepala" ? `<g transform="translate(0,${headY})">${s}</g>` : e.lapis === "lantai" ? `<g transform="translate(0,${G - bodyTop})">${s}</g>` : s; })() : "";
        const inner = `<g transform="translate(0,${ao.y})">${pr.rest}</g>` + ov + fx, bs = (G - (bodyTop + breathe) - (PH / 2 - 70)) * S, v = K.ver, phNow = PH;
        tPropLast = t; K.propBusy = true;
        rast(inner, -110, -70, 220, PH, 384).then((c) => { K.propBusy = false; if (v === K.ver) { setTex(K.propMat, c); K.dispAn = anNow; K.dispBase = bs; K.propMesh.scale.y = phNow / 220; } });
      }
      K.propMesh.visible = (hasProp || !!st.f) && !!K.propMat.map;
      if (K.dispAn) K.propMesh.position.set((anNow[0] - K.dispAn[0]) * S, K.dispBase - (anNow[1] - K.dispAn[1]) * S, (D + 7) * S);
    }

    build();
    return {
      obj: root, head: () => K.hc, st, kaki: () => K.legLen, tangan: () => (K.hands || []).filter((m) => m.visible),
      set(s) {
        if (s.e && s.e !== st.e) { st.e = s.e; st.tE = 0; }
        ["p", "m", "b", "bk", "kursi"].forEach((k) => { if (s[k] !== undefined) st[k] = s[k]; });
        if (s.f !== undefined && s.f !== st.f) { st.f = s.f; st.fT = performance.now() / 1000; }
        if (s.pucat !== undefined) st.pucat = s.pucat;
        if (s.talk !== undefined) st.talk = !!s.talk;
        st.mulut = s.mulut !== undefined ? s.mulut : -1;
        if (s.nohat !== undefined) st.nohat = !!s.nohat;
        st.mb = !!s.mb;
      },
      update
    };
  }

  window.Karakter3D = Karakter3D;
})();
