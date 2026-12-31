"""Gera docs/psi-talk-manual-do-usuario.pdf.
Uso: python3 scripts/manual/manual.py PASTA_DAS_CAPTURAS   (PNG das telas, ic.json com os ícones e logo.txt)"""
import base64, html, io, json, os, re, sys
from PIL import Image
from playwright.sync_api import sync_playwright
from pypdf import PdfReader
IMG = sys.argv[1]; AQ = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(AQ, '../../docs/psi-talk-manual-do-usuario.pdf')
IC = json.load(open(f'{IMG}/ic.json')); LOGO = open(f'{IMG}/logo.txt').read()
def jpg(n, w, corte=None):
    m = Image.open(f'{IMG}/{n}.png').convert('RGB')
    if corte: m = m.crop((0, int(m.height * corte[0]), m.width, int(m.height * corte[1])))
    if m.width > w: m = m.resize((w, round(m.height * w / m.width)), Image.LANCZOS)
    b = io.BytesIO(); m.save(b, 'JPEG', quality=86); return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
def tel(n, leg, corte=None): return f'<figure class="tel"><img src="{jpg(n, 560, corte)}" alt="{html.escape(leg)}"><figcaption>{leg}</figcaption></figure>'
def telas(*l): return f'<div class="telas n{len(l)}">' + ''.join(tel(*x) for x in l) + '</div>'
def larga(n, leg): return f'<figure class="larga"><img src="{jpg(n, 1500)}" alt="{html.escape(leg)}"><figcaption>{leg}</figcaption></figure>'
def ic(n, t=26): return f'<img class="ic" style="width:{t}px;height:{t}px" src="{IC[n]}" alt="">'
def cx(tipo, t, x): return f'<div class="cx {tipo}"><b>{t}</b> {x}</div>'
def tab(cab, lin, c=''): return f'<table class="{c}"><thead><tr>' + ''.join(f'<th>{x}</th>' for x in cab) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(f'<td>{x}</td>' for x in l) + '</tr>' for l in lin) + '</tbody></table>'
def pas(*l): return '<ol class="pas">' + ''.join(f'<li>{x}</li>' for x in l) + '</ol>'
def lis(*l): return '<ul>' + ''.join(f'<li>{x}</li>' for x in l) + '</ul>'
SEC = []
def H1(t, sub=''): SEC.append((1, t)); return f'<h1 id="s{len(SEC)}">{t}</h1>' + (f'<p class="lead">{sub}</p>' if sub else '')
def H2(t): SEC.append((2, t)); return f'<h2 id="s{len(SEC)}">{t}</h2>'
exec(open(os.path.join(AQ, 'texto.py'), encoding='utf8').read())
CSS = open(os.path.join(AQ, 'manual.css')).read()
def monta(pg):
    toc = ''.join(f'<a class="t{n}" href="#s{i}"><span>{re.sub("<[^>]+>", "", t)}</span><i></i><b>{pg.get(i, "")}</b></a>' for i, (n, t) in enumerate(SEC, 1))
    return f'<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>psi.talk: manual do usuário</title><style>{CSS}</style></head><body>{CAPA}<section class="sum"><div class="h">Sumário</div><nav>{toc}</nav></section>{CORPO}</body></html>'
def pdf(h, out):
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox']); g = b.new_page(); g.set_content(h); g.wait_for_timeout(1200)
        g.pdf(path=out, format='A4', print_background=True, prefer_css_page_size=True, tagged=True, outline=True, display_header_footer=True, header_template='<span></span>',
              footer_template='<div style="font:8pt Inter,sans-serif;color:#5a6773;width:100%;padding:0 18mm;display:flex;justify-content:space-between"><span>psi.talk · Manual do usuário · dezembro de 2026</span><span class="pageNumber"></span></div>'); b.close()
def paginas(f):
    r = PdfReader(f); d = {}
    for n, dest in r.named_destinations.items():
        k = n.lstrip('/'); 
        if re.fullmatch(r's\d+', k): d[int(k[1:])] = r.get_destination_page_number(dest) + 1
    return d
pdf(monta({}), OUT); d = paginas(OUT); assert len(d) == len(SEC), (len(d), len(SEC))
pdf(monta(d), OUT); assert paginas(OUT) == d; print(len(PdfReader(OUT).pages), 'páginas', os.path.getsize(OUT) // 1024, 'KB')
