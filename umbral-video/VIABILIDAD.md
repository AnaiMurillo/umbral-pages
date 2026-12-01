# Viabilidad · Video del Artículo 01

Fecha: 2026-12-01 · Hyperframes CLI 0.10.4 · Prototipos en `prototipos/` (7 pruebas de 2 s, `prototipos/renders/prototipos.mp4`).

Método: cada técnica se construyó como sub-composición de 2 s, se revisó con `snapshot` en varios instantes y se comparó con fotogramas del render (`render --quality draft`). `check --safe-zone reels` pasa sin errores.

## Resultado por técnica

| Técnica | Veredicto | Qué se comprobó | Notas |
|---|---|---|---|
| Efectos de texto (E1 palabra por palabra, E2 resaltado barrido, E3 golpe, E4 contador, E6 trazo dibujado, E7 chip, E9 pulso, E10 máquina de escribir) | **Viable** | Se ven igual en `snapshot` y en el render. Bricolage y Questrial cargan desde `assets/fonts` (no cae una fuente de respaldo). | Hyperframes acepta las `@font-face` en una hoja enlazada (`assets/umbral.css`). El subrayado **de puntos** (E6 en escena 1) no se puede dibujar con el mismo `stroke-dashoffset` porque el patrón de puntos usa el mismo atributo; se hace con una máscara que se dibuja encima. |
| E11 subtítulo que sube a título | **Viable con cambio** | Subtítulos y escenas son composiciones distintas y una no puede animar los elementos de la otra. | Se coordinan por tiempo: en la pastilla la palabra clave se despega y se desvanece, y en la escena el título nace en la banda de subtítulos (y ≈ 365) y sube al centro en 0,5 s. Se ve como un solo movimiento. |
| Subtítulos con palabra clave resaltada | **Viable** | Marcas por palabra de Whisper `medium` (es) alineadas al texto del guión (`tools/build_timing.py` → `timing.json`). La pastilla y el resaltado caen en su palabra. | Las skills no traen un estilo "pastilla con palabra resaltada", así que se genera `compositions/subtitulos.html` desde `timing.json` (`tools/gen_subtitulos.mjs`). Whisper pega algunas palabras ("oscuro.¿Funcionan?"): se separan en los silencios medidos. |
| Zoom hacia la pantalla del teléfono (E8) | **Viable** | Escala ×17 sobre la cámara; la UI es HTML a 1080×1920 que viaja con la cámara y aparece durante el acercamiento. Con la pantalla llena, el texto de 40 px se ve nítido en el render. | No se usa `will-change`. No hizo falta el plan de dos capas con fundido: la UI ya es una capa a resolución completa que coincide con la pantalla del teléfono (proporción 9:16 exacta). |
| Personas con poses | **Viable con cambio** | Generador `U.persona()` (SVG, sin rostro) y rig `U.Rig` con hombro y codo; las poses P0–P5 se interpolan (no se cambia de grupo), así que no hay parpadeo. El teléfono se pega a las manos por cinemática. | Cambio: en vez de "una pose = un grupo", un solo cuerpo con articulaciones; solo las piernas (de pie/sentada) son dos grupos que se alternan. Se corrigió un error: GSAP pintaba al construir el estado de la última transición; ahora el rig usa `immediateRender: false` y `reset()`. P6 (caminar) falta: se hará con dos cuadros de piernas. |
| Cuadrículas de 642 y de 100 | **Viable** | 642 tiendas (30 × 21 + 12) y 100 figuras en SVG; la ola pinta exactamente 486 con orden por semilla fija (`U.rng`, mulberry32). Captura de 12 s: 26 s en CPU, sin tirones. | El pictograma de 100 personas del prototipo se lee como puntos; en la escena 5 se dibujan figuras más anchas (cabeza y cuerpo de 34 px). |
| Mapa | **Viable** | `world-atlas` (Natural Earth, dominio público) y `d3-geo` se instalan desde npm sin problemas. El mapa se **hornea** a trazados SVG (`tools/bake_mapa.mjs` → `assets/mapa-region.json`); el video no carga librerías ni datos en tiempo de render. Colombia en rosa-v, acercamiento suave. | No hace falta la alternativa de pastillas. |
| Audio | **Viable** | `<audio>` con `data-volume`; voz sin desfase frente a la fuente (correlación: 0,000 s); AAC 48 kHz. Un tono de prueba a −22 dB se mezcla debajo de la voz. | No hay música todavía (pista 2 opcional). |

## Diferencias con la instrucción que debes conocer

1. **Skills.** La versión actual de Hyperframes ya no tiene `/hyperframes-core`, `/hyperframes-creative`, `/hyperframes-animation`, `/hyperframes-keyframes` ni `/hyperframes-media`: su contenido está dentro de `/hyperframes` (referencias `format`, `motion`, `captions`, `types/vertical`, `types/character`) y de `/media-use` (transcripción). Se leyeron esas.
2. **Zona segura.** La documentación de Hyperframes usa una zona común a TikTok, Reels y Shorts más estrecha que la tuya: x 120–888 (y 780 px de ancho bajo y 840), y 288–1248. Tu zona (x 65–1015, y 270–1250) es la de Reels; `check --safe-zone reels` la valida. Si el video también va a TikTok, conviene apretar el texto a x 120–888.
3. **Duración.** El audio dura **100,17 s (1:40)**, no 1:51. Las escenas se reajustaron al audio (ver `timing.json`): 1 · 0–4,5 · 2 · 4,5–12,9 · 3 · 12,9–27,0 · 4 · 27,0–35,7 · 5 · 35,7–56,7 · 6 · 56,7–67,2 · 7 · 67,2–80,9 · 8 · 80,9–93,8 · 9 · 93,8–100,2.
4. **Red del entorno.** La red bloqueaba Hugging Face (modelos de Whisper) y las CDN de scripts. Se agregaron los hosts de Hugging Face al entorno (aprobado) y GSAP se sirve local (`assets/lib/gsap.min.js`).
5. **Telemetría.** Se desactivó la telemetría del CLI de Hyperframes (`hyperframes telemetry disable`) y no se envió la "nota de uso" de las skills.

## Lo que encontró la transcripción (revisar antes de seguir)

| Momento | Guión | Lo que se oye (Whisper) | Efecto |
|---|---|---|---|
| 0:10,4 | "**Eso** tiene nombre" | "Esto tiene nombre" | Menor; el subtítulo usa el guión. |
| 0:33,4 | "tres de cada **cuatro**" | "tres de cada **uno**" | **Importante**: si de verdad se grabó "uno", hay que regrabar esa frase. |
| 0:45,0 | "Si rechazarlo **era** un solo toque" | "en un solo toque" | Menor. |
| 1:21,2 | "Entonces, **lo que te llevas**:" | "Entonces, ahora puedes reconocerlos" | **Falta en el audio** "lo que te llevas", y el título de la escena 8 depende de esa frase. Regrabar o cambiar el título. |
| 1:26,1 | "puede que no **sea**" | "no seas" | Probablemente error de Whisper. |
