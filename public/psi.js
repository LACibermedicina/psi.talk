/* Edição saúde mental do psi.talk: triagem, plano de segurança, intervenções breves, rede e a área do psi.talk.
   Só aparece quando o administrador liga a edição (EDICAO=mental). Definições clínicas vêm do servidor (src/psiLogic.js). */
(() => {
  const P = { cfg: null, tab: '', pid: null, d: null, ov: null, sc: null, res: null, rk: { ach: [], nivel: '', txt: '' }, pl: null, ps: {}, sum: null, iv: '', br: null, pub: false, ask: false, busy: false };
  const on = () => !!(P.cfg && P.cfg.on), pac = () => S.me && S.me.role === 'paciente', med = () => S.me && S.me.role === 'medico', adm = () => S.me && S.me.role === 'admin', D = () => P.cfg.defs;
  const ICON = '<path d="M12 20s-7.5-4.6-7.5-10.4A4.3 4.3 0 0112 7a4.3 4.3 0 017.5 2.600C19.500 15.400 12 20 12 20z"/><path d="M7.500 12h2.300l1.400-2.500 1.800 4.500 1.200-2h2.300"/>';
  const at = HOME_APPS.findIndex(a => a[0] === 'agenda');
  HOME_APPS.splice(Math.max(0, at), 0, ['psi', 'Saúde mental', ICON, '#1d7a6f', () => adm() || (on() && (HLT(S.me.role) || pac()))]);
  HDESC.psi = 'Escalas, plano de segurança, intervenções e psi.talk';
  if (typeof APP_GROUPS !== 'undefined') APP_GROUPS[0][1].unshift('psi');
  const st = document.createElement('style');
  st.textContent = `:root[data-edicao=mental]{--ac:#1d7a6f;--ac2:#dcf0ec;--out:#2c7268}
@media (prefers-color-scheme:dark){:root[data-edicao=mental]:not([data-theme="light"]){--ac:#4fb3a4;--ac2:#17403b;--out:#22584f}}:root[data-edicao=mental][data-theme="dark"]{--ac:#4fb3a4;--ac2:#17403b;--out:#22584f}
.psi{max-width:940px;margin:0 auto;display:grid;gap:14px;font-size:15px;line-height:1.5}.psi>*{min-width:0}.psi h3{margin:0 0 6px;font-size:17px}.psi p{margin:0 0 8px}.psi .mu{font-size:13px}
.psi button,.psih button{min-height:44px}.psi input,.psi select,.psi textarea{width:100%;font:16px/1.4 inherit;font-family:inherit;padding:10px 12px;border:1px solid var(--ln);border-radius:10px;background:var(--sf);color:var(--ink)}.psi textarea{resize:vertical}.psi label{display:block;font-weight:600;font-size:14px}.psi label small{display:block;font-weight:400;color:var(--mu);font-size:13px;margin-bottom:4px}.psi label.ck{display:flex;gap:10px;align-items:center;min-height:44px;font-weight:400}.psi label.ck input{width:20px;height:20px;flex:none;accent-color:var(--ac)}
.psi .pbtn{color:#fff;background:#1d7a6f!important;border-color:#1d7a6f!important}.psi .pbtn:disabled{opacity:.5}
.psit{display:flex;gap:4px;overflow-x:auto;border-bottom:1px solid var(--ln);scrollbar-width:none}.psit button{flex:none;border:0;border-radius:0;background:none;padding:10px 12px;color:var(--mu)}.psit button.on{color:var(--ac);font-weight:600;box-shadow:inset 0 -3px var(--ac)}
.psir{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.psig{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))}
.psip{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;width:100%;text-align:left;padding:12px 4px;border:0;border-top:1px solid var(--ln);border-radius:0;background:none}.psip:first-of-type{border-top:0}.psip:hover{background:var(--ac2)}
.lv{display:inline-block;border-radius:99px;padding:2px 10px;font-size:13px;font-weight:600;background:var(--ln);color:var(--ink)}.lv.critico{background:#a32318;color:#fff}.lv.alto{background:#f6cfc9;color:#7a1a11}.lv.moderado{background:#fbe7b0;color:#5d4300}.lv.baixo{background:#cfeedd;color:#114a2b}
.psiq{border:0;margin:0;padding:12px 0;border-top:1px solid var(--ln)}.psiq legend{font-weight:600;padding:12px 0 0;float:left;width:100%}.psio{clear:both;display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:6px;padding-top:8px}.psio button{text-align:left;padding:8px 10px;font-size:14px}.psio button[aria-pressed=true],.psil button[aria-pressed=true]{background:var(--ac2);border-color:var(--ac);box-shadow:inset 0 0 0 1px var(--ac);font-weight:600}
.psil{display:grid;gap:8px}.psil button{text-align:left;padding:10px 12px}.psil small{display:block;font-weight:400;color:var(--mu);font-size:13px}
.psih{background:#7a1a11;color:#fff;border-radius:14px;padding:16px}.psih h3{color:#fff;font-size:19px;margin:0 0 6px}.psih p{margin:0 0 10px}.psih .psir a{display:grid;flex:1 1 150px;text-decoration:none;background:#fff;color:#7a1a11;border-radius:12px;padding:10px 14px;font-size:14px}.psih .psir a b{font-size:24px;line-height:1.1}
.psiw{border:1px solid #d9a33a;background:#fdf3d6;color:#4f3900;border-radius:12px;padding:10px 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}.psiw span{flex:1 1 220px}.psiw button{background:#4f3900;color:#fff;border:0}.chat>.psiw,.chat>.psih{margin:8px 12px;flex:none}
.psi pre{white-space:pre-wrap;overflow-wrap:anywhere;margin:0 0 10px;font:14px/1.5 inherit;font-family:inherit;background:var(--bg);border:1px solid var(--ln);border-radius:10px;padding:12px}.psi ol{margin:6px 0 10px;padding-left:22px}.psi li{margin:4px 0}
.psib{display:grid;place-items:center;gap:12px;padding:16px 0}.psib i{width:130px;height:130px;border-radius:50%;background:var(--ac2);border:3px solid var(--ac);transform:scale(.62)}.psib.on i{animation:psib 10s ease-in-out infinite}@keyframes psib{0%,100%{transform:scale(.62)}40%{transform:scale(1)}}
.psit2{width:100%;border-collapse:collapse;font-size:14px}.psit2 td,.psit2 th{padding:8px 4px;border-top:1px solid var(--ln);text-align:left;vertical-align:top}.psit2 td:last-child{white-space:nowrap}
#psihelp{position:fixed;left:12px;bottom:calc(92px + env(safe-area-inset-bottom,0px));z-index:200010;background:#a32318;color:#fff;border:0;border-radius:99px;min-height:44px;padding:8px 16px;font-weight:600;box-shadow:0 4px 14px #0004}
#psipub{position:fixed;inset:0;z-index:200011;background:#0009;display:grid;place-items:center;padding:14px;overflow:auto}#psipub .psih{width:min(460px,100%)}#psipub button{width:100%;margin-top:10px;background:none;color:#fff;border-color:#ffffff88}
@media(max-width:820px){[data-psiv] #ltab,[data-psiv] #homefab{display:none!important}}
@media (prefers-reduced-motion:reduce){.psib.on i{animation:none;transform:scale(1)}}`;
  document.head.append(st);
  // Texto de ajuda fixo no navegador: precisa funcionar mesmo sem servidor e sem login.
  const helpH = t => `<section class="psih" role="region" aria-label="${ES('Ajuda agora')}"><h3>${ES(t || 'Você não precisa passar por isso sozinho(a)')}</h3><p>${ES('Se há perigo agora, ligue 192 ou vá à UPA ou ao pronto-socorro mais próximo. Se puder, fique perto de alguém de confiança.')}</p><div class="psir"><a href="tel:192"><b>192</b>${ES('SAMU, emergência')}</a><a href="tel:188"><b>188</b>${ES('CVV, apoio emocional gratuito, 24 horas')}</a></div><p style="margin:10px 0 0;font-size:14px">${ES('O CAPS e a unidade básica de saúde também acolhem. As mensagens deste sistema não são acompanhadas 24 horas.')}</p></section>`;
  const lv = n => n ? `<span class="lv ${n}">${ES(D().NIVEIS[n].nome)}</span>` : '';
  const btn = (a, p, t, c = '', x = '') => `<button class="${c}" data-a="${a}" data-p="${p}" ${x}>${ES(t)}</button>`;
  const cd = h => `<section class="cd">${h}</section>`, when = t => `${fd(t)}, ${tm(t)}`;
  const area = (k, o, v, r = 3) => `<textarea id="psi-${k}" data-psi="${k}" rows="${r}" placeholder="${o || ''}">${E(v || '').replace(/[\u2063\u2064]/g, '')}</textarea>`;
  const copy = t => navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t).then(() => toast('Copiado'), () => toast('Selecione o texto e copie manualmente')) : toast('Selecione o texto e copie manualmente');
  const LV = () => !!(window.LEVE && LEVE.on()), TI = { ov: 'pacientes', esc: 'escalas', risco: 'risco', plano: 'plano', iv: 'intervencoes', ps: 'psitalk', rede: 'rede', eu: 'humor', ajuda: 'ajuda' }, IVI = { ativacao: 'ativacao', sono: 'sono', respiracao: 'respirar', problemas: 'problemas', motivacional: 'motivacional' }, PLI = { sinais: 'nuvem', sozinho: 'ativacao', lugares: 'arvore', pessoas: 'equipes', servicos: 'rede', ambiente: 'privpesq' };
  const tile = (a, p, i, t, o) => LEVE.tile(a, p, i, t, o);
  const TB = () => pac() ? [['eu', 'Como estou'], ['plano', 'Meu plano'], ['iv', 'Exercícios'], ['ajuda', 'Ajuda agora']] : [['ov', 'Pacientes'], ['esc', 'Escalas'], ['risco', 'Risco'], ['plano', 'Plano de segurança'], ['iv', 'Intervenções'], ...(med() ? [['ps', 'psi.talk']] : []), ['rede', 'Rede']];
  const pName = () => { const c = (S.con || []).find(x => x.id === P.pid) || (P.ov || []).find(x => x.id === P.pid); return c ? c.name : ''; };
  const pick = () => { if (LV() && !P.pid) return ''; const l = (S.con || []).filter(c => c.role === 'paciente'); return pac() ? '' : `<label>${ES('Paciente')}<select id="psi-pid" data-psi="pid"><option value="">${ES('Escolha')}</option>${l.map(p => `<option value="${p.id}" ${p.id === P.pid ? 'selected' : ''}>${E(p.name)}</option>`).join('')}</select></label>`; };
  const need = f => P.pid && P.d ? f() : LV() && !P.pid ? `<h3 class="lvt">${ES('Com quem é o atendimento?')}</h3>${LEVE.grid((S.con || []).filter(c => c.role === 'paciente').map(c => tile('psipk', c.id, LEVE.face(c), E(c.name))))}` : cd(`<p>${ES(P.pid ? 'Carregando…' : 'Escolha um paciente para continuar.')}</p>`);
  const last = t => (P.d.escalas || []).find(x => x.tipo === t);
  const pend = () => { const a = (P.d.escalas || []).find(x => x.alerta), r = (P.d.riscos || [])[0]; return a && (!r || new Date(r.created_at) < new Date(a.created_at)); };
  const trend = l => l.length < 2 ? '' : l[0].total < l[1].total ? 'melhorou' : l[0].total > l[1].total ? 'piorou' : 'igual';
  const ORD = { critico: 0, alto: 1, moderado: 3, baixo: 4 };
  function ovH() {
    if (!P.ov) return cd(`<p>${ES('Carregando…')}</p>`); const k = p => p.nivel === 'critico' ? 0 : p.pendente ? .5 : p.nivel ? ORD[p.nivel] : 5, l = [...P.ov].sort((a, b) => k(a) - k(b)), n = l.filter(p => p.pendente).length;
    return (n ? `<div class="psiw" role="status"><span><b>${n}</b> ${ES(n > 1 ? 'pacientes aguardam avaliação de segurança.' : 'paciente aguarda avaliação de segurança.')}</span></div>` : '') + cd(l.map(p => { const e = t => p[t] && p[t][0] ? `${D().ESCALAS[t].nome} ${p[t][0].total}/${p[t][0].max}${trend(p[t]) ? ', ' + trend(p[t]) : ''}` : ''; return `<button class="psip" data-a="psiopen" data-p="${p.id}|${p.pendente ? 'risco' : 'esc'}"><b>${E(p.name)}</b><span>${p.pendente ? `<span class="lv alto">${ES('Avaliar segurança')}</span>` : lv(p.nivel)}</span><span class="mu">${ES([e('phq9'), e('gad7')].filter(Boolean).join(' · ') || 'Sem escalas ainda')}</span><span class="mu">${ES(p.plano ? 'com plano' : 'sem plano')}</span></button>`; }).join('') || `<p>${ES('Nenhum paciente vinculado a você.')}</p>`);
  }
  // Modo leve: uma pergunta por vez, quatro respostas grandes com nível ilustrado, e revisão antes de enviar.
  function scaleStep() {
    const e = D().ESCALAS[P.sc.t], N = e.itens.length, i = P.sc.i || 0, fim = i >= N, n = P.sc.r.filter(x => x != null).length;
    const prog = `<div class="lvp" role="progressbar" aria-valuemin="0" aria-valuemax="${N}" aria-valuenow="${n}" aria-label="${ES('Respondidas')}"><i style="width:${n / N * 100}%"></i></div>`;
    if (fim) return cd(`${prog}<h3 id="psi-q" tabindex="-1">${ES('Confira antes de enviar')}</h3><ol class="lvr">${e.itens.map((q, k) => `<li><button data-a="psistep" data-p="${k}"><span>${ES(q)}</span><b>${P.sc.r[k] == null ? ES('Sem resposta') : ES(e.opcoes[P.sc.r[k]])}</b></button></li>`).join('')}</ol><div class="psir">${btn('psisend', '', 'Enviar respostas', 'pbtn', n < N || P.busy ? 'disabled' : '')}${btn('psistop', '', 'Cancelar')}</div>`);
    return cd(`${prog}<p class="mu">${ES('Pergunta')} ${i + 1} ${ES('de')} ${N}. ${ES('Nas últimas duas semanas, com que frequência isto incomodou você?')}</p><h3 class="lvq" id="psi-q" tabindex="-1">${ES(e.itens[i])}</h3>${LEVE.grid(e.opcoes.map((o, v) => tile('psians', i + '|' + v, 'nivel' + v, ES(o), { on: P.sc.r[i] === v })), 'two')}<div class="psir" style="margin-top:14px">${i ? btn('psistep', i - 1, 'Voltar') : ''}${P.sc.r[i] != null ? btn('psistep', i + 1, 'Avançar', 'pbtn') : ''}<span class="sp"></span>${btn('psistop', '', 'Cancelar')}</div>`);
  }
  function scaleForm() {
    if (LV()) return scaleStep();
    const e = D().ESCALAS[P.sc.t], n = P.sc.r.filter(x => x != null).length;
    return cd(`<h3>${ES(pac() ? e.tema : e.nome + ' · ' + e.tema)}</h3><p>${ES('Nas últimas duas semanas, com que frequência você foi incomodado(a) por estes problemas?')}</p>${e.itens.map((q, i) => `<fieldset class="psiq"><legend>${i + 1}. ${ES(q)}</legend><div class="psio">${e.opcoes.map((o, v) => `<button type="button" data-a="psians" data-p="${i}|${v}" aria-pressed="${P.sc.r[i] === v}">${ES(o)}</button>`).join('')}</div></fieldset>`).join('')}<div class="psir" style="padding-top:12px">${btn('psisend', '', 'Enviar respostas', 'pbtn', n < e.itens.length || P.busy ? 'disabled' : '')}${btn('psistop', '', 'Cancelar')}<span class="mu">${n} ${ES('de')} ${e.itens.length} ${ES('respondidas')}</span></div>`);
  }
  function chart(t) {
    const l = (P.d.escalas || []).filter(x => x.tipo === t).slice(0, 8).reverse(), e = D().ESCALAS[t]; if (!l.length) return `<p class="mu">${ES('Sem aplicações ainda.')}</p>`; if (l.length < 2) return '';
    const W = 320, H = 110, X = i => l.length < 2 ? W / 2 : 22 + i * (W - 44) / (l.length - 1), Y = v => H - 24 - v / e.max * (H - 46);
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${ES(e.nome + ': ' + l.map(x => x.total).join(', '))}"><path d="M8 ${H - 24}H${W - 8}" stroke="var(--ln)"/><polyline points="${l.map((x, i) => X(i) + ',' + Y(x.total)).join(' ')}" fill="none" stroke="var(--ac)" stroke-width="2.5"/>${l.map((x, i) => `<circle cx="${X(i)}" cy="${Y(x.total)}" r="4.500" fill="var(--ac)"/><text x="${X(i)}" y="${Y(x.total) - 9}" text-anchor="middle" font-size="13" font-weight="600">${x.total}</text>${i === 0 || i === l.length - 1 ? `<text x="${X(i)}" y="${H - 7}" text-anchor="${l.length < 2 ? 'middle' : i ? 'end' : 'start'}" font-size="12">${fd(x.created_at).slice(0, 5)}</text>` : ''}`).join('')}</svg>`;
  }
  const escH = () => P.sc ? scaleForm() : (P.res && P.res.alerta ? warnH() : '') + `<div class="psig">${['phq9', 'gad7'].map(t => { const e = D().ESCALAS[t], u = last(t); return cd(`<h3>${ES(e.nome)}</h3><p class="mu">${ES(e.tema)}</p>${chart(t)}${u ? `<p><b>${u.total}/${u.max}</b>, ${ES('intensidade')} ${ES(u.faixa)}<br><span class="mu">${when(u.created_at)} · ${ES(u.autor === 'paciente' ? 'respondida pelo paciente' : 'aplicada pelo profissional')}</span></p>` : ''}${btn('psiscale', t, 'Aplicar agora', 'pbtn')}<p class="mu" style="margin:8px 0 0">${ES('Fonte: ' + e.fonte)}</p>`); }).join('')}</div><p class="mu">${ES('Escalas rastreiam e acompanham sintomas. Não fecham diagnóstico. O paciente também pode responder pelo próprio acesso.')}</p>`;
  const warnH = () => `<div class="psiw" role="alert"><span><b>${ES('Item 9 do PHQ-9 positivo.')}</b> ${ES('Converse agora sobre segurança, qualquer que seja o total.')}</span>${btn('psitab', 'risco', 'Avaliar segurança')}</div>`;
  function riskH() {
    const r = P.rk, N = D().NIVEIS;
    return (pend() ? `<div class="psiw" role="status"><span>${ES('Há resposta positiva no item 9 ainda sem avaliação registrada.')}</span></div>` : '') + cd(`<h3>${ES('Conversa de segurança')}</h3><p>${ES('Pergunte de forma direta e com calma. Perguntar sobre suicídio não provoca a ideia. Marque o que está presente.')}</p>${D().PERGUNTAS.map(([k, t]) => `<label class="ck"><input type="checkbox" id="psi-r-${k}" data-psi="ach" value="${k}" ${r.ach.includes(k) ? 'checked' : ''}>${ES(t)}</label>`).join('')}`) +
      cd(`<h3>${ES('Prioridade do cuidado')}</h3><p class="mu">${ES('Você decide a prioridade. O sistema não calcula nem prevê risco: nenhuma lista ou pontuação faz isso com segurança.')}</p><div class="psil">${Object.entries(N).map(([k, n]) => `<button data-a="psinv" data-p="${k}" aria-pressed="${r.nivel === k}"><span class="lv ${k}">${ES(n.nome)}</span><small>${ES(n.acao)}</small></button>`).join('')}</div><label style="margin-top:12px" for="psi-rtxt">${ES('Conduta combinada')}<small>${ES('Quem acompanha, para onde vai e quando será o próximo contato')}</small></label>${area('rtxt', '', r.txt)}<div class="psir" style="margin-top:10px">${btn('psirisk', '', 'Registrar avaliação', 'pbtn', P.busy ? 'disabled' : '')}${btn('psitab', 'plano', 'Ir para o plano de segurança')}</div>`) +
      cd(`<h3>${ES('Avaliações anteriores')}</h3>${(P.d.riscos || []).map(x => `<div class="dr" style="display:block">${lv(x.nivel)} <span class="mu">${when(x.created_at)} · ${E(x.author)}</span><div>${E(x.conduta)}</div></div>`).join('') || `<p class="mu">${ES('Nenhuma registrada.')}</p>`}`) + helpH('Em risco imediato');
  }
  function planTiles() {
    const k0 = P.ps1, x = D().PLANO.find(p => p[0] === k0);
    return LEVE.grid(D().PLANO.map(([k, t], i) => tile('psiplo', k, PLI[k], (i + 1) + '. ' + ES(t), { on: k === k0, sub: (P.pl[k] || '').trim() ? ES('Preenchido') : ES('Vazio') })), 'three') + (x ? `<label style="margin-top:14px" for="psi-pl-${k0}">${ES(x[1])}<small>${ES(x[2])}</small></label><textarea id="psi-pl-${k0}" data-psi="pl" data-k="${k0}" rows="4">${E(P.pl[k0] || '').replace(/[\u2063\u2064]/g, '')}</textarea>` : `<p class="mu" style="margin-top:10px">${ES('Toque em uma parte para ler ou escrever.')}</p>`);
  }
  function planH() {
    if (!P.pl) P.pl = { ...((P.d.plano || {}).passos || {}) };
    return cd(`<h3>${ES(pac() ? 'Meu plano para momentos difíceis' : 'Plano de segurança')}</h3><p>${ES(pac() ? 'Preencha com calma, de preferência junto com o seu profissional. Ele fica guardado aqui para quando você precisar.' : 'Construa junto com a pessoa, com as palavras dela. O paciente vê e edita este plano no próprio acesso.')}</p>${LV() ? planTiles() : D().PLANO.map(([k, t, h], i) => `<label style="margin-top:12px" for="psi-pl-${k}">${i + 1}. ${ES(t)}<small>${ES(h)}</small></label><textarea id="psi-pl-${k}" data-psi="pl" data-k="${k}" rows="2">${E(P.pl[k] || '').replace(/[\u2063\u2064]/g, '')}</textarea>`).join('')}<div class="psir" style="margin-top:12px">${btn('psiplan', '', 'Salvar plano', 'pbtn', P.busy ? 'disabled' : '')}${btn('psiplcopy', '', 'Copiar plano')}</div>${P.d.plano ? `<p class="mu" style="margin-top:8px">${ES('Última versão:')} ${when(P.d.plano.created_at)} · ${E(P.d.plano.author)}</p>` : ''}<p class="mu">${ES('Estrutura baseada na Intervenção de Plano de Segurança de Stanley e Brown.')}</p>`) + helpH();
  }
  const ivH = () => {
    const l = D().INTERVENCOES.filter(i => !pac() || ['ativacao', 'respiracao', 'sono'].includes(i.id)); if (!LV()) return l.map(ivCard).join('');
    const x = l.find(i => i.id === P.iv); return LEVE.grid(l.map(i => tile('psiiv', i.id, IVI[i.id], ES(i.nome), { on: P.iv === i.id, sub: ES(i.min) })), 'three') + (x ? ivCard(x) : `<p class="mu">${ES('Toque em uma técnica para ver o passo a passo.')}</p>`);
  };
  const ivCard = i => { const o = P.iv === i.id; return cd(`${LV() ? `<h3>${ES(i.nome)}</h3><p class="mu">${ES(i.para)}</p>` : IVBTN(i, o)}${o ? `${i.timer ? `<div class="psib ${P.br ? 'on' : ''}"><i aria-hidden="true"></i><b id="psibt" role="status">${ES(P.br ? 'Inspire' : 'Pronto para começar')}</b>${btn('psibr', '', P.br ? 'Parar' : 'Começar', 'pbtn')}</div>` : ''}${pac() && !i.timer ? `<p style="margin-top:10px">${ES('Combine com o seu profissional como usar este exercício.')}</p>` : ''}<ol>${i.passos.map(x => `<li>${ES(x)}</li>`).join('')}</ol><p class="mu">${ES('Fonte: ' + i.fonte)}</p>` : ''}`); };
  const IVBTN = (i, o) => `<button class="psip" style="padding:0" data-a="psiiv" data-p="${i.id}" aria-expanded="${o}"><b>${ES(i.nome)}</b><span class="mu">${ES(i.min)}</span><span class="mu">${ES(i.para)}</span><span class="mu">${ES(o ? 'Fechar' : 'Abrir')}</span></button>`;
  const psH = () => cd(`<h3>psi.talk</h3><p>${ES('Conte o caso por texto ou voz, confira o que foi entendido e receba um rascunho para revisar.')}</p>${btn('psitalk', '', 'Abrir psi.talk', 'pbtn')}`) + cd(`<h3>${ES('Condutas registradas')}</h3>${(P.d.condutas || []).map(x => `<div class="dr" style="display:block"><span class="mu">${when(x.created_at)} · ${E(x.author)}</span><div style="white-space:pre-wrap">${E(x.texto)}</div><span class="mu">${ES('Diretriz:')} ${E(x.diretriz)}</span></div>`).join('') || `<p class="mu">${ES('Nenhuma ainda.')}</p>`}<p class="mu" style="margin-top:8px">${ES('Para emitir a receita com QR, use Documentos no painel do paciente.')}</p>`);
  const redeH = () => cd(`<h3>${ES('Para onde encaminhar na RAPS')}</h3>${D().REDE.map(([n, d, o]) => `<div class="dr" style="display:block"><b>${ES(n)}</b><div>${ES(d)}</div><span class="mu">${ES(o)}</span></div>`).join('')}<p class="mu" style="margin-top:8px">${ES('A oferta varia por município. Confirme os serviços e fluxos da sua rede.')}</p>`) + helpH('Em risco imediato');
  const euH = () => P.sc ? scaleForm() : (P.res ? (P.res.alerta ? helpH('Obrigado por contar. Isso é importante') + cd(`<p>${ES(P.res.avisados ? 'Seu profissional recebeu um aviso, mas pode não ver na hora. Se piorar ou se sentir em perigo, ligue agora.' : 'Fale com alguém de confiança ou ligue agora. Não espere uma resposta por aqui.')}</p>${btn('psitab', 'plano', 'Abrir meu plano', 'pbtn')}`) : cd(`<h3>${ES('Respostas enviadas')}</h3><p>${ES('Obrigado. Seu profissional vai ver e conversar com você sobre elas.')}</p>`)) : '') + cd(`<h3>${ES('Como você tem estado?')}</h3><p>${ES('São perguntas curtas sobre as últimas duas semanas. Não há resposta certa.')}</p>${LV() ? LEVE.grid([tile('psiscale', 'phq9', 'humor', ES('Humor e energia')), tile('psiscale', 'gad7', 'ansiedade', ES('Ansiedade e preocupação'))], 'two') : `<div class="psir">${btn('psiscale', 'phq9', 'Humor e energia', 'pbtn')}${btn('psiscale', 'gad7', 'Ansiedade e preocupação', 'pbtn')}</div>`}`) + cd(`<h3>${ES('Envios anteriores')}</h3>${(P.d.escalas || []).map(x => `<div class="dr"><span>${ES(x.tipo === 'phq9' ? 'Humor e energia' : 'Ansiedade e preocupação')}</span><span class="mu" style="margin-left:auto">${when(x.created_at)}</span></div>`).join('') || `<p class="mu">${ES('Nenhum ainda.')}</p>`}`);
  const admH = () => cd(`<h3>${ES('Edição saúde mental')}</h3><p>${ES(on() ? 'Ligada para médicos, demais profissionais de saúde e pacientes.' : 'Desligada. Ao ligar, a área Saúde mental aparece para profissionais de saúde e pacientes.')}</p>${btn('psied', on() ? 'geral' : 'mental', on() ? 'Desligar edição' : 'Ligar edição', 'pbtn')}`) + (window.PSITALK ? PSITALK.admH() : '');
  const stripH = t => P.sc ? '' : `<nav class="lvs" aria-label="${ES('Saúde mental')}">${TB().map(([k, l]) => tile('psitab', k, TI[k], ES({ iv: pac() ? l : 'Técnicas', plano: pac() ? l : 'Segurança' }[k] || l), { cur: t === k })).join('')}</nav>`;
  CENTER.psi = () => {
    if (adm()) return bar('Saúde mental') + `<div class="cv"><div class="psi">${admH()}</div></div>`;
    if (!on()) return bar('Saúde mental') + '<div class="cv"></div>';
    const t = P.tab || (P.tab = TB()[0][0]), V = { ov: ovH, esc: () => need(escH), risco: () => need(riskH), plano: () => need(planH), iv: ivH, ps: () => need(psH), rede: redeH, eu: () => need(euH), ajuda: () => helpH() };
    return bar('Saúde mental') + `<div class="cv"><div class="psi">${LV() ? stripH(t) : ''}<div class="psit" role="tablist" ${LV() ? 'hidden' : ''}>${TB().map(([k, l]) => `<button role="tab" aria-selected="${t === k}" class="${t === k ? 'on' : ''}" data-a="psitab" data-p="${k}">${ES(l)}</button>`).join('')}</div>${['esc', 'risco', 'plano', 'ps'].includes(t) ? pick() : ''}${V[t]()}</div></div>`;
  };
  /* ---------- dados ---------- */
  const reset = () => Object.assign(P, { d: null, sc: null, res: null, pl: null, sum: null, ps: {}, rk: { ach: [], nivel: '', txt: '' } });
  async function load() { if (P.pid) { const id = P.pid, d = await api(`/patients/${id}/psi`); if (id === P.pid) P.d = d; } }
  const setPid = async id => { if (id !== P.pid) { reset(); P.pid = id || null; } await load(); };
  const act = f => run(async () => { if (P.busy) return; P.busy = true; render(); try { await f(); } finally { P.busy = false; render(); } });
  const top = () => { const c = document.querySelector('.psi'); if (c && c.parentElement) c.parentElement.scrollTop = 0; };
  const stopBr = () => { clearInterval(P.br); P.br = null; };
  const _v = A.view; A.view = p => p !== 'psi' ? (stopBr(), _v(p)) : run(async () => {
    S.view = 'psi'; S.lo = 0; if (adm()) { render(); return PSITALK.loadAdm(); }
    if (pac()) await setPid(S.me.id); else { P.ov = await api('/psi/overview'); if (!P.pid && S.pp) await setPid(S.pp); else await load(); } render(); });
  Object.assign(A, {
    psitab: k => run(async () => { stopBr(); P.tab = k; P.sc = null; if (k !== 'eu' && k !== 'esc') P.res = null; if (S.view !== 'psi') { S.view = 'psi'; } if (k === 'ov') P.ov = await api('/psi/overview'); if (!pac() && !P.pid && S.pp) await setPid(S.pp); render(); top(); const b = document.querySelector('.psit .on'); if (b) b.scrollIntoView({ block: 'nearest', inline: 'center' }); }),
    psiopen: p => run(async () => { const [id, t] = p.split('|'); await setPid(id); P.tab = t; S.view = 'psi'; S.lo = 0; render(); top(); }),
    psiscale: t => { P.sc = { t, r: Array(D().ESCALAS[t].itens.length).fill(null) }; P.res = null; render(); top(); },
    psistop: () => { P.sc = null; render(); },
    psians: p => { const [i, v] = p.split('|').map(Number), c = document.querySelector('.psi').parentElement, y = c.scrollTop; P.sc.r[i] = v; if (LV()) { A.psistep(P.sc.rev ? 99 : i + 1); return; } render(); const n = document.querySelector('.psi').parentElement; n.scrollTop = y; const b = document.querySelector(`[data-a=psians][data-p="${p}"]`); if (b) b.focus({ preventScroll: true }); },
    psistep: k => { const N = P.sc.r.length; P.sc.i = Math.min(N, +k); P.sc.rev = P.sc.rev || P.sc.i === N; render(); top(); const q = document.getElementById('psi-q'); if (q) q.focus({ preventScroll: true }); },
    psipk: id => run(async () => { await setPid(id); render(); top(); }), psiplo: k => { P.ps1 = P.ps1 === k ? '' : k; render(); const t = document.getElementById('psi-pl-' + k); if (t) t.focus(); },
    psisend: () => act(async () => { P.res = await api(`/patients/${P.pid}/psi/escala`, { m: 'POST', b: { tipo: P.sc.t, respostas: P.sc.r } }); P.sc = null; await load(); setTimeout(top, 0); }),
    psinv: k => { P.rk.nivel = k; render(); },
    psirisk: () => { if (!P.rk.nivel) return toast('Escolha a prioridade do cuidado'); if (P.rk.txt.trim().length < 3) return toast('Descreva a conduta combinada'); act(async () => { await api(`/patients/${P.pid}/psi/risco`, { m: 'POST', b: { nivel: P.rk.nivel, achados: P.rk.ach, conduta: P.rk.txt.trim() } }); P.rk = { ach: [], nivel: '', txt: '' }; await load(); toast('Avaliação registrada'); }); },
    psiplan: () => act(async () => { await api(`/patients/${P.pid}/psi/plano`, { m: 'PUT', b: { passos: P.pl } }); await load(); toast('Plano salvo'); }),
    psiplcopy: () => copy(D().PLANO.map(([k, t], i) => `${i + 1}. ${t}\n${P.pl[k] || '-'}`).join('\n\n') + '\n\nEmergência: 192 (SAMU). Apoio emocional 24 horas: 188 (CVV).'),
    psiiv: k => { stopBr(); P.iv = P.iv === k ? '' : k; render(); },
    psibr: () => { if (P.br) { stopBr(); return render(); } const t0 = Date.now(); P.br = setInterval(() => { const e = document.getElementById('psibt'); if (!e) return stopBr(); const w = (Date.now() - t0) % 1e4 < 4e3 ? 'Inspire' : 'Solte o ar devagar'; if (e.textContent !== w) e.textContent = w; }, 200); render(); },
    psied: v => act(async () => { await api('/admin/settings', { m: 'PUT', b: { settings: { EDICAO: v } } }); await cfg(); toast(v === 'mental' ? 'Edição ligada' : 'Edição desligada'); }),
    psipub: () => { P.pub = true; paint(); }, psipubx: () => { P.pub = false; paint(); const b = $('#psihelp'); if (b) b.focus(); }
  });
  const inp = e => { const t = e.target, k = t.dataset && t.dataset.psi; if (!k) return;
    if (k === 'pid') { if (e.type === 'change') run(async () => { await setPid(t.value); render(); }); } else if (k === 'ach') { if (e.type === 'change') P.rk.ach = t.checked ? [...new Set([...P.rk.ach, t.value])] : P.rk.ach.filter(x => x !== t.value); }
    else if (k === 'rtxt') P.rk.txt = t.value; else if (k === 'pl') P.pl[t.dataset.k] = t.value; else { P.ps[k] = t.type === 'checkbox' ? t.checked : t.value; if (['idade', 'sexo', 'quadro', 'meds', 'decisao'].includes(k)) P.sum = null; } };
  document.addEventListener('input', inp); document.addEventListener('change', inp);
  /* ---------- conversa: lembrete de segurança ---------- */
  const plain = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ');
  const RISCO = /suicid|me matar|(tirar|acabar com|dar fim (a|na)) (a )?(minha|propria)( propria)? vida|(quero|queria|vontade de|preferia|melhor) (morrer|estar mort[oa]|nao acordar)|nao (quero|aguento|vale a pena) (mais )?viver|me (machucar|ferir|cortar)\b|sumir (de vez|pra sempre|para sempre)|(sem|nao tenho) (mais )?(motivo|razao) (pra|para) viver/;
  const _c = CENTER.chat; CENTER.chat = () => {
    const h = _c(); if (!on() || !S.room || S.room.channel) return h; const eu = S.me.id, risk = S.msgs.filter(m => (pac() ? m.sender_id === eu : m.sender_id !== eu)).slice(-15).some(m => RISCO.test(plain(m.body)));
    if (!risk || !(pac() || (HLT(S.me.role) && S.room.role === 'paciente'))) return h;
    const x = pac() ? helpH() : `<div class="psiw" role="alert"><span><b>${ES('Há uma fala que pede atenção nesta conversa.')}</b> ${ES('Leia e fale com a pessoa. Este aviso não detecta tudo.')}</span>${btn('psiopen', S.room.peer + '|risco', 'Avaliar segurança')}</div>`;
    return h.replace('<div class="msgs"', () => x + '<div class="msgs"');
  };
  /* ---------- edição e ajuda sem login ---------- */
  let ed = false;
  function paint() {
    document.documentElement.toggleAttribute('data-edicao', ed); if (ed) document.documentElement.dataset.edicao = 'mental';
    document.documentElement.toggleAttribute('data-psiv', !!S.me && S.view === 'psi');
    let b = $('#psihelp'); const show = ed && !S.me && !!document.querySelector('.login');
    if (show && !b) { b = document.createElement('button'); b.id = 'psihelp'; b.dataset.a = 'psipub'; b.textContent = 'Preciso de ajuda agora'; document.body.append(b); } else if (!show && b) b.remove();
    let m = $('#psipub'); if (P.pub && !m) { m = document.createElement('div'); m.id = 'psipub'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.innerHTML = helpH().replace('</section>', `<button data-a="psipubx">${ES('Fechar')}</button></section>`); document.body.append(m); m.querySelector('button').focus(); } else if (!P.pub && m) m.remove();
  }
  addEventListener('keydown', e => { if (e.key === 'Escape' && P.pub) A.psipubx(); });
  async function cfg() { P.cfg = await api('/psi/config').catch(() => ({ on: false })); ed = on(); paint(); }
  const _al = afterLogin; afterLogin = async function () { reset(); Object.assign(P, { cfg: null, tab: '', pid: null, ov: null, pub: false }); await cfg(); return _al.apply(this, arguments); };
  const _r = render; render = function () { const r = _r.apply(this, arguments); paint(); return r; };
  fetch('/api/public/edicao').then(r => r.json()).then(j => { ed = !!j.mental; paint(); }).catch(() => {});
  window.PSI = { state: P, load, setPid, risco: t => RISCO.test(plain(t)) };
})();
