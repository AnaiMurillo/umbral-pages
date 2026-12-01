#!/usr/bin/env python3
"""Alinea el texto del guión v4 (en forma de subtítulo) con las marcas por palabra de Whisper.

Entrada:  audio-src/whisper_medium_es.json  (npx hyperframes transcribe, modelo medium, es)
Salida:   timing.json  (palabras del guión con sus tiempos, frases de subtítulo y escenas)

Uso: python3 -I tools/build_timing.py
"""
import difflib
import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DURACION_AUDIO = 98.991  # narracion_limpia.wav: original recortado 1,18 s al inicio

# Guión v4, parte 1, con las cifras ya en números (regla de subtítulos de la instrucción).
# "|" marca un corte de frase de subtítulo (1 a 6 palabras por pastilla). "#n" marca inicio de escena.
GUION = """
#1 ¿Cuántas suscripciones | estás pagando ahora mismo… | y no usas?
#2 Seguro te ha pasado: | te inscribes en dos toques, | y cuando quieres cancelar, | el botón no aparece. | Eso tiene nombre: | patrones oscuros.
#3 Son decisiones de diseño | que te empujan | a hacer lo que quizás no harías | con un camino neutral. | Por ejemplo: | el botón de cancelar | es pequeño y gris, al fondo. | Luego vienen más pantallas, | una cuenta regresiva | y una pregunta enredada | para que dudes.
#4 Y no es raro: | autoridades de 26 países | revisaron 642 comercios | con suscripciones, | y 3 de cada 4 | usaban al menos | un patrón oscuro.
#5 ¿Funcionan? | En un experimento, | a casi 2.000 adultos | les dijeron que ya estaban inscritos | en un servicio de protección de datos, | con cobro mensual. | Si rechazarlo era un solo toque, | se quedó con el servicio | el 11%. | Con más pantallas | y preguntas confusas, | se quedó el 42%. | Era el mismo servicio: | cambió lo difícil que era irse.
#6 A eso se suma | que somos optimistas | con nuestro yo del futuro. | En gimnasios de Estados Unidos, | quienes pagaban mensual | esperaban ir casi diez veces al mes | y iban unas cuatro.
#7 ¿Y aquí? | En Colombia, desde octubre, | los operadores móviles | deben ofrecer un canal digital | para cancelar, | y no pueden usarlo | para ofrecerte retenciones. | Y en cuatro relatos | de Colombia, México y Chile | aparece frustración y sospecha.
#8 Entonces, lo que te llevas: | ahora puedes reconocerlos. | Si pagas algo que no usas, | puede que no sea solo descuido. | Mira cuántas veces lo usaste | el mes pasado, | revisa tu extracto, | decide hoy y, si cancelas, | guarda la constancia.
#9 Para entenderlo a fondo, | probarlo | y armar tu lista de salida, | revisa Umbral.
"""

# Tokens de Whisper que vienen pegados: se parten en el silencio medido (audio-src/silencios.tsv).
PARTIR = {
    "Yno": [("Y", 26.13, 26.19), ("no", 26.19, 26.27)],
    "oscuro.¿Funcionan?": [("oscuro.", 34.48, 34.74), ("¿Funcionan?", 35.3, 35.89)],
    "42%.¿Era": [("42%.", 51.3, 51.61), ("Era", 52.11, 52.32)],
    "Yaquí,": [("¿Y", 66.23, 66.35), ("aquí?", 66.35, 66.57)],
    "Yen": [("Y", 74.98, 75.03), ("en", 75.03, 75.11)],
    "sospecho.¿Entonces": [("sospecha.", 79.11, 79.31), ("Entonces", 80.06, 80.66)],
}


def norm(t: str) -> str:
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    t = re.sub(r"[¿?¡!.,:;…\"“”()]", "", t)
    t = t.replace("2.000", "2000")
    return {"tres": "3", "cuatro": "4"}.get(t, t)


