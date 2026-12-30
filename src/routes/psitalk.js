// psi.talk: relato por texto ou voz → caso organizado → rascunho com segunda leitura → conduta decidida pelo médico.
// Versão oficial: IA e pagamentos reais. Versão demo: casos fictícios, sem IA, sem gravar em prontuário e sem cobrar.
import { z } from 'zod';
import { q } from '../db.js';
import { audit } from '../audit.js';
import { canSeeFull } from '../access.js';
import { chatCom, provedores, temAudio, transcribe, aiHealth } from '../services/ai.js';
import { testService } from '../setupTests.js';
import { dropSetting, maskedSettings } from '../settings.js';
import { estadoComum } from '../comum.js';
import { mental, recs, put } from './psi.js';
import { falaDeRisco, FAIXAS_ETARIAS } from '../psiLogic.js';
import { extrairLocal, faltando, juntar, parseJson, pedirCaptura, pedirRascunho, pedirRevisao, textoCaso, limpar, seguranca, semNomes, exemplo, SEG, FALTAS } from '../psiPensar.js';
import { carteira, cobrar, custos, pacotes, comprar, conferir, webhookOk, stripeOn, stripeLive } from '../psiCreditos.js';
export const modo = () => process.env.PSITALK_MODO === 'demo' ? 'demo' : 'oficial';
const ORDEM = () => (process.env.PSI_ORDEM || 'anthropic,gemini,openai,openai_alt').split(','), LONGO = () => +process.env.AI_LONG_TIMEOUT_MS || 90000;
const demoSaldo = new Map(), pacAudio = new Map();
export default async function (app) {
  const uuid = z.string().uuid(), txt = n => z.string().max(n), ADM = { preHandler: app.role('admin') }, RL = n => ({ rateLimit: { max: n, timeWindow: '1 minute' } });
  const on = async (req, rep) => { if (!mental()) return rep.code(404).send({ error: 'edição saúde mental desligada' }); };
  const acesso = async uid => { const [u] = await q('select u.reg_conselho,u.reg_numero,u.ai_consent,a.suspended,a.reason from users u left join psi_access a on a.user_id=u.id where u.id=$1', [uid]); return { crm: !!(u && u.reg_conselho === 'CRM' && u.reg_numero), consent: !!(u && u.ai_consent), suspenso: !!(u && u.suspended), motivo: u && u.reason || null }; };
  const med = async (req, rep) => { if (rep.sent) return; const a = await acesso(req.user.sub); if (!a.crm) return rep.code(403).send({ error: 'Exclusivo para médicos com CRM cadastrado. Peça ao administrador.' }); if (a.suspenso) return rep.code(403).send({ error: 'Seu acesso ao psi.talk está suspenso.' + (a.motivo ? ' ' + a.motivo : '') }); req.psi = a; };
  const MED = { preHandler: [on, app.role('medico'), med] };
  const falha = (rep, e) => rep.code(e.statusCode || 503).send({ error: e.message, ...(e.extra || {}) });
  const nomesDe = async uid => (await q("select u.name from care_team c join users u on u.id=c.patient_id where c.professional_id=$1 union select name from users where id=$1", [uid])).map(r => r.name);
  const sald = uid => { if (!demoSaldo.has(uid)) demoSaldo.set(uid, 30); return demoSaldo.get(uid); };
  const campos = z.object({ idade: z.enum(['', ...FAIXAS_ETARIAS]).default(''), sexo: z.enum(['', 'Feminino', 'Masculino', 'Outro']).default(''), queixa: txt(4000).default(''), duracao: txt(80).default(''), sintomas: z.array(txt(60)).max(16).default([]), prejuizo: txt(300).default(''), meds: txt(600).default(''), seguranca: z.enum(['', ...Object.keys(SEG)]).default(''), pergunta: txt(300).default('') });
  app.get('/api/psitalk', { preHandler: [on, app.role('medico', 'paciente')] }, async req => {
    const d = modo() === 'demo', a = await acesso(req.user.sub), pacR = req.user.role === 'paciente'; if (pacR) return { modo: modo(), pronto: { audio: !d && temAudio() }, aiConsent: a.consent };
    return { modo: modo(), pronto: { ia: d || provedores(ORDEM()).length > 0, audio: !d && temAudio(), pagamento: d || stripeOn() }, segundaLeitura: provedores(ORDEM()).length > 1, stripeTeste: !d && stripeOn() && !stripeLive(), crm: a.crm, suspenso: a.suspenso, motivo: a.motivo, aiConsent: a.consent, saldo: d ? sald(req.user.sub) : a.crm ? await carteira(req.user.sub) : 0, custos: await custos(), pacotes: await pacotes(), seg: SEG, faltas: FALTAS };
  });
  app.post('/api/psitalk/captar', { ...MED, config: RL(20) }, async (req, rep) => {
    const b = z.object({ texto: txt(6000).min(3) }).parse(req.body), limpo = semNomes(b.texto, await nomesDe(req.user.sub)), local = extrairLocal(limpo.texto), sai = (c, x) => ({ campos: c, faltando: faltando(c), risco: ['ideacao', 'plano'].includes(c.seguranca) || falaDeRisco(b.texto), retirados: limpo.trocas, ...x });
    if (modo() === 'demo') { const n = Math.max(0, sald(req.user.sub) - 1); demoSaldo.set(req.user.sub, n); return sai(local, { origem: 'demo', saldo: n }); }
    if (!req.psi.consent) return sai(local, { origem: 'local', aviso: 'Organizado sem IA. Para usar a IA, ative o consentimento.' }); if (!provedores(ORDEM()).length) return sai(local, { origem: 'local', aviso: 'Organizado sem IA: nenhum provedor configurado.' });
    let c; try { c = await cobrar(req.user.sub, 'psi_captura'); } catch (e) { if (e.statusCode === 402) return sai(local, { origem: 'local', aviso: 'Organizado sem IA: créditos insuficientes.', saldo: e.extra.saldo }); return falha(rep, e); }
    try { const p = pedirCaptura(limpo.texto), r = await chatCom(p.system, p.user, { order: ORDEM(), max: 900 }), j = parseJson(r.out); if (!j) throw new Error('resposta inválida'); await audit(req, 'psitalk_captura', 'user', req.user.sub, { provedor: r.provider, retirados: limpo.trocas }); return sai(juntar(local, j), { origem: 'ia', saldo: c.saldo }); }
    catch { const s = await c.estornar(); return sai(local, { origem: 'local', aviso: 'A IA não respondeu. Organizei sem ela e devolvi o crédito.', saldo: s ?? c.saldo }); }
  });
  app.post('/api/psitalk/audio', { preHandler: [on, app.role('medico', 'paciente')], config: RL(12) }, async (req, rep) => {
    if (modo() === 'demo') return rep.code(409).send({ error: 'Na demonstração o áudio não é enviado. Digite o relato.' }); if (!temAudio()) return rep.code(503).send({ error: 'Transcrição de áudio não configurada.' });
    const a = await acesso(req.user.sub), p = req.user.role === 'paciente'; if (!a.consent) return rep.code(403).send({ error: 'Ative o consentimento para uso de IA para ditar.', precisaConsentir: true }); if (!p && (!a.crm || a.suspenso)) return rep.code(403).send({ error: 'Acesso ao psi.talk não liberado.' });
    const f = await req.file(); if (!f || !/^audio\/(webm|ogg|mp4|mpeg|wav|x-m4a|aac)/.test(f.mimetype)) return rep.code(400).send({ error: 'Envie um áudio.' }); const buf = await f.toBuffer(); let c = null;
    if (p) { const k = req.user.sub + new Date().toISOString().slice(0, 10), n = pacAudio.get(k) || 0; if (n >= 20) return rep.code(429).send({ error: 'Limite de áudios de hoje atingido. Você pode digitar.' }); if (pacAudio.size > 5000) pacAudio.clear(); pacAudio.set(k, n + 1); } else try { c = await cobrar(req.user.sub, 'psi_audio'); } catch (e) { return falha(rep, e); }
    try { const t = ((await transcribe(buf, f.mimetype, 'pt')) || '').trim(); if (!t) throw Object.assign(new Error('Não ouvi nada. Tente de novo, mais perto do microfone.'), { statusCode: 422 }); await audit(req, 'psitalk_audio', 'user', req.user.sub, { bytes: buf.length }); return { texto: t, saldo: c ? c.saldo : undefined }; } catch (e) { if (c) await c.estornar(); return falha(rep, e); }
  });
  app.post('/api/psitalk/pensar', { ...MED, config: RL(8) }, async (req, rep) => {
    const b = z.object({ campos, patientId: uuid.nullish() }).parse(req.body);
    if (modo() === 'demo') { const n = sald(req.user.sub) - 5; if (n < 0) return rep.code(402).send({ error: 'Créditos de demonstração esgotados.', needCredits: true }); demoSaldo.set(req.user.sub, n); return { rascunho: exemplo(b.campos), seguranca: seguranca(b.campos), revisao: { alertas: ['Exemplo de segunda leitura: confirme se já houve períodos de euforia antes de pensar em antidepressivo.'] }, modo: 'demo', saldo: n }; }
    if (b.patientId && !await canSeeFull(req.user, b.patientId)) return rep.code(403).send({ error: 'sem vínculo com o paciente' }); if (!req.psi.consent) return rep.code(403).send({ error: 'Ative o consentimento para uso de IA.', precisaConsentir: true });
    if (!provedores(ORDEM()).length) return rep.code(503).send({ error: 'Nenhum provedor de IA configurado. Fale com o administrador.' });
    const nomes = await nomesDe(req.user.sub), l = b.patientId ? await recs(b.patientId, ['escala']) : [], esc = ['phq9', 'gad7'].map(t => l.find(x => x.tipo === t)).filter(Boolean), caso = semNomes(textoCaso(b.campos, esc), nomes).texto; let c; try { c = await cobrar(req.user.sub, 'psi_pensar'); } catch (e) { return falha(rep, e); }
    try {
      const p = pedirRascunho(caso), r = await chatCom(p.system, p.user, { order: ORDEM(), max: 2200, ms: LONGO() }), ras = limpar(parseJson(r.out), caso); if (!ras) throw Object.assign(new Error('A IA respondeu fora do formato. Os créditos foram devolvidos; tente de novo.'), { statusCode: 503 });
      let rev = null; if (provedores(ORDEM()).some(x => x !== r.provider)) try { const v = pedirRevisao(caso, ras), w = await chatCom(v.system, v.user, { order: ORDEM(), skip: [r.provider], max: 600, ms: LONGO() }), j = parseJson(w.out); if (j) rev = { alertas: (limpar({ resumo: '-', agora: j.alertas }, caso) || { agora: [] }).agora.slice(0, 3), provedor: w.provider }; } catch { /* a segunda leitura é opcional */ }
      if (b.patientId) await put(b.patientId, req.user.sub, 'psitalk', { caso, rascunho: ras, revisao: rev, provedor: r.provider }); await audit(req, 'psitalk_rascunho', b.patientId ? 'patient' : 'user', b.patientId || req.user.sub, { provedor: r.provider, revisao: rev && rev.provedor });
      return { rascunho: ras, seguranca: seguranca(b.campos, esc), revisao: rev, provedor: r.provider, modo: 'oficial', saldo: c.saldo };
    } catch (e) { await c.estornar(); return falha(rep, e.statusCode ? e : Object.assign(new Error('A IA não respondeu. Os créditos foram devolvidos.'), { statusCode: 503 })); }
  });
  /* ---------- compra ---------- */
  app.post('/api/psitalk/comprar', { ...MED, config: RL(6) }, async (req, rep) => {
    const { pacote } = z.object({ pacote: txt(20) }).parse(req.body); if (modo() === 'demo') { const p = (await pacotes()).find(x => x.id === pacote); if (!p) return rep.code(404).send({ error: 'Pacote não encontrado.' }); const n = sald(req.user.sub) + p.credits; demoSaldo.set(req.user.sub, n); return { demo: true, saldo: n }; }
    try { const r = await comprar(req.user.sub, pacote); await audit(req, 'psitalk_compra', 'order', r.pedido, { pacote }); return r; } catch (e) { return falha(rep, e); }
  });
  app.get('/api/psitalk/pedido/:id', { ...MED, config: RL(30) }, async (req, rep) => { const id = uuid.parse(req.params.id); if (!(await q('select 1 from credit_orders where id=$1 and user_id=$2', [id, req.user.sub])).length) return rep.code(404).send({ error: 'não encontrado' }); try { return { status: await conferir(id), saldo: await carteira(req.user.sub) }; } catch (e) { return falha(rep, e); } });
  await app.register(async a => {   // corpo bruto só nesta rota, para conferir a assinatura
    a.addContentTypeParser('application/json', { parseAs: 'buffer' }, (r, b, d) => d(null, b));
    a.post('/api/psitalk/webhook/stripe', async (req, rep) => { if (!Buffer.isBuffer(req.body) || !webhookOk(req.body, req.headers['stripe-signature'])) return rep.code(400).send({ error: 'assinatura inválida' }); const e = JSON.parse(req.body), s = e.data && e.data.object || {}, m = /^psitalk_([0-9a-f-]{36})$/.exec(s.client_reference_id || ''); if (m && /^checkout\.session\.(completed|async_payment_succeeded|expired)$/.test(e.type)) await conferir(m[1]); return { received: true }; });
  });
  /* ---------- administração das credenciais ---------- */
  const GR = [['anthropic', 'Claude (Anthropic)', ['ANTHROPIC_API_KEY']], ['gemini', 'Gemini (Google)', ['GEMINI_API_KEY']], ['openai', 'OpenAI', ['OPENAI_API_KEY']], ['stripe', 'Stripe', ['STRIPE_SECRET_KEY']], ['webhook', 'Webhook do Stripe', ['STRIPE_WEBHOOK_SECRET']]];
  app.get('/api/admin/psitalk', ADM, async () => {
    const m = await maskedSettings(), por = k => m.find(x => x.key === k) || {}, h = aiHealth().texto;
    const us = await q("select u.id,u.name,u.reg_conselho='CRM' and u.reg_numero is not null crm,u.ai_consent consent,coalesce(a.suspended,false) suspenso,coalesce(b.balance,0) saldo,(select count(*)::int from credit_ledger l where l.user_id=u.id and l.kind='uso' and l.feature like 'psi\\_%' and l.created_at>now()-interval '30 days') usos from users u left join psi_access a on a.user_id=u.id left join user_billing b on b.user_id=u.id where u.role='medico' and u.active order by u.name limit 200");
    const [v] = await q("select count(*)::int n,coalesce(sum(amount_cents),0)::int total from credit_orders where status='pago' and live and paid_at>now()-interval '30 days'");
    return { modo: modo(), edicao: mental(), comum: estadoComum(), ordem: ORDEM(), limite: +(process.env.PSI_LIMITE_DIA || 80), bonus: +(process.env.PSI_BONUS || 0), stripeLive: stripeLive(), webhook: (process.env.APP_ORIGIN || '') + '/api/psitalk/webhook/stripe', credenciais: GR.map(([id, nome, ks]) => ({ id, nome, chave: ks[0], ok: !!por(ks[0]).configurado, origem: por(ks[0]).origem, pausado: !!(h.find(x => x.provedor === id) || {}).circuitoAberto })), medicos: us, vendas: v, custos: await custos(), pacotes: await pacotes() };
  });
  app.post('/api/admin/psitalk/testar', { ...ADM, config: RL(12) }, async req => { const { servico } = z.object({ servico: z.enum(['anthropic', 'gemini', 'openai', 'stripe', 'webhook']) }).parse(req.body), e = process.env; if (servico === 'webhook') return { ok: !!e.STRIPE_WEBHOOK_SECRET, message: e.STRIPE_WEBHOOK_SECRET ? 'Segredo gravado. A confirmação real vem no primeiro evento do Stripe.' : 'Falta o segredo do webhook.' }; await audit(req, 'psitalk_testar', 'settings', servico); return testService(servico, e); });
  app.delete('/api/admin/psitalk/chave/:k', ADM, async (req, rep) => { const k = req.params.k; if (!GR.some(g => g[2][0] === k)) return rep.code(404).send({ error: 'não encontrado' }); await dropSetting(k); await audit(req, 'psitalk_chave_removida', 'settings', k); return { ok: true }; });
  app.put('/api/admin/psitalk/acesso', ADM, async req => { const b = z.object({ userId: uuid, suspenso: z.boolean(), motivo: txt(200).optional() }).parse(req.body); await q('insert into psi_access(user_id,suspended,reason,by_user) values($1,$2,$3,$4) on conflict(user_id) do update set suspended=$2,reason=$3,by_user=$4,at=now()', [b.userId, b.suspenso, b.motivo || null, req.user.sub]); await audit(req, b.suspenso ? 'psitalk_suspenso' : 'psitalk_liberado', 'user', b.userId); return { ok: true }; });
}
