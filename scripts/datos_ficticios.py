"""Sustituye a los jugadores por otros inventados (nombre, dorsal, identificador, foto y retrato).

Lo usa `python3 build.py --ficticio` para generar site-prueba/, la versión con la que se prueba la app
sin enseñar datos personales a nadie, tampoco a una IA. Las estadísticas se conservan para que todo se comporte igual.
"""
import base64
import io
import re

INVENTADOS = ["Bruno Vidal", "Leo Marín", "Hugo Prado", "Iker Solana", "Nico Ferrer", "Dani Robles", "Álex Montes", "Marcos Rivas",
              "Pau Serra", "Izan Cobos", "Teo Lara", "Gael Pineda", "Saúl Ortega", "Joel Campos", "Aitor Vega", "Unai Bravo",
              "Rubén Salas", "Óscar Nieto", "Biel Roca", "Martín Osuna", "Eric Luna", "Noel Parra", "Asier Gil", "Luca Mora"]


def _busto(i, w, h, fondo):
    from PIL import Image, ImageDraw
    im = Image.new("RGBA", (w, h), (238, 196, 60, 255) if fondo else (0, 0, 0, 0))
    d, piel = ImageDraw.Draw(im), [(224, 172, 138), (198, 134, 96), (241, 200, 170), (141, 92, 62)][i % 4]
    d.ellipse((-w * .02, h * .74, w * 1.02, h * 1.5), fill=(20, 110, 62))
    d.ellipse((w * .24, h * .12, w * .76, h * .82), fill=piel)
    d.pieslice((w * .22, h * .08, w * .78, h * .66), 180, 360, fill=[(40, 28, 20), (90, 60, 30), (20, 20, 24)][i % 3])
    b = io.BytesIO()
    im.save(b, "WEBP", quality=80)
    return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()


def _cambia(x, ids):
    if isinstance(x, dict):
        return {str(ids.get(int(k), k)) if str(k).isdigit() else k: _cambia(v, ids) for k, v in x.items()}
    if isinstance(x, list):
        return [_cambia(v, ids) for v in x]
    return ids.get(x, x) if type(x) is int else x


def anonimiza(codigo, data, recortes):
    """Devuelve (codigo, data, recortes) sin ningún dato personal."""
    if len(data["jugadores"]) > len(INVENTADOS):
        raise SystemExit("Faltan nombres inventados en scripts/datos_ficticios.py")
    ids = {j["userId"]: 700101 + i for i, j in enumerate(sorted(data["jugadores"], key=lambda j: j["userId"]))}
    data = {**data, "jugadores": [dict(j) for j in data["jugadores"]]}
    for j in data["jugadores"]:
        i = ids[j["userId"]] - 700101
        nombre, apellido = INVENTADOS[i].split(" ")
        j.update(userId=700101 + i, nombre=nombre, apellido=apellido, alias=None, dorsal=i + 1)
    data["estadisticas"] = {k: [{**r, "userId": ids.get(r["userId"], r["userId"])} for r in v] for k, v in data["estadisticas"].items()}
    data["fotos"] = {str(v): _busto(v, 128, 128, True) for v in ids.values()}
    recortes = _cambia(recortes, ids)
    for k, v in recortes.items():
        v["a"], v["u"] = _busto(int(k), 224, 224, False), _busto(int(k), 690, 690, False)
    codigo = re.sub(r"const EXTRAS = \[.*\];", "const EXTRAS = [];", codigo)
    codigo = re.sub(r"\b(" + "|".join(map(str, ids)) + r")\b", lambda m: str(ids[int(m[1])]), codigo)
    return codigo, data, recortes
