"""Monta demo/index.html (demonstração em arquivo único) a partir do código atual. Uso: python3 scripts/demo-mental.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parent.parent; rd = lambda p: (R / p).read_text()
puro = lambda p: re.sub(r'^import .*$', '', re.sub(r'^export ', '', rd(p), flags=re.M), flags=re.M)
nomes = 'SEG,FALTAS,extrairLocal,faltando,exemplo,seguranca'
sim = '(()=>{/* API simulada: mesmas regras do servidor, sem IA e sem rede */\n' + puro('src/psiLogic.js') + '\nconst PP=(()=>{' + puro('src/psiPensar.js') + '\nreturn{' + nomes + '}})();\n' + rd('scripts/demo/simulacao.js') + '})();'
mod = [rd('public/' + p) for p in ('voxel.js', 'psi.js', 'leve.js', 'psitalk.js')] + [rd('scripts/demo/guia.js')]
s = lambda x: '<script>' + x + '</script>'
h = rd('scripts/demo/base.html').replace('<!--HELP-->', rd('public/help.js')).replace('<!--SIM-->', s(sim)).replace('<!--MOD-->', ''.join(map(s, mod)))
(R / 'demo/index.html').write_text(h); print(len(h) // 1024, 'KB')
