import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
process.env.DATA_KEY ||= Buffer.alloc(32).toString('base64'); process.env.JWT_SECRET ||= 'x'.repeat(40);
const { extrairLocal, faltando, juntar, limpar, parseJson, seguranca, textoCaso } = await import('../src/psiPensar.js');
const { filtrar, carregarComum, doComum, valorBase } = await import('../src/comum.js');
const { webhookOk } = await import('../src/psiCreditos.js');
const { accessState, soCreditos } = await import('../src/billingLogic.js');
test('relato: perfil, duração, medicação e pergunta, sem confundir tempo com idade', () => {
  const c = extrairLocal('Mulher, 42 anos, triste há 3 meses, dorme mal, usa clonazepam 2 mg há 5 anos. Nega ideação suicida. Como faço o desmame?');
  assert.deepEqual([c.idade, c.sexo, c.duracao, c.meds, c.seguranca, c.pergunta], ['30 a 44 anos', 'Feminino', '3 meses', 'clonazepam 2 mg', 'sem', 'Como faço o desmame?']); assert.deepEqual(faltando(c), []);
  assert.equal(extrairLocal('usa sertralina há 20 anos').idade, '');
});
test('segurança no relato: na dúvida sinaliza; negação explícita não vira risco; silêncio fica em aberto', () => {
  for (const [t, v] of [['diz que quer morrer', 'ideacao'], ['não quero mais viver', 'ideacao'], ['fala em tirar a própria vida', 'ideacao'], ['tentativa de suicídio ano passado', 'plano'], ['nega ideação suicida', 'sem'], ['sem ideação', 'sem'], ['não quer morrer', 'sem'], ['nega ideação, mas ontem disse que queria morrer', 'ideacao'], ['triste há dias', '']]) assert.equal(extrairLocal(t).seguranca, v, t);
  assert.equal(seguranca({ seguranca: 'plano' }).grau, 'urgente'); assert.equal(seguranca({ seguranca: '' }).grau, 'perguntar'); assert.equal(seguranca({ seguranca: 'sem' }), null); assert.equal(seguranca({ seguranca: 'sem' }, [{ alerta: true }]).grau, 'atencao');
});
test('a IA não apaga sinal de risco encontrado no texto', () => { const l = extrairLocal('quer morrer'); assert.equal(juntar(l, { seguranca: 'sem' }).seguranca, 'ideacao'); assert.equal(juntar(extrairLocal('triste'), { seguranca: 'plano' }).seguranca, 'plano'); assert.equal(juntar(l, { idade: 'inventada' }).idade, ''); });
test('resposta da IA: tira doses novas, mantém as do relato, limita e marca fontes', () => {
  const r = limpar({ resumo: 'ok', medicacao: ['fluoxetina 20 mg/dia', 'manter sertralina 50 mg', 'reduzir 10 a 25 mg'], tecnicas: ['sono', 'x'], fontes: ['NICE NG222', 'Revista Z'], agora: Array(9).fill('a') }, 'sertralina 50 mg');
  assert.ok(!/20 mg|25 mg/.test(JSON.stringify(r))); assert.ok(r.medicacao[1].includes('50 mg')); assert.equal(r.dosesRetiradas, 2); assert.deepEqual(r.tecnicas, ['sono']); assert.deepEqual(r.fontes.map(f => f.conhecida), [true, false]); assert.equal(r.agora.length, 4);
  assert.equal(limpar(null, ''), null); assert.equal(parseJson('nada'), null); assert.deepEqual(parseJson('```json\n{"a":1}\n```'), { a: 1 }); assert.match(textoCaso({ queixa: 'x' }), /não perguntei/);
});
test('arquivo comum: lê só IA e Stripe, aceita apelidos e nunca traz webhook, e-mail ou banco', () => {
  const r = filtrar({ CLAUDE_MODEL: 'm', GEMINI_API_KEY: 'g', GOOGLE_API_KEY: 'x', STRIPE_SECRET_KEY: 's', SMTP_PASS: 'p', STRIPE_WEBHOOK_SECRET: 'w', DATABASE_URL: 'd', POLLINATIONS_API_KEY: 'z' });
  assert.deepEqual(r, { ANTHROPIC_MODEL: 'm', GEMINI_API_KEY: 'g', STRIPE_SECRET_KEY: 's' });
  const env = { M3D_COMUM: '/nao/existe', OPENAI_API_KEY: 'local' }; assert.equal(carregarComum(env).lido, false); assert.equal(doComum('OPENAI_API_KEY'), false); assert.equal(valorBase('OPENAI_API_KEY'), 'local');
});
test('webhook do Stripe: assinatura, corpo alterado, segredo errado e prazo', () => {
  const s = 'whsec_teste', b = Buffer.from('{"a":1}'), t = 1e9, h = `t=${t},v1=${createHmac('sha256', s).update(t + '.').update(b).digest('hex')}`;
  assert.ok(webhookOk(b, h, s, t * 1000)); assert.ok(!webhookOk(Buffer.from('{"a":2}'), h, s, t * 1000)); assert.ok(!webhookOk(b, h, 'outro', t * 1000)); assert.ok(!webhookOk(b, h, s, (t + 301) * 1000)); assert.ok(!webhookOk(b, h, '', t * 1000)); assert.ok(!webhookOk(b, '', s));
});
test('comprar créditos não tranca quem não era medido', () => { const b = { only_credits: true, balance: 0 }; assert.ok(soCreditos(b)); assert.equal(accessState(b, { role: 'medico', enforce: true }).ok, true); assert.equal(accessState({ ...b, plan_ends: '2020-01-01' }, { role: 'medico', enforce: true }).ok, false); });
test('nenhuma chave no código e nenhum serviço anônimo de IA', () => { for (const f of ['src/services/ai.js', 'src/psiCreditos.js', 'src/routes/psitalk.js', 'public/psitalk.js', 'demo/index.html']) { const s = readFileSync(f, 'utf8'); assert.ok(!/sk_(live|test)_[A-Za-z0-9]{16}|sk-ant-[A-Za-z0-9]|AIza[\w-]{30}/.test(s), f); assert.ok(!/pollinations\.ai/.test(s), f); } });
