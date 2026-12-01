// Hornea el mapa de la región (Natural Earth vía world-atlas, dominio público) a trazados SVG.
// Salida: assets/mapa-region.json  { viewBox, paises: [{ id, nombre, d }] }
// Uso: node tools/bake_mapa.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";

const topo = JSON.parse(readFileSync(new URL("../node_modules/world-atlas/countries-50m.json", import.meta.url)));
const fc = feature(topo, topo.objects.countries);
// América Latina: de México a Chile/Argentina
const ids = new Set(["484", "320", "084", "222", "340", "558", "188", "591", "170", "862", "328", "740", "254", "218", "604", "076", "068", "600", "032", "858", "152", "192", "214", "332", "388", "780", "044", "630"]);
const region = { type: "FeatureCollection", features: fc.features.filter((f) => ids.has(f.id)) };
const W = 900, H = 1100;
const proj = geoMercator().fitSize([W, H], region);
const path = geoPath(proj);
const paises = region.features.map((f) => ({ id: f.id, nombre: f.properties.name, d: path(f) }));
const c = (lon, lat) => proj([lon, lat]).map((v) => Math.round(v));
writeFileSync(
  new URL("../assets/mapa-region.json", import.meta.url),
  JSON.stringify({ viewBox: `0 0 ${W} ${H}`, paises, centros: { colombia: c(-73.5, 4.5), mexico: c(-102, 23.5), chile: c(-71, -33) } }),
);
console.log("países:", paises.length, "bytes:", JSON.stringify(paises).length);
