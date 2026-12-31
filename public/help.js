/* Ajuda em balões de quadrinhos.
   - Só aparece quando a pessoa pede: botão "?", ícone Guia ou Alt+G. Nada abre sozinho.
   - Um balão por vez, com a seta apontando para o item em evidência na tela em que a pessoa está.
   - Qualquer clique fora do balão fecha. Se o clique for no item em evidência, ele também funciona.
   Os passos são escolhidos pelo que está visível: a lista P cobre todas as telas. */
(function () {
  'use strict';
  const E = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const css = document.createElement('style');
  css.textContent = `.hp{position:fixed;z-index:200005;background:transparent;cursor:pointer}
#hring{position:fixed;z-index:200004;pointer-events:none;border-radius:16px;border:3px solid #ffcb45;box-shadow:0 0 0 3px #14202b,0 0 0 200vmax rgba(8,15,24,.5)}
#htail{position:fixed;inset:0;width:100%;height:100%;z-index:200013;pointer-events:none;overflow:visible}#htail path{fill:#fffdf4;stroke:#14202b;stroke-width:3;stroke-linejoin:round}
#hbox{position:fixed;z-index:200012;box-sizing:border-box;width:min(330px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;background:#fffdf4 radial-gradient(#ffcb4540 1.3px,transparent 1.500px) 0 0/9px 9px;color:#14202b;border:3px solid #14202b;border-radius:26px;box-shadow:6px 6px 0 #14202b;padding:16px 18px 14px;font:16px/1.45 Inter,system-ui,sans-serif}
#hbox[hidden],#htail[hidden],#hring[hidden],.hp[hidden]{display:none}#hbox.pop{animation:hpop .24s cubic-bezier(.3,1.5,.6,1)}@keyframes hpop{from{transform:scale(.86);opacity:0}}
#hbox h2{font-size:18px;line-height:1.25;margin:0 0 4px;font-weight:800;padding-right:40px;color:inherit}#hbox p{margin:0}
#hbox .hx{position:absolute;top:6px;right:6px;width:44px;height:44px;border:0;background:none;color:inherit;font-size:24px;line-height:1;padding:0;border-radius:50%;cursor:pointer}
#hbox .hn{display:flex;align-items:center;gap:8px;margin-top:12px}#hbox .hn span{flex:1;font-size:14px;color:#4a5661}
#hbox .hn button{font:700 15px Inter,system-ui,sans-serif;min-height:44px;padding:6px 16px;border:2.500px solid #14202b;border-radius:14px;background:#fff;color:#14202b;cursor:pointer}#hbox .hn .pri{background:#ffcb45}
#hbox :focus-visible{outline:3px solid #0b4f8a;outline-offset:2px}
@media (prefers-reduced-motion:reduce){#hbox.pop{animation:none}}[data-lvs] #hbox.pop{animation:none}`;
  document.head.append(css);
  const mk = (tag, id) => { const d = document.createElement(tag); if (id) d.id = id; d.hidden = true; document.body.append(d); return d; };
  const panes = [0, 1, 2, 3].map(() => { const d = mk('div'); d.className = 'hp'; d.setAttribute('aria-hidden', 'true'); return d; }), ring = mk('div', 'hring'), box = mk('div', 'hbox');
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-labelledby', 'hbt');
  const NS = 'http://www.w3.org/2000/svg', tail = document.createElementNS(NS, 'svg'), tp = document.createElementNS(NS, 'path'); tail.id = 'htail'; tail.setAttribute('aria-hidden', 'true'); tail.setAttribute('hidden', ''); tail.append(tp); document.body.append(tail);

  const role = () => typeof S !== 'undefined' && S.me ? S.me.role : '', pac = () => role() === 'paciente', V = () => typeof S === 'undefined' ? '' : (S.me ? S.me.id : '') + '|' + S.view + '|' + (S.room || '') + '|' + (window.PSI ? PSI.state.tab : '') + '|' + (S.view === 'psitalk' && window.PSITALK ? PSITALK.state.st : '');
  const lv = k => `.lvh [data-a=lvpsi][data-p=${k}]`;
  // [seletor, título, explicação]. A ordem é a dos passos.
  const P = [
    ['.login form', 'Entrar', 'Use o seu usuário ou e-mail e a senha.'],
    ['.ql', 'Escolha um papel', 'Na demonstração não há senha. Entre como médica, paciente ou administrador e veja a tela de cada um.'],
    ['.login .flagrow', 'Idioma', 'Toque numa bandeira para trocar o idioma.'],
    ['#psihelp', 'Ajuda agora', 'Funciona sem entrar na conta. Mostra 192 e 188 na hora.'],
    ['.tpf', () => pac() ? 'Conte como você está' : 'Conte aqui', () => pac() ? 'Escreva do seu jeito. Nada é enviado antes de você escolher.' : 'Escreva o caso ou o que quer abrir, como “agenda” ou “prontuário da Sofia”.'],
    ['.tpf .mic', 'Prefere falar?', 'Toque, fale e toque de novo para parar. O texto aparece na caixa para você conferir.'],
    ['.tph .tpk', 'Exemplo', 'Preenche a caixa com um caso fictício para você testar.'],
    ['.lvh [data-a=psicare]', 'As pessoas primeiro', 'Um toque abre tudo da pessoa, já com o próximo passo. Quem precisa de atenção vem na frente.'],
    [lv('phq9'), 'Como estou', 'Nove perguntas, uma por tela. Leva cerca de dois minutos.'],
    [lv('ajuda'), 'Ajuda agora', 'Telefones de emergência e o seu plano para momentos difíceis, juntos.'],
    ['[data-a=lvmais]', 'Mais', 'As outras funções ficam guardadas aqui.'],
    // psi.talk
    ['.tps .tpa', 'Segurança', 'Este aviso vem de regras fixas, não da IA. Resolva antes de seguir.'],
    ['.tps .tpw .tpo', 'Uma pergunta por vez', 'Toque na resposta. Se não souber, use Pular.'],
    ['.tpv', 'O que eu entendi', 'Confira cada campo. Toque para corrigir ou completar.'],
    ['[data-a=tppensar]', 'Pensar no caso', 'Gera um rascunho e uma segunda leitura. O custo em créditos está no botão.'],
    ['.tpq', 'Cartas do rascunho', 'Deslize para o lado. Toque só no que você vai adotar.'],
    ['.tpn', 'Passar as cartas', 'As setas fazem o mesmo que deslizar.'],
    ['[data-a=tpfim]', 'Montar a conduta', 'Leva o que você marcou para um texto que você pode editar.'],
    ['#tpco', 'Seu texto', 'Edite à vontade. Só isto será registrado.'],
    ['#tpdi', 'Diretriz', 'Informe a fonte que sustenta a conduta.'],
    ['[data-a=tpreg]', 'Registrar', 'Guarda a conduta no prontuário, com data e autor.'],
    ['.tpg', 'Pacotes de créditos', 'Toque em um pacote para comprar.'],
    ['.tps [data-a=tpcar]', 'Seu saldo', 'Mostra quantos créditos restam. Toque para comprar.'],
    // telas de saúde mental
    ['.cnb', 'Próximo passo', 'Eu olho escalas, avaliações e plano e digo o que falta.'],
    ['#psiseg', 'Segurança', 'Avaliação e plano num só lugar. Um botão salva tudo. A prioridade é decisão sua.'],
    ['.cne', 'Escalas', 'O gráfico mostra a evolução. Aplicar leva a uma pergunta por tela.'],
    ['.cnn.c', 'Mais sobre a pessoa', 'Técnicas, rede e registros abrem aqui mesmo.'],
    ['#psi-pid', 'Paciente', 'Tudo nesta tela é desta pessoa. Troque aqui.'],
    ['.psi .lvp', 'Progresso', 'Quanto já foi respondido.'],
    ['.psi .lvg.two', 'Escolha uma resposta', 'Um toque responde e passa para a próxima. Dá para voltar e revisar antes de enviar.'],
    ['.psi :not(.cne)>[data-a=psiscale]:not(.cnp)', 'Aplicar a escala', 'Uma pergunta por tela. O resultado entra no gráfico.'],
    ['.psi label.ck', 'O que está presente', 'Pergunte com calma e marque o que ouvir.'],
    ['.psi .psil', 'Prioridade', 'A decisão é sua. Cada opção diz o próximo passo.'],
    ['.psi .lvg.three', 'Toque para abrir', 'Cada ícone abre uma parte logo abaixo.'],
    ['.psi [data-a=psiopen]', 'Lista por prioridade', 'Quem precisa de atenção vem primeiro. Toque para abrir.'],
    // conversa e demais telas
    ['#lvf', 'Buscar', 'Digite parte do nome.'],
    ['.lvh [data-a=lvpeer]', 'Escolha a pessoa', 'Toque para abrir.'],
    ['.chat .msgs', 'Conversa', 'As mensagens desta pessoa ficam aqui.'],
    ['.chat .in textarea,.chat .in input,.chat [placeholder^=Enviar]', 'Escrever', 'Digite e envie. Os botões ao lado anexam e gravam.'],
    ['[data-a=lvz]', 'Tamanho do texto', 'Três tamanhos. Toque para alternar.'],
    ['[data-a=lvct]', 'Alto contraste', 'Cores mais fortes para ler melhor.'],
    // visão completa
    ['html:not([data-lv]) .rail', 'Seções', 'Cada ícone abre um grupo do menu.'],
    ['html:not([data-lv]) aside.list', 'Menu', 'Pessoas, grupos e funções. Toque num título para recolher.'],
    ['html:not([data-lv]) aside.panel', 'Painel', 'Tarefas, calendário e resumo do paciente em foco.'],
    // cabeçalho
    ['.lvb[data-a=lvsay]', 'Ouvir', 'Lê a tela em voz alta.'],
    ['.lvb[data-a=lvacc]', 'Acessibilidade', 'Texto maior, alto contraste e parar animações.'],
    ['.lvb[data-a=lvhome],.lvb[data-a=lvback]', 'Voltar', 'Volta sem perder o que foi registrado.']
  ];
  let steps = null, i = 0, shown = false, raf = 0, key = '', from = null;
  const vis = el => { if (!el || !el.isConnected) return false; const r = el.getBoundingClientRect(); return r.width > 8 && r.height > 8 && getComputedStyle(el).visibility !== 'hidden'; };
  const find = s => { try { return [...document.querySelectorAll(s)].find(vis) || null; } catch { return null; } };
  const txt = x => typeof x === 'function' ? x() : x;
  function daTela() {
    const l = P.filter(p => find(p[0])).map(([sel, t, x]) => ({ sel, t: txt(t), x: txt(x) })), h = find('.chat .tb h2'), d = typeof S !== 'undefined' && typeof HDESC !== 'undefined' && HDESC[S.view];
    if (h && d && !['psi', 'psitalk', 'chat'].includes(S.view)) l.unshift({ sel: '.chat .tb h2', t: h.textContent.trim(), x: d + '.' });
    return l;
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(Math.max(a, b), v));
  function layout() {
    raf = 0; if (!shown) return; if (V() !== key) return close(); const el = find(steps[i].sel); if (!el) return close();
    const W = innerWidth, H = innerHeight, q = el.getBoundingClientRect(), g = 6, r = { l: clamp(q.left - g, 3, W), t: clamp(q.top - g, 3, H), r: clamp(q.right + g, 0, W - 3), b: clamp(q.bottom + g, 0, H - 3) };
    [[0, 0, W, r.t], [0, r.b, W, H - r.b], [0, r.t, r.l, r.b - r.t], [r.r, r.t, W - r.r, r.b - r.t]].forEach((a, k) => { const p = panes[k]; p.hidden = a[2] <= 0 || a[3] <= 0; p.style.cssText = `left:${a[0]}px;top:${a[1]}px;width:${a[2]}px;height:${a[3]}px`; });
    ring.style.cssText = `left:${r.l}px;top:${r.t}px;width:${r.r - r.l}px;height:${r.b - r.t}px`;
    const bw = box.offsetWidth, bh = box.offsetHeight, m = 30, cx = (r.l + r.r) / 2, cy = (r.t + r.b) / 2; let x, y, lado;
    if (H - r.b >= bh + m + 14) { lado = 'b'; x = cx - bw / 2; y = r.b + m; } else if (r.t >= bh + m + 8) { lado = 't'; x = cx - bw / 2; y = r.t - m - bh; }
    else if (W - r.r >= bw + m + 14) { lado = 'r'; x = r.r + m; y = cy - bh / 2; } else if (r.l >= bw + m + 8) { lado = 'l'; x = r.l - m - bw; y = cy - bh / 2; }
    else { lado = 'b'; x = cx - bw / 2; y = H - bh - 18; }   // o item ocupa a tela: o balão fica embaixo e aponta para dentro dele
    x = clamp(x, 12, W - bw - 18); y = clamp(y, 8, H - bh - 14); box.style.left = x + 'px'; box.style.top = y + 'px';
    const k = 13, z = 1.5, d = H - r.b >= bh + m + 14 ? 0 : 1; let p;
    if (lado === 'b' || lado === 't') { const bx = clamp(cx, x + 44, x + bw - 44), tx = clamp(cx, bx - 40, bx + 40), by = lado === 'b' ? y + z : y + bh - z, ty = lado === 't' ? r.b && r.t - 1 : d ? y - 26 : r.b + 1, my = (by + ty) / 2; p = `M${bx - k} ${by}Q${bx - k / 2} ${my} ${tx} ${ty}Q${bx + k / 1.4} ${my} ${bx + k} ${by}`; }
    else { const by = clamp(cy, y + 40, y + bh - 40), ty = clamp(cy, by - 40, by + 40), bx = lado === 'r' ? x + z : x + bw - z, tx = lado === 'r' ? r.r + 1 : r.l - 1, mx = (bx + tx) / 2; p = `M${bx} ${by - k}Q${mx} ${by - k / 2} ${tx} ${ty}Q${mx} ${by + k / 1.4} ${bx} ${by + k}`; }
    tp.setAttribute('d', p);
  }
  const queue = () => { if (shown && !raf) raf = requestAnimationFrame(layout); };
  function go(n) {
    if (!steps) return; const dir = n < i ? -1 : 1; i = clamp(n, 0, steps.length - 1); while (!find(steps[i].sel) && steps[i + dir]) i += dir; const s = steps[i], el = find(s.sel); if (!el) return close();
    const r = el.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight - 200) el.scrollIntoView({ block: r.height > innerHeight * .5 ? 'start' : 'center', inline: 'nearest' });
    ring.hidden = box.hidden = false; tail.removeAttribute('hidden');
    box.innerHTML = `<h2 id="hbt">${E(s.t)}</h2><p aria-live="polite">${E(s.x)}</p><button class="hx" data-hg="close" aria-label="Fechar a explicação">×</button><div class="hn"><span>${steps.length > 1 ? `${i + 1} de ${steps.length}` : ''}</span>${i ? '<button data-hg="prev">Voltar</button>' : ''}<button class="pri" data-hg="${i < steps.length - 1 ? 'next' : 'close'}">${i < steps.length - 1 ? 'Próximo' : 'Entendi'}</button></div>`;
    box.classList.remove('pop'); void box.offsetWidth; box.classList.add('pop'); layout(); if (shown) box.querySelector('.pri').focus({ preventScroll: true });
  }
  function close() { if (!shown) return; shown = false; cancelAnimationFrame(raf); raf = 0; for (const p of panes) p.hidden = true; ring.hidden = box.hidden = true; tail.setAttribute('hidden', ''); if (from && from.isConnected && box.contains(document.activeElement)) from.focus({ preventScroll: true }); }
  function open() { close(); steps = daTela(); if (!steps.length) return; from = document.activeElement; key = V(); shown = true; i = 0; go(0); }
  // qualquer clique fora fecha; sobre a sombra ele não passa adiante, no item em evidência passa
  document.addEventListener('click', e => { if (!shown || box.contains(e.target)) return; if (panes.includes(e.target)) { e.preventDefault(); e.stopPropagation(); } close(); }, true);
  box.addEventListener('click', e => { const t = e.target.closest('[data-hg]'); if (!t) return; const a = t.dataset.hg; if (a === 'close') close(); else go(a === 'next' ? i + 1 : i - 1); });
  document.addEventListener('keydown', e => {
    if (e.altKey && (e.key === 'g' || e.key === 'G')) { e.preventDefault(); return shown ? close() : open(); }
    if (!shown) return; if (e.key === 'Escape') { e.stopPropagation(); return close(); }
    if (e.key === 'Tab') { const b = [...box.querySelectorAll('button')], k = b.indexOf(document.activeElement); e.preventDefault(); b[(k + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus(); }
  }, true);
  addEventListener('resize', queue); document.addEventListener('scroll', queue, true);
  new MutationObserver(l => { if (shown && l.some(m => !box.contains(m.target) && m.target !== ring && m.target !== tp && !panes.includes(m.target))) queue(); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
  window.HELP = { open, close, go, runApp: open, get active() { return shown; }, get steps() { return steps; } };
})();
