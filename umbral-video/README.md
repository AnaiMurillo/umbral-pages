# umbral-video · Video del Artículo 01 ("¿Descuido tuyo o diseño?")

Proyecto de Hyperframes (HTML + GSAP → MP4), 1080×1920, 30 fps.

| Qué | Dónde |
|---|---|
| Composición raíz | `index.html` (9 escenas, 98,99 s = duración del audio) |
| Escenas | `compositions/escena1.html` … `escena9.html` |
| Subtítulos (generados) | `compositions/subtitulos.html` ← `node tools/gen.mjs` |
| Tiempos por palabra | `timing.json` ← `python3 -I tools/build_timing.py` (Whisper medium, es, alineado al guión v4) |
| Personas, teléfono, sala, efectos de texto | `assets/lib/umbral.js` · estilos en `assets/umbral.css` |
| Voz limpia (la que usa el video) | `assets/narracion_limpia.wav` (recortada 1,18 s al inicio; Resemble Enhance con tau 0 + `tools/voz/master.sh`, −17 LUFS, pico −1,5 dB). Alternativa: `audio-src/narracion_deepfilternet.flac` |
| Voz original | `audio-src/narracion_original.flac` · comparación en `out/comparacion_antes_despues.m4a` (original · DeepFilterNet · Resemble Enhance) |
| Música (composición propia) | `assets/musica.wav` ← `python3 -I tools/musica/componer.py 98.991 audio-src/musica_base.wav`, luego nivel −20 dB y ducking con la voz (`sidechaincompress`): queda ~22 dB bajo la voz al hablar |
| Mapa horneado | `assets/mapa-region.json` ← `node tools/bake_mapa.mjs` |
| Informe de viabilidad | `VIABILIDAD.md` · prototipos en `prototipos/` |
| Video final | `out/articulo01_con_subtitulos.mp4` y `out/articulo01_sin_subtitulos.mp4` |
| Miniatura | `out/miniatura.png` ← `../umbral-historias/src/miniatura.html` (mismo estilo que las historias; `node exportar.mjs` en esa carpeta) |
| Sin subtítulos | se renderiza con `data-hidden` en el host `#subtitulos` de `index.html` |

Comandos (desde esta carpeta, con las skills instaladas: `npx skills add heygen-com/hyperframes --all`):

```bash
node .agents/skills/hyperframes/scripts/plugin-cli.mjs check --safe-zone reels
node .agents/skills/hyperframes/scripts/plugin-cli.mjs snapshot --at 2,8,20
node .agents/skills/hyperframes/scripts/plugin-cli.mjs render --quality draft -o renders/corte.mp4
```
