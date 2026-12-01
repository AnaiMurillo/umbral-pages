# umbral-video · Video del Artículo 01 ("¿Descuido tuyo o diseño?")

Proyecto de Hyperframes (HTML + GSAP → MP4), 1080×1920, 30 fps.

| Qué | Dónde |
|---|---|
| Composición raíz | `index.html` (primer corte: escenas 1 a 3, 0 a 25,83 s) |
| Escenas | `compositions/escena1.html` … `escena3.html` |
| Subtítulos (generados) | `compositions/subtitulos.html` ← `node tools/gen.mjs --hasta 25.83` |
| Tiempos por palabra | `timing.json` ← `python3 -I tools/build_timing.py` (Whisper medium, es, alineado al guión v4) |
| Personas, teléfono, sala, efectos de texto | `assets/lib/umbral.js` · estilos en `assets/umbral.css` |
| Voz limpia (la que usa el video) | `assets/narracion_limpia.wav` (recortada 1,18 s al inicio; Resemble Enhance con tau 0 + `tools/voz/master.sh`, −17 LUFS, pico −1,5 dB). Alternativa: `audio-src/narracion_deepfilternet.flac` |
| Voz original | `audio-src/narracion_original.flac` · comparación en `out/comparacion_antes_despues.m4a` (original · DeepFilterNet · Resemble Enhance) |
| Mapa horneado | `assets/mapa-region.json` ← `node tools/bake_mapa.mjs` |
| Informe de viabilidad | `VIABILIDAD.md` · prototipos en `prototipos/` |
| Primer corte | `out/corte1_escenas1-3_540p.mp4` |

Comandos (desde esta carpeta, con las skills instaladas: `npx skills add heygen-com/hyperframes --all`):

```bash
node .agents/skills/hyperframes/scripts/plugin-cli.mjs check --safe-zone reels
node .agents/skills/hyperframes/scripts/plugin-cli.mjs snapshot --at 2,8,20
node .agents/skills/hyperframes/scripts/plugin-cli.mjs render --quality draft -o renders/corte.mp4
```
