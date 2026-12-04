// Exporta las historias a PNG 1080 × 1920 y verifica cada una.
// Uso (desde esta carpeta): node exportar.mjs
//   out/<nombre>.png            → la imagen para subir
//   out/revision/<nombre>.png   → la misma con guías (zona segura y zona del enlace), solo para revisar
import { createRequire } from "node:module";
// Playwright viene instalado de forma global; createRequire respeta NODE_PATH (en un proyecto: npm i -D playwright)
const { chromium } = createRequire(import.meta.url)("playwright");
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const PIEZAS = ["historia-0", "historia-1", "historia-2", "historia-3", "portada", "miniatura"];
const SEGURA = { x0: 65, x1: 1015, y0: 270, y1: 1580 };
const ENLACE = { x0: 190, x1: 890, y0: 1360, y1: 1540 }; // 700 × 180 centrada, solo en la historia 3

mkdirSync(path.join(aqui, "out/revision"), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
let fallas = 0;

for (const nombre of PIEZAS) {
  await page.goto("file://" + path.join(aqui, "src", nombre + ".html"));
  await page.evaluate(() => document.fonts.ready);
  const r = await page.evaluate(({ SEGURA, ENLACE, nombre }) => {
    const out = { fuentes: {}, fuera: [], enlace: [], contraste: [] };
    // 1. Fuentes locales cargadas (no una de respaldo)
    for (const f of document.fonts) if (f.status === "loaded") out.fuentes[f.family.replace(/"/g, "")] = true;
    // 2. Texto clave dentro de la zona segura
    document.querySelectorAll(".clave").forEach((el) => {
      const b = el.getBoundingClientRect();
      if (b.left < SEGURA.x0 - 0.5 || b.right > SEGURA.x1 + 0.5 || b.top < SEGURA.y0 - 0.5 || b.bottom > SEGURA.y1 + 0.5)
        out.fuera.push(`${el.className} ${el.textContent.trim().slice(0, 30)} [${Math.round(b.left)},${Math.round(b.top)}–${Math.round(b.right)},${Math.round(b.bottom)}]`);
    });
    // 3. Zona del enlace libre (ningún elemento de contenido la toca)
    if (nombre === "historia-3") {
      document.querySelectorAll(".lienzo *:not(.fondo):not(.fondo *)").forEach((el) => {
        const b = el.getBoundingClientRect();
        if (!b.width || !b.height) return;
        if (b.right > ENLACE.x0 && b.left < ENLACE.x1 && b.bottom > ENLACE.y0 && b.top < ENLACE.y1) out.enlace.push(el.tagName + "." + el.className.baseVal ?? el.className);
      });
    }
    // 4. Contraste AA del texto contra el fondo de su contenedor
    const rgb = (s) => s.match(/[\d.]+/g).slice(0, 3).map(Number);
    const lum = ([r, g, b]) => { const c = [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
    const fondoDe = (el) => { for (let e = el; e; e = e.parentElement) { const bg = getComputedStyle(e).backgroundColor; if (bg && !bg.startsWith("rgba(0, 0, 0, 0)") && bg !== "transparent") return rgb(bg); } return [252, 252, 240]; };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const t = walker.currentNode; if (!t.textContent.trim()) continue;
      const el = t.parentElement; if (el.closest("svg")) continue;
      const cs = getComputedStyle(el); const L1 = lum(rgb(cs.color)), L2 = lum(fondoDe(el));
      const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
      const grande = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && +cs.fontWeight >= 700);
      if (ratio < (grande ? 3 : 4.5)) out.contraste.push(`${t.textContent.trim().slice(0, 25)}: ${ratio.toFixed(2)}`);
    }
    return out;
  }, { SEGURA, ENLACE, nombre });

  const faltan = ["Bricolage Grotesque", "Questrial"].filter((f) => !r.fuentes[f] && !(nombre === "portada"));
  const ok = !faltan.length && !r.fuera.length && !r.enlace.length && !r.contraste.length;
  if (!ok) fallas++;
  console.log(`${ok ? "✓" : "✗"} ${nombre}` +
    (faltan.length ? `\n   fuentes sin cargar: ${faltan.join(", ")}` : "") +
    (r.fuera.length ? `\n   fuera de la zona segura: ${r.fuera.join(" | ")}` : "") +
    (r.enlace.length ? `\n   invaden la zona del enlace: ${r.enlace.join(", ")}` : "") +
    (r.contraste.length ? `\n   contraste bajo AA: ${r.contraste.join(" | ")}` : ""));

  await page.screenshot({ path: path.join(aqui, "out", nombre + ".png") });
  // versión de revisión con guías
  await page.evaluate(({ SEGURA, ENLACE, nombre }) => {
    const g = document.createElement("div");
    g.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:99";
    g.innerHTML = nombre === "portada"
      ? `<div style="position:absolute;left:0;top:420px;width:1080px;height:1080px;border-radius:50%;outline:4px dashed #FF2D7A"></div>`
      : `<div style="position:absolute;left:${SEGURA.x0}px;top:${SEGURA.y0}px;width:${SEGURA.x1 - SEGURA.x0}px;height:${SEGURA.y1 - SEGURA.y0}px;outline:4px dashed #FF2D7A"></div>` +
        (nombre === "historia-3" ? `<div style="position:absolute;left:${ENLACE.x0}px;top:${ENLACE.y0}px;width:700px;height:180px;outline:4px dashed #0A7A3A;background:rgba(10,122,58,.08)"></div>` : "");
    document.body.appendChild(g);
  }, { SEGURA, ENLACE, nombre });
  await page.screenshot({ path: path.join(aqui, "out/revision", nombre + ".png") });
}
await browser.close();
process.exit(fallas ? 1 : 0);
