// Genera desde timing.json:
//   assets/timing.js           → window.T (palabras, frases, escenas y búsqueda de anclas)
//   compositions/subtitulos.html → pastillas de subtítulos (una por frase), con E1 y E2
// Uso: node tools/gen.mjs [--hasta <segundos>]
import { readFileSync, writeFileSync } from "node:fs";

const timing = JSON.parse(readFileSync(new URL("../timing.json", import.meta.url)));
const arg = process.argv.indexOf("--hasta");
const HASTA = arg > 0 ? Number(process.argv[arg + 1]) : timing.duracion;

// ---------- timing.js ----------
const slim = {
  duracion: timing.duracion,
  escenas: timing.escenas.map((e) => ({ n: e.n, start: e.start, end: e.end })),
  w: timing.palabras.map((w) => [w.text, w.start, w.end, w.frase, w.escena]),
};
writeFileSync(
  new URL("../assets/timing.js", import.meta.url),
  `/* Generado por tools/gen.mjs desde timing.json. No editar a mano. */
(function () {
  const D = ${JSON.stringify(slim)};
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").replace(/[¿?¡!.,:;…]/g, "");
  // T.at("dos toques", 2) → inicio absoluto de la primera aparición de esa secuencia en la escena 2
  function find(frase, escena) {
    const q = frase.split(/\\s+/).map(norm);
    for (let i = 0; i < D.w.length; i++) {
      if (escena && D.w[i][4] !== escena) continue;
      let ok = true;
      for (let k = 0; k < q.length; k++) if (!D.w[i + k] || norm(D.w[i + k][0]) !== q[k]) { ok = false; break; }
      if (ok) return { start: D.w[i][1], end: D.w[i + q.length - 1][2] };
    }
    throw new Error("Ancla no encontrada: " + frase);
  }
  window.T = {
    D,
    escena: (n) => D.escenas[n - 1],
    at: (frase, n) => find(frase, n).start,
    fin: (frase, n) => find(frase, n).end,
    // tiempo local de la escena n
    loc: (frase, n) => find(frase, n).start - D.escenas[n - 1].start,
    locFin: (frase, n) => find(frase, n).end - D.escenas[n - 1].start,
  };
})();
`,
);

// ---------- subtitulos.html ----------
// Palabras clave (E2) por escena, y las que suben a título (E11)
const CLAVE = {
  1: ["suscripciones", "no usas"],
  2: ["dos toques", "no aparece", "patrones oscuros"],
  3: ["empujan", "neutral", "pequeño y gris", "más pantallas", "cuenta regresiva", "enredada"],
  4: ["26 países", "642 comercios", "3 de cada 4"],
  5: ["¿Funcionan?", "casi 2.000", "un solo toque", "11%", "más pantallas", "42%", "mismo servicio", "difícil"],
  6: ["optimistas", "casi diez", "unas cuatro"],
  7: ["¿Y aquí?", "canal digital", "retenciones", "frustración", "sospecha"],
  8: ["lo que te llevas", "reconocerlos", "solo", "mes pasado", "extracto", "hoy", "constancia"],
  9: ["entenderlo a fondo", "probarlo", "lista de salida", "Umbral"],
};
const TITULO = { 2: ["patrones oscuros"], 5: ["¿Funcionan?", "mismo servicio"], 7: ["¿Y aquí?"], 8: ["lo que te llevas"], 9: ["Umbral"] };
// Escena 1: el gancho grande hace de subtítulo; la pastilla empieza en la escena 2
const SIN_PASTILLA = new Set([1]);