def main():
    raw = json.loads((ROOT / "audio-src/whisper_medium_es.json").read_text())
    wh = []
    for x in raw:
        if x["text"] in PARTIR:
            wh += [{"text": a, "start": s, "end": e} for a, s, e in PARTIR[x["text"]]]
        else:
            wh.append({"text": x["text"], "start": x["start"], "end": x["end"]})

    # Guión -> palabras con frase y escena
    words, frases = [], []
    escena = 0
    for linea in GUION.strip().splitlines():
        m = re.match(r"#(\d+)\s+(.*)", linea.strip())
        escena = int(m.group(1))
        for frase in m.group(2).split("|"):
            toks = frase.split()
            fid = len(frases)
            frases.append({"id": f"f{fid}", "escena": escena, "palabras": []})
            for t in toks:
                frases[fid]["palabras"].append(len(words))
                words.append({"id": f"w{len(words)}", "text": t, "frase": fid, "escena": escena})

    a = [norm(w["text"]) for w in words]
    b = [norm(w["text"]) for w in wh]
    sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal" or (tag == "replace" and i2 - i1 == j2 - j1):
            for k in range(i2 - i1):
                words[i1 + k]["start"] = wh[j1 + k]["start"]
                words[i1 + k]["end"] = wh[j1 + k]["end"]
                if tag == "replace":
                    words[i1 + k]["whisper"] = wh[j1 + k]["text"]
        elif tag == "replace":
            # distinto número de tokens: reparte el tramo de Whisper entre las palabras del guión
            s, e = wh[j1]["start"], wh[j2 - 1]["end"]
            n = i2 - i1
            for k in range(n):
                words[i1 + k]["start"] = round(s + (e - s) * k / n, 3)
                words[i1 + k]["end"] = round(s + (e - s) * (k + 1) / n, 3)
                words[i1 + k]["whisper"] = " ".join(w["text"] for w in wh[j1:j2])
        elif tag == "delete":
            for k in range(i1, i2):
                words[k]["noEnAudio"] = True
        # "insert": palabras dichas que no están en el guión; se ignoran

    # Palabras del guión que no aparecen en el audio: tiempo interpolado (se marcan)
    for i, w in enumerate(words):
        if "start" not in w:
            prev = next((words[j] for j in range(i - 1, -1, -1) if "end" in words[j]), None)
            nxt = next((words[j] for j in range(i + 1, len(words)) if "start" in words[j]), None)
            s = prev["end"] if prev else 0.0
            e = nxt["start"] if nxt else s + 0.2
            w["start"], w["end"] = s, s
    for w in words:
        w["start"], w["end"] = round(w["start"], 3), round(w["end"], 3)

    for f in frases:
        ws = [words[i] for i in f["palabras"]]
        f["texto"] = " ".join(w["text"] for w in ws)
        f["start"] = ws[0]["start"]
        f["end"] = ws[-1]["end"]

    escenas = []
    for n in range(1, 10):
        ws = [w for w in words if w["escena"] == n and not w.get("noEnAudio")]
        escenas.append({"n": n, "primeraPalabra": ws[0]["start"], "ultimaPalabra": ws[-1]["end"]})
    # Cada escena empieza 0,3 s antes de su primera palabra (la 1 en 0) y termina donde empieza la siguiente
    for i, e in enumerate(escenas):
        e["start"] = 0.0 if i == 0 else round(e["primeraPalabra"] - 0.3, 2)
    for i, e in enumerate(escenas):
        e["end"] = escenas[i + 1]["start"] if i + 1 < len(escenas) else DURACION_AUDIO

    out = {
        "fuente": "Whisper medium (es) vía npx hyperframes transcribe; texto del guión v4 alineado",
        "duracion": DURACION_AUDIO,
        "escenas": escenas,
        "frases": frases,
        "palabras": words,
        "diferencias": [
            {"guion": w["text"], "whisper": w["whisper"], "t": w["start"]}
            for w in words
            if "whisper" in w and norm(w["text"]) != norm(w["whisper"])
        ]
        + [{"guion": w["text"], "whisper": None, "t": w["start"]} for w in words if w.get("noEnAudio")],
    }
    (ROOT / "timing.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
    for e in escenas:
        print(f"escena {e['n']}: {e['start']:6.2f} → {e['end']:6.2f}")
    print("diferencias:")
    for d in out["diferencias"]:
        print("  ", d)


if __name__ == "__main__":
    main()
