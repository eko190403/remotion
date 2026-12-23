/* JEDA "NOL KILL": memetakan waktu video -> waktu adegan. Pembuka di depan, lalu tiap momen penyiar gerak melambat dan narasi berhenti. window.NolFinal = yang DIRENDER; window.NolKill = waktu mentah (untuk cek). */
(() => {
  "use strict";
  NK.mulai(); const Q = window.WAKTU_NOL, A = window.NolKill, I = Q.intro, V = (r) => I + r + Q.jeda.reduce((a, j) => a + (r > j.c ? j.h : 0), 0), DUR = V(Q.dasar), TITIK = [[I, 0]];
  Q.jeda.forEach((j) => { TITIK.push([V(j.a), j.a]); j.k.forEach(([d, r]) => TITIK.push([V(j.c) + d, r])); TITIK.push([V(j.b), j.b]); }); TITIK.push([DUR, Q.dasar]);
  const mentah = (T) => { if (T < I) return Q.dasar + T; let i = 1; while (i < TITIK.length - 1 && T > TITIK[i][0]) i++; const [a, b] = [TITIK[i - 1], TITIK[i]]; return Math.min(Q.dasar - 0.001, a[1] + (b[1] - a[1]) * (T - a[0]) / (b[0] - a[0])); };
  const TEKS = { legendary: ["LEGENDARY!", "b", 22], turret: ["TURRET DESTROYED!", "b", 13], slain: ["YOU HAVE BEEN SLAIN!", "m", 11], double: ["DOUBLE KILL!", "m", 17], triple: ["TRIPLE KILL!", "m", 17], shutdown: ["SHUT DOWN!", "m", 31], victory: ["VICTORY!", "v", 13] }, SPD = []; Q.jeda.forEach((j) => j.p.forEach(([n, d], i) => SPD.push([V(j.c) + d, i + 1 < j.p.length ? V(j.c) + j.p[i + 1][1] : V(j.c) + j.h + 0.05, ...TEKS[n]])));
  const update = (T) => { T = Math.max(0, Math.min(DUR - 0.001, T)); const r = mentah(T); A.update(r); NK.pembuka(r); NK.spanduk(T, SPD); const j = T >= I && Q.jeda.some((q) => T > V(q.c) && T < V(q.c) + q.h); document.querySelectorAll(".ov.sub").forEach((e) => (e.style.visibility = j ? "hidden" : "visible")); const tm = document.getElementById("time"); if (tm) tm.textContent = T.toFixed(2) + " / " + DUR.toFixed(1); };
  const vo = document.getElementById("vo"), sk = document.getElementById("seek"), bt = document.getElementById("play"); sk.max = DUR; bt.onclick = () => { vo.paused ? vo.play() : vo.pause(); bt.textContent = vo.paused ? "▶ Putar" : "❚❚ Jeda"; }; sk.oninput = () => { vo.currentTime = +sk.value; update(+sk.value); };
  (function loop() { requestAnimationFrame(loop); if (!vo.paused) { sk.value = vo.currentTime; update(vo.currentTime); } })();
  window.NolFinal = { update, render: update, DUR, V, mentah, SHOT: Q.jeda.map((j, i) => ({ t0: V(j.c) - 0.3, d: j.h + 0.6, n: "jeda " + j.p[0][0] })).concat([{ t0: 0, d: I + 0.3, n: "pembuka" }]), camera: A.camera, scene: A.scene }; update(0);
})();
