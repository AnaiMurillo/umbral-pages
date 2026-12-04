# Umbral · historias para la destacada "Umbral"

Cuatro historias de Instagram (una de introducción y tres de contenido), la portada de la destacada y la miniatura del video del Artículo 01, en PNG de 1080 × 1920. Diseño según `docs/DESIGN.md`: solo modo claro, fondo crema, tarjetas blancas, Bricolage Grotesque y Questrial locales (`public/fonts`), formas planas sin sombras ni degradados.

| Archivo | Contenido | Color |
|---|---|---|
| `out/historia-0.png` | Introducción: ícono y nombre de Umbral, con el lema del sitio (`src/data/sitio.ts`) | celeste-v |
| `out/historia-1.png` | Esto es Umbral: título, texto y tres fichas | celeste-v |
| `out/historia-2.png` | Por qué la creé: título, texto y la foto sin fondo con formas detrás | mantequilla |
| `out/historia-3.png` | Primer artículo: título, texto, teléfono con "Suspender cuenta" grande y "cancelar" diminuto, "Léelo aquí ↓" | rosa-v |
| `out/miniatura.png` | Portada del Reel del Artículo 01: título, teléfono con el botón escondido y la marca; legible en el recorte 3:4 (y 240–1680). Copia en `umbral-video/out/miniatura.png` | rosa-v |
| `out/portada.png` | Arco en tinta, centrado para el recorte circular de la destacada | tinta |

- **Camino:** nace en la historia 0 y termina en la 3. Es un solo trazo de 240 px que sale por la derecha de cada historia y entra por la izquierda de la siguiente a la misma altura (y = 1760, horizontal), así se ve continuo al pasar. Cambia de color en cada historia (la 0 y la 1 comparten el celeste-v).
- **Orden en la destacada:** historia-0, historia-1, historia-2, historia-3.
- **Enlace (historia 3):** la zona de 700 × 180 px centrada entre y 1360 y 1540 queda vacía para el sticker de enlace. No hay botón dibujado.
- **Zona segura:** todo el texto clave (clase `.clave`) queda dentro de x 65–1015, y 270–1580.

## Editar y exportar

Las piezas están en `src/` (HTML + `estilos.css` + SVG en línea). Para volver a exportar, desde esta carpeta:

```bash
node exportar.mjs
```

El script usa Playwright y, para cada pieza:
- comprueba que Bricolage Grotesque y Questrial cargaron (no una fuente de respaldo);
- comprueba que el texto clave está dentro de la zona segura;
- comprueba el contraste AA de todo el texto contra su fondo;
- en la historia 3, comprueba que ningún elemento toca la zona del enlace;
- guarda `out/<nombre>.png` y una copia con guías en `out/revision/` (zona segura en rosa, zona del enlace en verde, círculo de la portada).

Termina con código distinto de 0 si algo falla.
