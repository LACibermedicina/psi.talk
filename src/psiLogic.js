// Regras puras da edição saúde mental (sem banco): escalas, sinais de risco no texto, anonimização e resumo para o psi.talk.
const FREQ = ['Nenhuma vez', 'Vários dias', 'Mais da metade dos dias', 'Quase todos os dias'];
export const ESCALAS = {
  phq9: {
    nome: 'PHQ-9', tema: 'Sintomas depressivos', max: 27, fonte: 'Kroenke, Spitzer e Williams, 2001', opcoes: FREQ,
    itens: ['Pouco interesse ou pouco prazer em fazer as coisas', 'Se sentir para baixo, deprimido(a) ou sem perspectiva', 'Dificuldade para pegar no sono ou permanecer dormindo, ou dormir mais do que de costume', 'Se sentir cansado(a) ou com pouca energia', 'Falta de apetite ou comer demais', 'Se sentir mal consigo mesmo(a), achar que é um fracasso ou que decepcionou sua família ou você mesmo(a)', 'Dificuldade para se concentrar nas coisas, como ler ou ver televisão', 'Lentidão para se movimentar ou falar a ponto de outras pessoas perceberem, ou o oposto: ficar agitado(a), andando de um lado para o outro muito mais do que de costume', 'Pensar em se ferir de alguma maneira ou que seria melhor estar morto(a)'],
    faixas: [[4, 'mínima'], [9, 'leve'], [14, 'moderada'], [19, 'moderadamente grave'], [27, 'grave']]
  },
  gad7: {
    nome: 'GAD-7', tema: 'Sintomas de ansiedade', max: 21, fonte: 'Spitzer, Kroenke, Williams e Löwe, 2006', opcoes: FREQ,
    itens: ['Sentir-se nervoso(a), ansioso(a) ou muito tenso(a)', 'Não ser capaz de impedir ou controlar as preocupações', 'Preocupar-se muito com diversas coisas', 'Dificuldade para relaxar', 'Ficar tão agitado(a) que se torna difícil permanecer sentado(a)', 'Ficar facilmente aborrecido(a) ou irritado(a)', 'Sentir medo como se algo horrível fosse acontecer'],
    faixas: [[4, 'mínima'], [9, 'leve'], [14, 'moderada'], [21, 'grave']]
  }
};
export function pontuar(tipo, respostas) {
  const e = ESCALAS[tipo]; if (!e) throw Object.assign(new Error('Escala desconhecida'), { statusCode: 400 });
  if (!Array.isArray(respostas) || respostas.length !== e.itens.length || respostas.some(r => !Number.isInteger(r) || r < 0 || r > 3)) throw Object.assign(new Error('Responda todos os itens da escala'), { statusCode: 400 });
  const total = respostas.reduce((a, b) => a + b, 0);
  // O item 9 do PHQ-9 pede avaliação de segurança com QUALQUER resposta acima de zero, seja qual for o total.
  return { tipo, total, max: e.max, faixa: e.faixas.find(f => total <= f[0])[1], item9: tipo === 'phq9' ? respostas[8] : null, alerta: tipo === 'phq9' && respostas[8] > 0 };
}
// Prioridade do cuidado, escolhida pelo profissional. O sistema não calcula nem prevê risco.
export const NIVEIS = {
  critico: { nome: 'Crítico', acao: 'Emergência agora. A pessoa não fica sozinha: acione o SAMU 192 ou leve à UPA ou ao pronto-socorro, e avise a pessoa de confiança.' },
  alto: { nome: 'Alto', acao: 'Avaliação especializada no mesmo dia (CAPS ou urgência). Plano de segurança feito antes de sair, com alguém de confiança presente.' },
  moderado: { nome: 'Moderado', acao: 'Plano de segurança, matriciamento com a eMulti ou o CAPS e contato em poucos dias, com data marcada.' },
  baixo: { nome: 'Baixo', acao: 'Seguimento na unidade, plano de segurança se houver qualquer ideação, e reavaliação a cada contato.' }
};
export const PERGUNTAS = [['desejo', 'Desejo de estar morto(a) ou de não acordar'], ['ideacao', 'Pensamentos de tirar a própria vida'], ['plano', 'Plano ou preparação'], ['intencao', 'Intenção de agir'], ['previa', 'Tentativa anterior'], ['meios', 'Acesso a algo que poderia usar'], ['sozinho', 'Está sozinho(a) ou sem apoio agora'], ['agravantes', 'Intoxicação, psicose, agitação ou perda recente']];
export const PLANO = [['sinais', 'Sinais de que uma crise pode estar chegando', 'Pensamentos, sensações ou situações que costumam vir antes'], ['sozinho', 'O que posso fazer por conta própria', 'Atividades que já me ajudaram a atravessar momentos difíceis'], ['lugares', 'Pessoas e lugares que me distraem', 'Com quem ou onde fico melhor'], ['pessoas', 'A quem posso pedir ajuda', 'Nome e telefone de familiares ou amigos'], ['servicos', 'Profissionais e serviços', 'Unidade de saúde, CAPS e telefones do profissional'], ['ambiente', 'Como deixar o ambiente mais seguro', 'O que combinamos, e quem vai ajudar']];
export const INTERVENCOES = [
  { id: 'ativacao', nome: 'Ativação comportamental', min: '10 min', para: 'Humor deprimido, perda de interesse', passos: ['Mapeie com a pessoa como o humor varia ao longo do dia e do que ela deixou de fazer.', 'Escolham uma ou duas atividades pequenas, com valor para ela.', 'Marquem dia, hora e lugar. A atividade vem antes da vontade.', 'Combinem o que fazer se não der certo e reduzam o tamanho do passo.', 'Revejam no próximo contato o que foi feito e como se sentiu.'], fonte: 'OMS, Problem Management Plus (PM+); NICE NG222' },
  { id: 'sono', nome: 'TCC para insônia: primeiros passos', min: '10 min', para: 'Insônia persistente', passos: ['Peça um diário de sono de uma a duas semanas.', 'Fixem o mesmo horário de levantar todos os dias.', 'Cama só para dormir. Sem sono, levantar e voltar quando o sono vier.', 'Evitar cochilos longos, cafeína à tarde e telas na cama.', 'Restrição do tempo de cama só com acompanhamento. Cautela em transtorno bipolar, epilepsia e em quem dirige ou opera máquinas.'], fonte: 'Diretriz Europeia de Insônia, 2023' },
  { id: 'respiracao', nome: 'Respiração diafragmática', min: '5 min', para: 'Ansiedade, tensão', timer: true, passos: ['Sentar com os pés no chão e uma das mãos sobre a barriga.', 'Inspirar pelo nariz sentindo a barriga subir.', 'Soltar o ar devagar, mais longo do que a entrada.', 'Repetir por alguns minutos. Parar se houver tontura.', 'Praticar todos os dias, também fora das crises.'], fonte: 'OMS, Problem Management Plus (PM+)' },
  { id: 'problemas', nome: 'Resolução de problemas', min: '15 min', para: 'Sobrecarga, estressores concretos', passos: ['Listem os problemas e separem os que têm solução dos que não dependem da pessoa.', 'Escolham um só e definam em uma frase.', 'Levantem várias saídas, sem julgar.', 'Pesem prós e contras e escolham uma.', 'Escrevam o plano: o quê, quando e com quem. Revejam depois.'], fonte: 'OMS, Problem Management Plus (PM+)' },
  { id: 'motivacional', nome: 'Entrevista motivacional', min: '10 min', para: 'Uso de álcool e outras drogas, adesão', passos: ['Peça licença para falar do assunto.', 'Pergunte de forma aberta o que a pessoa gosta e o que a incomoda no hábito.', 'Devolva o que ouviu, destacando a fala de mudança.', 'Pergunte, de 0 a 10, a importância e a confiança em mudar.', 'Fechem um próximo passo escolhido por ela.'], fonte: 'OMS, mhGAP: transtornos por uso de substâncias' }
];
export const REDE = [
  ['Unidade Básica de Saúde e eMulti', 'Transtornos mentais comuns, seguimento, matriciamento e renovação do cuidado.', 'Primeiro contato e retorno depois da alta do CAPS'],
  ['CAPS I, II e III', 'Sofrimento psíquico intenso e persistente, com prejuízo importante. Porta aberta: a pessoa pode ir direto.', 'O CAPS III funciona 24 horas'],
  ['CAPS AD', 'Sofrimento ligado ao uso de álcool e outras drogas.', 'O CAPS AD III funciona 24 horas'],
  ['CAPS i', 'Crianças e adolescentes com sofrimento psíquico intenso.', 'Articular com a escola e a assistência social'],
  ['UPA, pronto-socorro e SAMU 192', 'Risco imediato, intoxicação, agitação grave ou alteração aguda da consciência.', 'Não esperar vaga em outro serviço']
];
export const DECISOES = ['O diagnóstico fecha ou é preciso investigar outra hipótese?', 'Resposta parcial ao antidepressivo: ajustar, trocar ou potencializar?', 'Como conduzir o desmame de benzodiazepínico?', 'É caso de matriciamento com a eMulti ou de encaminhamento ao CAPS?', 'O que a rede do município dispensa para este caso?'];
const semAcento = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const RISCO = /suicid|me matar|(tirar|acabar com|dar fim (a|na)) (a )?(minha|propria)( propria)? vida|(quero|queria|vontade de|preferia|melhor) (morrer|estar mort[oa]|nao acordar)|nao (quero|aguento|vale a pena) (mais )?viver|me (machucar|ferir|cortar)\b|sumir (de vez|pra sempre|para sempre)|(sem|nao tenho) (mais )?(motivo|razao) (pra|para) viver/;
// Só um lembrete para abrir a conversa: não substitui a leitura e não detecta tudo.
export const falaDeRisco = t => RISCO.test(semAcento(t).replace(/\s+/g, ' '));
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function anonimizar(texto, nomes = []) {
  let t = String(texto || ''), n = 0; const troca = (re, por) => { t = t.replace(re, () => { n++; return por; }); };
  troca(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[e-mail]');
  troca(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, '[documento]'); troca(/\b\d{3} ?\d{4} ?\d{4} ?\d{4}\b/g, '[documento]');
  troca(/(\+?55 ?)?\(?\b\d{2}\)? ?9?\d{4}[- ]?\d{4}\b/g, '[telefone]'); troca(/\b\d{5}-\d{3}\b/g, '[CEP]');
  troca(/\b\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}\b/g, '[data]');
  troca(/\b(rua|avenida|av\.|travessa|alameda|rodovia)\s+[^,.;\n]+(,\s*(n[ºo.]*\s*)?\d+)?/gi, '[endereço]');
  const partes = [...new Set(nomes.flatMap(x => String(x || '').split(/\s+/)).filter(x => x.length > 2 && !/^(d[aeo]s?|dra?\.?)$/i.test(x)))];
  for (const p of partes) troca(new RegExp('(?<![\\p{L}])' + esc(p) + '(?![\\p{L}])', 'giu'), '[nome]');
  return { texto: t, trocas: n };
}
export const FAIXAS_ETARIAS = ['Menos de 12 anos', '12 a 17 anos', '18 a 29 anos', '30 a 44 anos', '45 a 59 anos', '60 anos ou mais'];
export function resumoPsi({ idade, sexo, quadro, meds, decisao, escalas = [], nivel, vencida }, nomes = []) {
  const lin = [], q = anonimizar(quadro, nomes), m = anonimizar(meds, nomes);
  lin.push('Caso anonimizado para apoio à decisão em saúde mental'); lin.push(`Perfil: ${[idade, sexo].filter(Boolean).join(', ') || 'não informado'}`);
  if (q.texto.trim()) lin.push('Quadro: ' + q.texto.trim());
  if (escalas.length) lin.push('Escalas: ' + escalas.map(e => `${ESCALAS[e.tipo].nome} ${e.total}/${e.max} (${e.faixa}${e.alerta ? ', item 9 positivo' : ''})`).join('; '));
  lin.push('Avaliação de risco: ' + (nivel && NIVEIS[nivel] ? NIVEIS[nivel].nome.toLowerCase() + (vencida ? ', mas anterior à última resposta positiva no item 9: refazer' : '') : 'ainda não registrada'));
  lin.push('Medicação em uso: ' + (m.texto.trim() || 'não informada')); if (decisao) lin.push('Pergunta: ' + anonimizar(decisao, nomes).texto);
  return { texto: lin.join('\n'), trocas: q.trocas + m.trocas };
}
export const DEFS = { ESCALAS, NIVEIS, PERGUNTAS, PLANO, INTERVENCOES, REDE, DECISOES, FAIXAS_ETARIAS };
