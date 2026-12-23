#!/usr/bin/env python3
"""Genera index.html insertando data.json y, si existen SUPABASE_URL y SUPABASE_ANON_KEY, la conexión a Supabase."""
import base64
import hashlib
import json
import os
import shutil
import sys

def lee(ruta):
    return open(ruta, encoding="utf-8").read()


def fuente(nombre, ruta):        # tipografías incrustadas: la web y las imágenes no dependen de ningún servicio externo
    b64 = base64.b64encode(open(ruta, "rb").read()).decode()
    return f'@font-face{{font-family:"{nombre}";font-weight:1 1000;font-display:swap;src:url(data:font/woff2;base64,{b64}) format("woff2")}}'


tpl = lee("template.html").replace("/*CARTAS*/", lee("src/cartas.js")).replace("/*GORROS*/", lee("src/gorros.js")).replace("/*MOVIL*/", lee("src/movil.js")).replace("/*EFECTOS*/", lee("src/efectos.js")).replace("/*ALBUM*/", lee("src/album.js")).replace("/*ESTILOS*/", lee("src/estilos.css"))
sin_fuentes = tpl
tpl = tpl.replace("/*FUENTES*/", fuente("Titulos", "assets/titulos.woff2") + fuente("Texto", "assets/texto.woff2"))


def recortes(en_archivos):       # en la web, retratos HD en archivos aparte (cargan cuando hacen falta); en el resto, incrustados
    out = json.loads(lee("assets/recortes.json"))
    for k, v in out.items():
        crudo = open(f"assets/recortes/{k}.webp", "rb").read()
        if en_archivos:
            v["u"] = f"img/{k}-{hashlib.sha1(crudo).hexdigest()[:8]}.webp"
            os.makedirs("site/img", exist_ok=True)
            open("site/" + v["u"], "wb").write(crudo)
        else:
            v["u"] = "data:image/webp;base64," + base64.b64encode(crudo).decode()
    return json.dumps(out, separators=(",", ":"))


if "--ficticio" in sys.argv:       # versión de pruebas: jugadores inventados, sin servidor y sin tocar la web real
    sys.path.insert(0, "scripts")
    from datos_ficticios import anonimiza
    codigo, d, r = anonimiza(sin_fuentes, json.load(open("data.json", encoding="utf-8")), json.loads(recortes(False)))
    codigo = codigo.replace("/*FUENTES*/", fuente("Titulos", "assets/titulos.woff2") + fuente("Texto", "assets/texto.woff2"))
    codigo = codigo.replace("/*DATA*/", json.dumps(d, ensure_ascii=False)).replace("/*CONFIG*/", "null").replace("<!--SUPABASE_SCRIPT-->", "")
    os.makedirs("site-prueba", exist_ok=True)
    open("site-prueba/index.html", "w", encoding="utf-8").write('<!doctype html><html lang="es"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">' + codigo.replace("/*RECORTES*/", json.dumps(r)) + "</html>")
    print("site-prueba/index.html generado con jugadores inventados")
    raise SystemExit

data = json.dumps(json.load(open("data.json", encoding="utf-8")), ensure_ascii=False, separators=(",", ":"))
url, key = os.environ.get("SUPABASE_URL"), os.environ.get("SUPABASE_ANON_KEY")
if (key or "").startswith("eyJ") and "oxbjflzjyupnuqqmjiuc" in (url or ""):      # Supabase retira las claves antiguas a finales de 2026; esta es la pública nueva
    key = "sb_publishable_cSoa2pg01Rcrd_u2rRHRuA_04_VQfOk"
cfg = json.dumps({"url": url, "key": key}) if url and key else "null"
lib = ('<script src="supabase-2.45.4.js"></script>'
       if cfg != "null" else "")
html = tpl.replace("/*DATA*/", data).replace("/*CONFIG*/", cfg).replace("<!--SUPABASE_SCRIPT-->", lib)
open("index.html", "w", encoding="utf-8").write(html.replace("/*RECORTES*/", recortes(False)))   # versión para el Artifact (sin envoltorio)

# Versión autónoma para publicar en una web (GitHub Pages)
os.makedirs("site", exist_ok=True)
sb = url if cfg != "null" else ""
# Política de contenido: la web solo puede hablar con ella misma y con nuestra base de datos, así ningún código ajeno podría sacar datos
csp = ("default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; "
       f"connect-src 'self' data: blob: {sb}; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'self'")
page = ('<!doctype html><html lang="es"><head><meta charset="utf-8">'
        f'<meta http-equiv="Content-Security-Policy" content="{csp}">'
        '<meta name="robots" content="noindex,nofollow,noarchive,noimageindex"><meta name="referrer" content="no-referrer">'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
        '<meta name="theme-color" content="#0b8344"><meta name="mobile-web-app-capable" content="yes">'
        '<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Truskulus">'
        '<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icono-180.png"><link rel="icon" href="icono-192.png">'
        '<script>if("serviceWorker" in navigator&&location.protocol==="https:")addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}))</script>' + html.replace("/*RECORTES*/", recortes(True)) + "</html>")
open("site/index.html", "w", encoding="utf-8").write(page)
for f in os.listdir("assets/app"):       # icono, instalación en el móvil y copia para cuando no hay cobertura
    shutil.copy("assets/app/" + f, "site/" + f)
shutil.copy("assets/lib/supabase-2.45.4.js", "site/")      # servida desde aquí: sin terceros que vean quién entra
# Versión sin servidor (solo para generar la publicación semanal desde la automatización; no se publica)
os.makedirs("site-local", exist_ok=True)
local = tpl.replace("/*DATA*/", data).replace("/*CONFIG*/", "null").replace("<!--SUPABASE_SCRIPT-->", "")
open("site-local/index.html", "w", encoding="utf-8").write('<!doctype html><html lang="es"><head><meta charset="utf-8">'
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">' + local.replace("/*RECORTES*/", recortes(False)) + "</html>")
print("index.html y site/index.html generados", "con Supabase" if lib else "en modo local")
