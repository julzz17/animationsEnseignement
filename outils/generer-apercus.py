# Génère les images d'aperçu de chaque animation, en deux versions :
#   apercus/<niveau>/<titre>.webp        → mode sombre
#   apercus-clair/<niveau>/<titre>.webp  → mode clair
# index.html montre la bonne selon le mode de l'appareil (et change en direct).
# Prérequis : pip install playwright pillow && playwright install chromium
from playwright.sync_api import sync_playwright
import glob, os, io
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for f in sorted(glob.glob("*secondaire/*.html")+glob.glob("Chimie/*.html")):
        for mode, dossier in (("dark","apercus"), ("light","apercus-clair")):
            pg=b.new_page(viewport={"width":1280,"height":800}, color_scheme=mode)
            fails=[]
            pg.on("requestfailed", lambda r: fails.append(r.url[:50]))
            pg.goto("file://"+os.path.abspath(f)); pg.wait_for_timeout(2500)
            png=pg.screenshot()
            im=Image.open(io.BytesIO(png)).convert("RGB").resize((640,400), Image.LANCZOS)
            out=dossier+"/"+f[:-5]+".webp"; os.makedirs(os.path.dirname(out), exist_ok=True); im.save(out,"WEBP",quality=78)
            print(out, os.path.getsize(out), fails[:2]); pg.close()
