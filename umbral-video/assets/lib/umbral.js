/* Umbral · utilidades compartidas del video.
 * - U.C: colores de DESIGN.md
 * - U.rng(seed): PRNG determinista (mulberry32)
 * - U.persona(opts): SVG de una persona (recorte de papel, sin rostro) con un rig de poses
 * - U.Rig: aplica y anima poses de una persona sobre una línea de tiempo GSAP (buscable)
 * - U.phoneSVG / U.drawTrail / U.subeTitulo / efectos de texto (E1…E11)
 * Todo depende solo del tiempo de la línea de tiempo: nada de relojes, timers ni azar sin semilla.
 */
(function () {
  const C = {
    crema: "#FCFCF0", celeste: "#D6F7FF", rosa: "#FFCFE9", tinta: "#1F2120", gris: "#464746",
    celesteV: "#7CCBE8", rosaV: "#FF8DC7", mantequilla: "#FFE27A", menta: "#BDEBCB", blanco: "#FFFFFF",
    grisClaro: "#D9D9D2",
  };
  const PIEL = ["#F3CFB3", "#D9A67B", "#A8734F", "#6F4A35"];
  const CAMISETAS = [C.rosaV, C.celesteV, C.mantequilla, C.menta, C.rosa, C.celeste, "#FF8A6B", "#B9A7F0"];

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- Persona ----------
   * Coordenadas locales: pies en (0,0), arriba es y negativa. De pie mide 400 unidades.
   * Brazos: hombro → codo 72, codo → mano 76. Ángulos en grados:
   *   a = abducción (+ hacia afuera), e = codo (+ dobla hacia el centro del cuerpo).
   */
  const SH = { x: 54, y: -292 };
  const UPPER = 72, FORE = 76;
  const POSES = {
    // P1 sentada con el teléfono en el regazo, hombros caídos
    P1: { aR: 6, eR: 92, aL: 6, eL: 92, seat: 1, droop: 10, headDy: 14, tilt: 0, phone: 1, q: 0 },
    // P2 de pie mirando el teléfono
    P2: { aR: 10, eR: 104, aL: 10, eL: 104, seat: 0, droop: 2, headDy: 10, tilt: 0, phone: 1, q: 0 },
    // P3 duda: mano en la barbilla, "?" arriba
    P3: { aR: -22, eR: 150, aL: 6, eL: 78, seat: 0, droop: 0, headDy: 0, tilt: -6, phone: 0, q: 1 },
    // P4 explica: brazos abiertos
    P4: { aR: 38, eR: -34, aL: 38, eL: -34, seat: 0, droop: 0, headDy: 0, tilt: 0, phone: 0, q: 0 },
    // P5 alivio: brazos arriba
    P5: { aR: 158, eR: 8, aL: 158, eL: 8, seat: 0, droop: -4, headDy: -6, tilt: 0, phone: 0, q: 0 },
    // De pie, quieta
    P0: { aR: 6, eR: 6, aL: 6, eL: 6, seat: 0, droop: 0, headDy: 0, tilt: 0, phone: 0, q: 0 },
  };

  function rr(x, y, w, h, r, fill, extra) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${extra || ""}/>`;
  }

  function persona(o) {
    const id = o.id;
    const piel = o.piel || PIEL[0];
    const pelo = o.pelo || C.tinta;
    const cam = o.camiseta || C.rosaV;
    const pan = o.pantalon || C.tinta;
    const espalda = !!o.espalda;
    const arm = (side) => {
      const sx = side === "R" ? -SH.x : SH.x;
      return `<g transform="translate(${sx},${SH.y})"><g id="${id}-arm${side}">
        <g id="${id}-fore${side}" transform="translate(0,${UPPER - 6})">
          ${rr(-13, -4, 26, FORE + 4, 13, piel)}
          <circle cx="0" cy="${FORE}" r="15" fill="${piel}"/>
        </g>
        ${rr(-16, -14, 32, UPPER + 10, 16, cam)}
      </g></g>`;
    };
    const hair = espalda
      ? `<circle cx="0" cy="0" r="42" fill="${pelo}"/>`
      : `<path d="M-43 4 A43 43 0 0 1 43 4 Q30 -16 0 -18 Q-30 -16 -43 4 Z" fill="${pelo}"/>
         <path d="M-43 6 A43 43 0 0 1 43 6 L43 -4 Q20 -30 -20 -22 Q-38 -16 -43 6 Z" fill="${pelo}"/>`;
    return `<g id="${id}" class="persona">
      <g id="${id}-legsStand">
        ${rr(-40, -178, 34, 172, 17, pan)}${rr(6, -178, 34, 172, 17, pan)}
        ${rr(-48, -20, 44, 20, 10, C.tinta)}${rr(4, -20, 44, 20, 10, C.tinta)}
      </g>
      <g id="${id}-legsSeat" opacity="0">
        ${rr(-44, -80, 34, 74, 17, pan)}${rr(10, -80, 34, 74, 17, pan)}
        ${rr(-48, -20, 44, 20, 10, C.tinta)}${rr(4, -20, 44, 20, 10, C.tinta)}
      </g>
      <g id="${id}-body">
        <g id="${id}-head" transform="translate(0,-352)">
          ${rr(-12, 20, 24, 30, 10, piel)}
          <circle cx="0" cy="0" r="40" fill="${piel}"/>
          <g transform="translate(0,-6)">${hair}</g>
        </g>
        ${rr(-60, -310, 120, 162, 46, cam)}
        <g id="${id}-knees" opacity="0">
          ${rr(-56, -196, 54, 70, 26, pan)}${rr(2, -196, 54, 70, 26, pan)}
        </g>
        ${arm("R")}${arm("L")}
        <g id="${id}-phone" opacity="0">
          ${rr(-30, -52, 60, 104, 14, C.tinta)}
          ${rr(-24.75, -44, 49.5, 88, 9, C.crema)}
          ${rr(-15, -30, 30, 6, 3, C.grisClaro)}${rr(-15, -18, 22, 6, 3, C.grisClaro)}
          ${rr(-17, 20, 34, 12, 6, C.rosaV)}
        </g>
        <g id="${id}-q" opacity="0" transform="translate(0,-470)">
          <circle cx="0" cy="0" r="40" fill="${C.mantequilla}"/>
          <text x="0" y="17" text-anchor="middle" font-family="Bricolage Grotesque" font-weight="800" font-size="56" fill="${C.tinta}">?</text>
        </g>
      </g>
    </g>`;
  }

  const lerp = (a, b, k) => a + (b - a) * k;
  const rad = (d) => (d * Math.PI) / 180;

  // Posición de la mano (coordenadas locales del cuerpo) según la pose
  function hand(p, side) {
    const sx = side === "R" ? -SH.x : SH.x;
    const sgn = side === "R" ? 1 : -1; // rotación SVG: + gira la punta hacia -x
    const r1 = sgn * p["a" + side];
    const r2 = r1 - sgn * p["e" + side];
    const ex = sx - Math.sin(rad(r1)) * (UPPER - 6);
    const ey = SH.y + Math.cos(rad(r1)) * (UPPER - 6);
    return { x: ex - Math.sin(rad(r2)) * FORE, y: ey + Math.cos(rad(r2)) * FORE, r1, r2 };
  }

  class Rig {
    constructor(id, pose) {
      this.id = id;
      this.el = (s) => document.getElementById(`${id}-${s}`);
      this.cur = Object.assign({}, typeof pose === "string" ? POSES[pose] : pose);
      this.ini = Object.assign({}, this.cur);
      this.apply(this.cur);
    }
    // Llamar al terminar de construir la línea de tiempo: deja la pose inicial en pantalla
    reset() { this.apply(this.ini); return this; }
    apply(p) {
      const R = hand(p, "R"), L = hand(p, "L");
      this.el("armR").setAttribute("transform", `rotate(${R.r1})`);
      this.el("foreR").setAttribute("transform", `translate(0,${UPPER - 6}) rotate(${R.r2 - R.r1})`);
      this.el("armL").setAttribute("transform", `rotate(${L.r1})`);
      this.el("foreL").setAttribute("transform", `translate(0,${UPPER - 6}) rotate(${L.r2 - L.r1})`);
      const dy = p.seat * 62 + p.droop;
      this.el("body").setAttribute("transform", `translate(0,${dy})`);
      this.el("legsStand").setAttribute("opacity", p.seat < 0.5 ? 1 : 0);
      this.el("legsSeat").setAttribute("opacity", p.seat < 0.5 ? 0 : 1);
      this.el("knees").setAttribute("opacity", p.seat < 0.5 ? 0 : 1);
      this.el("head").setAttribute("transform", `translate(0,${-352 + p.headDy}) rotate(${p.tilt})`);
      const px = (R.x + L.x) / 2, py = (R.y + L.y) / 2 - 10;
      const ph = this.el("phone");
      ph.setAttribute("opacity", p.phone > 0.5 ? 1 : 0);
      ph.setAttribute("transform", `translate(${px},${py})`);
      const q = this.el("q");
      q.setAttribute("opacity", p.q);
      q.setAttribute("transform", `translate(0,${-470 + (1 - p.q) * 30}) scale(${0.6 + 0.4 * p.q})`);
      this.phonePos = { x: px, y: py + dy };
      // pantalla del teléfono en coordenadas locales de la persona (49,5 × 88, proporción 9:16)
      this.screen = { x: px - 24.75, y: py + dy - 44, w: 49.5, h: 88 };
    }
    // Pasa a otra pose entre t y t+dur. Mantiene el estado al construir, para poder buscar en cualquier orden.
    to(tl, pose, t, dur, ease) {
      const A = Object.assign({}, this.cur);
      const B = Object.assign({}, A, typeof pose === "string" ? POSES[pose] : pose);
      const k = { v: 0 };
      tl.fromTo(k, { v: 0 }, {
        v: 1, duration: dur || 0.45, ease: ease || "back.out(1.4)", immediateRender: false,
        onUpdate: () => {
          const m = {};
          for (const key in B) m[key] = key === "seat" || key === "phone" ? (k.v < 0.5 ? A[key] : B[key]) : lerp(A[key], B[key], k.v);
          this.apply(m);
        },
      }, t);
      this.cur = B;
      return this;
    }
  }

  /* ---------- Efectos de texto ---------- */
  // E1 palabra por palabra: cada .w sube 12 px y aparece en 0,25 s en su tiempo
  function e1(tl, el, t) {
    tl.fromTo(el, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25, ease: "power3.out" }, t);
  }
  // E2 resaltado barrido: un .hl dentro de la palabra escala en x de 0 a 1 desde la izquierda
  function e2(tl, hl, t) {
    tl.fromTo(hl, { scaleX: 0 }, { scaleX: 1, duration: 0.35, ease: "power2.inOut", transformOrigin: "0% 50%" }, t);
  }
  // E3 golpe de título
  function e3(tl, el, t) {
    tl.fromTo(el, { scale: 1.15, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: "back.out(2.2)" }, t);
  }
  // E4 contador con cifras de ancho fijo
  function e4(tl, el, to, t, dur, fmt) {
    const o = { v: 0 };
    tl.fromTo(o, { v: 0 }, {
      v: to, duration: dur || 1.2, ease: "power2.out",
      onUpdate: () => { el.textContent = fmt ? fmt(o.v) : String(Math.round(o.v)); },
    }, t);
  }
  // E6 trazo dibujado (path SVG con pathLength=1)
  function e6(tl, path, t, dur) {
    tl.fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: dur || 0.45, ease: "power2.inOut" }, t);
  }
  // E7 chip-globo
  function e7(tl, el, t) {
    tl.fromTo(el, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2.4)" }, t);
  }
  // E9 pulso
  function e9(tl, el, t) {
    tl.fromTo(el, { scale: 1 }, { scale: 1.06, duration: 0.15, ease: "power2.out", yoyo: true, repeat: 1 }, t);
  }
  // E10 máquina de escribir (texto en data-text)
  function e10(tl, el, t, cps) {
    const txt = el.getAttribute("data-text");
    const o = { n: 0 };
    tl.fromTo(o, { n: 0 }, {
      n: txt.length, duration: txt.length / (cps || 26), ease: "none",
      onUpdate: () => { el.textContent = txt.slice(0, Math.round(o.n)); },
    }, t);
  }

  // Envuelve las palabras de un elemento en <span class="w"> (con <span class="hl"> para las marcadas con *)
  function palabras(el) {
    const parts = el.textContent.trim().split(/\s+/);
    el.innerHTML = parts.map((p) => {
      const hl = p.startsWith("*");
      const t = hl ? p.slice(1) : p;
      return `<span class="w">${hl ? '<span class="hl"></span>' : ""}<span class="t">${t}</span></span>`;
    }).join(" ");
    return Array.from(el.querySelectorAll(".w"));
  }


  /* ---------- Escenografía y cámara ---------- */
  // Sofá celeste-v (frente). (x, y) = centro del suelo bajo el asiento.
  function sofa(x, y, w) {
    w = w || 520;
    const h = w / 2;
    return `<g transform="translate(${x},${y})">
      ${rr(-w / 2 + 30, -h * 0.98, w - 60, h * 0.62, 50, C.celesteV)}
      ${rr(-w / 2 + 40, -h * 0.5, w - 80, h * 0.36, 30, C.celesteV)}
      ${rr(-w / 2 + 70, -h * 0.2, 30, h * 0.2 + 2, 10, C.tinta)}${rr(w / 2 - 100, -h * 0.2, 30, h * 0.2 + 2, 10, C.tinta)}
    </g>`;
  }
  // Brazos del sofá: van delante de la persona
  function sofaBrazos(x, y, w) {
    w = w || 520;
    const h = w / 2;
    return `<g transform="translate(${x},${y})">
      ${rr(-w / 2, -h * 0.66, 92, h * 0.5, 40, C.celesteV)}${rr(w / 2 - 92, -h * 0.66, 92, h * 0.5, 40, C.celesteV)}
    </g>`;
  }
  // Mano que toca: índice extendido (punta en 0,0), los otros tres dedos doblados, pulgar cruzado y puño de camiseta.
  // Es una mano derecha vista por el dorso; las formas siguen el recorte de papel (sin contorno, tonos planos).
  function dedo(id, piel, manga) {
    piel = piel || PIEL[1];
    manga = manga || C.rosaV;
    const sombra = tono(piel, -0.12);
    return `<g id="${id}">
      ${rr(48, 236, 130, 120, 30, manga)}
      ${rr(-18, 104, 168, 150, 56, piel)}
      ${rr(-17, 0, 38, 150, 19, piel)}
      ${rr(24, 92, 40, 62, 20, sombra)}${rr(64, 100, 40, 58, 20, sombra)}${rr(104, 112, 38, 52, 19, sombra)}
      ${rr(-36, 150, 92, 40, 20, sombra, ' transform="rotate(-28 10 170)"')}
      ${rr(-8, 8, 20, 20, 8, "#F6E6D8")}
    </g>`;
  }
  // Aclara (+) u oscurece (−) un color hex
  function tono(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    const f = (c) => Math.max(0, Math.min(255, Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k)));
    return "#" + [n >> 16, (n >> 8) & 255, n & 255].map(f).map((c) => c.toString(16).padStart(2, "0")).join("");
  }
  // Encuadre de cámara (contenedor de 1080 × 1920 con transformOrigin 0 0)
  const frame = (cx, cy, s) => ({ x: 540 - cx * s, y: 960 - cy * s, scale: s });
  const fill = (r) => { const s = 1080 / r.w; return { x: -r.x * s, y: -r.y * s, scale: s }; };
  // E8: la pantalla del teléfono queda en x 160–920, y 300–1651 (se ve el marco del teléfono).
  // La UI se diseña en 1080 × 1920 y se ve a escala 0,7037: lo importante va en y ≤ 1350 de la UI (≤ 1250 en pantalla).
  const PHONE = { x: 160, y: 300, w: 760 };
  const fillPhone = (r) => { const s = PHONE.w / r.w; return { x: PHONE.x - r.x * s, y: PHONE.y - r.y * s, scale: s }; };
  // Pantalla del teléfono de una persona en coordenadas del mundo
  function pantalla(rig, ox, oy, k) {
    const s = rig.screen;
    return { x: ox + s.x * k, y: oy + s.y * k, w: s.w * k, h: s.h * k };
  }


  // La sala de las escenas 1 a 3: escenografía de semicírculos, camino rosa-v, sofá y la protagonista.
  // Devuelve el SVG (1080 × 1920). La persona queda en <g id="${p}-pers"> en (SALA.x, SALA.y) escala SALA.k.
  const SALA = { x: 540, y: 1250, k: 1.1 };
  // Cámara al final de la escena 1 (= inicio de la escena 2): escala 1,06 con punto fijo en (540, 1050)
  // Cámara al final de la escena 4 (= inicio de la escena 5): ella pequeña abajo, el tablero arriba
  const CAM_E4_FIN = { x: 540 * (1 - 0.38), y: 1248 - 1250 * 0.38, scale: 0.38 };
  const CAM_E1_FIN = { x: 540 * (1 - 1.06), y: 1050 * (1 - 1.06), scale: 1.06 };
  function sala(p) {
    return `
      <g id="${p}-fondo">
        <path d="M-40 1250 A260 260 0 0 1 480 1250 Z" fill="${C.celeste}"/>
        <path d="M700 1250 A210 210 0 0 1 1120 1250 Z" fill="${C.rosa}"/>
        <path d="M820 1250 A120 120 0 0 1 1060 1250 Z" fill="${C.mantequilla}"/>
        <path d="M-60 1250 A110 110 0 0 1 160 1250 Z" fill="${C.menta}"/>
      </g>
      <path id="${p}-camino" d="M-240 1330 C 160 1250, 720 1250, 900 1470 S 1060 1880, 1320 2080" fill="none" stroke="${C.rosaV}" stroke-width="280" stroke-linecap="round"/>
      <g id="${p}-sofa">${sofa(540, 1250, 560)}</g>
      <g id="${p}-pers" transform="translate(${SALA.x},${SALA.y}) scale(${SALA.k})"></g>
      <g id="${p}-brazos">${sofaBrazos(540, 1250, 560)}</g>`;
  }


  // Las cuatro tarjetas de suscripción de la escena 1. apagada=true deja la cuarta en gris con "zzz".
  function tarjetas(p, apagada) {
    const T4 = [
      { fill: C.celeste, icon: `<circle cx="0" cy="-22" r="34" fill="${C.celesteV}"/>` },
      { fill: C.rosa, icon: `<path d="M0 -62 L38 4 L-38 4 Z" fill="${C.rosaV}"/>` },
      { fill: C.mantequilla, icon: `<rect x="-32" y="-54" width="64" height="64" rx="12" fill="#F2C94C"/>` },
      { fill: C.menta, icon: `<path d="M0 -62 L11 -34 L40 -33 L17 -15 L25 13 L0 -3 L-25 13 L-17 -15 L-40 -33 L-11 -34 Z" fill="#7FCF9A"/>` },
    ];
    let h = "";
    T4.forEach((c, i) => {
      const gris = apagada && i === 3;
      const icon = gris ? c.icon.replace('fill="#7FCF9A"', 'fill="#B8B8B0"') : c.icon;
      h += `<g transform="translate(${115 + i * 218 + 98},770)"><g id="${p}-card${i}">
        <rect id="${p}-cardbg${i}" x="-98" y="-98" width="196" height="196" rx="28" fill="${gris ? "#E4E4DC" : c.fill}"/>
        <g id="${p}-icon${i}">${icon}</g>
        <rect x="-56" y="34" width="112" height="44" rx="22" fill="#FFFFFF" stroke="#1F2120" stroke-width="1.5"/>
        <text x="0" y="66" text-anchor="middle" font-family="Questrial" font-size="30" fill="#1F2120">/mes</text>
      </g></g>`;
    });
    h += `<g transform="translate(${115 + 3 * 218 + 150},690)"><g id="${p}-zzz"${apagada ? "" : ' opacity="1"'}>
      <text x="0" y="0" font-size="44" font-family="Bricolage Grotesque" font-weight="800" fill="#464746">z</text>
      <text x="26" y="-34" font-size="36" font-family="Bricolage Grotesque" font-weight="800" fill="#464746">z</text>
      <text x="48" y="-64" font-size="28" font-family="Bricolage Grotesque" font-weight="800" fill="#464746">z</text>
    </g></g>`;
    return `<g id="${p}-cards">${h}</g>`;
  }


  /* ---------- Piezas de las escenas 4 a 9 ---------- */
  // Teléfono suelto en pantalla (no en el mundo): el contenedor .tel mide w de ancho y lleva una .ui de 1080 × 1920 escalada.
  function telefono(el, w) {
    const k = w / 1080, b = Math.round(w * 0.045);
    el.style.width = w + 2 * b + "px";
    el.style.height = Math.round(w * 16 / 9) + 2 * b + "px";
    el.style.padding = b + "px";
    const ui = el.querySelector(".ui");
    gsap.set(ui, { scale: k, transformOrigin: "0 0", position: "absolute", left: b, top: b });
    return { w: w + 2 * b, h: Math.round(w * 16 / 9) + 2 * b, k };
  }
  // Figura de pictograma (cabeza + cuerpo), caja 40 × 56
  function figura(x, y, fill, cls, k) {
    k = k || 1;
    return `<g class="${cls || "fig"}" transform="translate(${x + 20 * (1 - k)},${y + 29 * (1 - k)}) scale(${k})"><g class="fig-in">
      <circle cx="20" cy="12" r="12" fill="${fill}"/><rect x="2" y="27" width="36" height="31" rx="15" fill="${fill}"/></g></g>`;
  }
  // Lupa: aro en tinta y mango; centro del aro en (0,0)
  function lupa(r, color) {
    color = color || C.tinta;
    return `<circle cx="0" cy="0" r="${r}" fill="#FFFFFF" fill-opacity="0.35" stroke="${color}" stroke-width="${r * 0.22}"/>
      <rect x="${r * 0.62}" y="${-r * 0.16}" width="${r * 0.95}" height="${r * 0.32}" rx="${r * 0.16}" fill="${color}" transform="rotate(45 0 0) translate(${r * 0.12},0)"/>`;
  }
  // Puerta de salida: marco tinta, hoja celeste-v; base en (0,0)
  function puerta(h) {
    h = h || 120;
    const w = h * 0.6;
    return `${rr(-w / 2 - 8, -h - 8, w + 16, h + 8, 10, C.tinta)}${rr(-w / 2, -h, w, h, 6, C.celesteV)}<circle cx="${w / 2 - 12}" cy="${-h / 2}" r="5" fill="${C.tinta}"/>`;
  }
  // Calendario de un mes (5 × 7) en una tarjeta; casillas .cal-c con data-i
  function calendario(x, y, cel, gap) {
    let h = "";
    for (let i = 0; i < 35; i++) {
      const cx = x + (i % 7) * (cel + gap), cy = y + Math.floor(i / 7) * (cel + gap);
      h += `<g transform="translate(${cx},${cy})"><rect width="${cel}" height="${cel}" rx="${cel * 0.22}" fill="#F1F1EA"/>
        <rect class="cal-full" data-i="${i}" width="${cel}" height="${cel}" rx="${cel * 0.22}" fill="${C.mantequilla}" opacity="0"/>
        <rect class="cal-half" data-i="${i}" width="${cel / 2}" height="${cel}" rx="${cel * 0.22}" fill="${C.mantequilla}" opacity="0"/></g>`;
    }
    return h;
  }


  // Tiendita: cuadrado con toldo semicircular; caja de 16 × 16 (o escalada)
  function tienda(x, y, k, fill, cls) {
    return `<g transform="translate(${x},${y}) scale(${k})"><g class="${cls || "tienda"}">
      <rect x="1" y="7" width="14" height="9" rx="2.5" fill="${fill}"/><path d="M0 8 A8 6 0 0 1 16 8 Z" fill="${fill}"/></g></g>`;
  }
  // Contenido final del tablero de la escena 4 (lo usan las escenas 4 y 5 para que la costura coincida)
  function tablero3de4(p) {
    let shops = "";
    [C.rosaV, C.rosaV, C.rosaV, C.celesteV].forEach((f, i) => { shops += tienda(130 + i * 180, 0, 9, f, p + "-t4"); });
    return `<div id="${p}-t4" style="position:absolute;inset:0">
      <div class="cifra" id="${p}-t4-tit" style="left:0;right:0;top:36px;font-size:124px">3 de cada 4</div>
      <svg style="position:absolute;left:0;top:220px" width="950" height="170" viewBox="0 0 950 170"><g transform="translate(0,10)">${shops}</g></svg>
      <div class="dato" id="${p}-t4-lbl" style="left:0;width:950px;top:420px">usaban al menos un patrón oscuro</div>
      <div class="nota" id="${p}-t4-nota" style="left:0;width:950px;top:500px">Barrido de autoridades de consumo, 2024</div>
    </div>`;
  }

  window.U = { C, PIEL, CAMISETAS, POSES, rng, persona, Rig, hand, e1, e2, e3, e4, e6, e7, e9, e10, palabras, sofa, sofaBrazos, dedo, frame, fill, pantalla, rr, tono, fillPhone, PHONE, sala, SALA, CAM_E1_FIN, CAM_E4_FIN, tarjetas, telefono, figura, lupa, puerta, calendario, tienda, tablero3de4 };
})();