const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[¿?¡!.,:;…]/g, "");
const W = timing.palabras;
const groups = [];
const frases = timing.frases.filter((f) => !SIN_PASTILLA.has(f.escena) && f.start < HASTA && f.palabras.some((i) => !W[i].noEnAudio));
frases.forEach((f, gi) => {
  const ws = f.palabras.map((i) => W[i]).filter((w) => !w.noEnAudio);
  if (!ws.length) return;
  const marks = ws.map(() => ({ hl: false, sube: false }));
  const mark = (lista, key) => {
    for (const k of lista || []) {
      const q = k.split(/\s+/).map(norm);
      for (let i = 0; i + q.length <= ws.length; i++) {
        if (q.every((t, j) => norm(ws[i + j].text) === t)) for (let j = 0; j < q.length; j++) marks[i + j][key] = true;
      }
    }
  };
  mark(CLAVE[f.escena], "hl");
  mark(TITULO[f.escena], "sube");
  const next = frases[gi + 1];
  const start = Math.max(0, +(f.start - 0.12).toFixed(3));
  let end = next ? Math.min(next.start - 0.12, f.end + 1.2) : f.end + 1.2;
  end = Math.min(end, HASTA);
  groups.push({ id: `sub-${f.id}`, start, end: +end.toFixed(3), ws, marks });
});

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const html = `<template>
  <style>
    #root { position: absolute; inset: 0; pointer-events: none; }
    .sub { position: absolute; left: 65px; width: 950px; top: 290px; height: 150px; display: flex; align-items: center; justify-content: center; }
    .sub .pill { background: #FFFFFF; border: 1.5px solid #1F2120; border-radius: 28px; padding: 12px 34px 14px; max-width: 950px;
      font-family: "Questrial"; font-size: 50px; line-height: 1.18; color: #1F2120; text-align: center; text-wrap: balance; }
    .sub .w { display: inline-block; position: relative; }
    .sub .t { position: relative; }
    .sub .hl { position: absolute; left: -5px; right: -5px; top: 6%; bottom: 2%; background: #FFE27A; border-radius: 8px; }
  </style>
  <div id="root" data-composition-id="subtitulos" data-width="1080" data-height="1920">
${groups
  .map(
    (g) =>
      `    <div id="${g.id}" class="sub clip" data-start="${g.start}" data-duration="${+(g.end - g.start).toFixed(3)}" data-track-index="0" data-layout-allow-caption-zone><div class="pill">${g.ws
        .map(
          (w, i) =>
            `<span class="w${g.marks[i].sube ? " sube" : ""}" data-t="${w.start}">${g.marks[i].hl ? '<span class="hl" data-t="' + w.start + '"></span>' : ""}<span class="t">${esc(w.text)}</span></span>`,
        )
        .join(" ")}</div></div>`,
  )
  .join("\n")}
  </div>
  <script>
    (function () {
      const tl = gsap.timeline({ paused: true });
      document.querySelectorAll("#root .sub").forEach((g) => {
        const s = +g.dataset.start, d = +g.dataset.duration;
        const pill = g.querySelector(".pill");
        tl.fromTo(pill, { scale: 0.92, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.18, ease: "power3.out" }, s);
        g.querySelectorAll(".w").forEach((w) => {
          // E1: cada palabra sube 12 px en 0,25 s cuando se dice
          tl.fromTo(w, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25, ease: "power3.out" }, Math.max(s, +w.dataset.t - 0.04));
          // E11: la palabra clave se despega hacia el título (la escena hace nacer el título en la banda)
          if (w.classList.contains("sube")) tl.to(w, { y: 70, scale: 1.4, opacity: 0, duration: 0.4, ease: "power2.in" }, +w.dataset.t + 0.45);
        });
        // Si toda la frase sube a título, la pastilla se va con ella
        const ws = g.querySelectorAll(".w"), sube = g.querySelectorAll(".w.sube");
        if (ws.length && ws.length === sube.length) tl.to(pill, { opacity: 0, duration: 0.3, ease: "power2.in" }, +sube[0].dataset.t + 0.55);
        g.querySelectorAll(".hl").forEach((h) => {
          tl.fromTo(h, { scaleX: 0 }, { scaleX: 1, duration: 0.35, ease: "power2.inOut", transformOrigin: "0% 50%" }, +h.dataset.t + 0.05);
        });
        tl.to(pill, { opacity: 0, duration: 0.12, ease: "power2.in" }, s + d - 0.13);
      });
      window.__timelines["subtitulos"] = tl;
    })();
  </script>
</template>
`;
writeFileSync(new URL("../compositions/subtitulos.html", import.meta.url), html);
console.log(`timing.js y subtitulos.html: ${groups.length} frases hasta ${HASTA}s`);
