// Edição saúde mental. Ligada por padrão no psi.talk (EDICAO=geral desliga). A IA do psi.talk fica em routes/psitalk.js;
// aqui ficam escalas, risco, plano e o registro da conduta que o médico decidiu, com a diretriz de origem.
import { z } from 'zod';
import { q } from '../db.js';
import { enc, dec } from '../crypto.js';
import { audit } from '../audit.js';
import { canSeeFull } from '../access.js';
import { HEALTH } from '../roles.js';
import { notify } from '../followup.js';
import { DEFS, NIVEIS, PERGUNTAS, PLANO, pontuar } from '../psiLogic.js';
export const mental = () => process.env.EDICAO !== 'geral';
export const recs = async (id, kinds, limit = 60) => (await q('select r.id,r.kind,r.payload_enc,r.created_at,u.name author from psi_records r join users u on u.id=r.author_id where r.patient_id=$1 and r.kind=any($2) order by r.created_at desc limit $3', [id, kinds, limit])).map(({ payload_enc, ...r }) => ({ ...r, ...JSON.parse(dec(payload_enc)) }));
export const put = async (id, u, kind, p) => (await q('insert into psi_records(patient_id,author_id,kind,payload_enc) values($1,$2,$3,$4) returning id,created_at', [id, u, kind, enc(JSON.stringify(p))]))[0];
const team = id => q('select u.id from care_team c join users u on u.id=c.professional_id where c.patient_id=$1 and u.active and u.role=any($2)', [id, HEALTH]);
export default async function (app) {
  const uuid = z.string().uuid(), PRO = app.role(...HEALTH), MED = app.role('medico'), txt = n => z.string().max(n);
  const on = async (req, rep) => { if (!mental()) return rep.code(404).send({ error: 'edição saúde mental desligada' }); };
  const see = async (req, rep) => { if (rep.sent) return; if (!await canSeeFull(req.user, uuid.parse(req.params.id))) return rep.code(403).send({ error: 'sem vínculo com o paciente' }); };
  const crm = async (req, rep) => { if (rep.sent) return; const [u] = await q('select reg_conselho,reg_numero from users where id=$1', [req.user.sub]); if (!u || u.reg_conselho !== 'CRM' || !u.reg_numero) return rep.code(403).send({ error: 'Exclusivo para médicos com CRM cadastrado. Peça ao administrador.' }); };
  app.get('/api/public/edicao', async () => ({ mental: mental() }));
  app.get('/api/psi/config', { preHandler: app.auth }, async req => {
    if (!mental()) return { on: false };
    const [u] = req.user.role === 'medico' ? await q('select reg_conselho,reg_numero from users where id=$1', [req.user.sub]) : [];
    return { on: true, crm: !!(u && u.reg_conselho === 'CRM' && u.reg_numero), defs: DEFS };
  });
  app.get('/api/psi/overview', { preHandler: [on, PRO] }, async req => {
    const ps = await q("select u.id,u.name from care_team c join users u on u.id=c.patient_id where c.professional_id=$1 and u.active and u.role='paciente' order by u.name", [req.user.sub]), out = [];
    const rows = ps.length ? await q("select patient_id,kind,payload_enc,created_at from psi_records where patient_id=any($1) and kind in ('escala','risco','plano') order by created_at desc", [ps.map(p => p.id)]) : [];
    for (const p of ps) { const l = rows.filter(r => r.patient_id === p.id).map(r => ({ ...JSON.parse(dec(r.payload_enc)), kind: r.kind, created_at: r.created_at })), f = t => l.filter(x => x.tipo === t).slice(0, 2), risco = l.find(x => x.kind === 'risco'), a = l.find(x => x.alerta);
      out.push({ ...p, phq9: f('phq9'), gad7: f('gad7'), nivel: risco ? risco.nivel : null, nivelEm: risco ? risco.created_at : null, plano: l.some(x => x.kind === 'plano'), pendente: !!a && (!risco || new Date(risco.created_at) < new Date(a.created_at)) }); }
    await audit(req, 'read', 'psi_overview', null, { n: ps.length }); return out;
  });
  app.get('/api/patients/:id/psi', { preHandler: [on, app.auth, see] }, async req => {
    const id = req.params.id, pac = req.user.role === 'paciente', l = await recs(id, pac ? ['escala', 'plano'] : ['escala', 'plano', 'risco', 'conduta']);
    await audit(req, 'read', 'patient', id, { view: 'saude_mental' });
    return { escalas: l.filter(x => x.kind === 'escala'), plano: l.find(x => x.kind === 'plano') || null, riscos: l.filter(x => x.kind === 'risco'), condutas: l.filter(x => x.kind === 'conduta') };
  });
  app.post('/api/patients/:id/psi/escala', { preHandler: [on, app.auth, see] }, async req => {
    const id = req.params.id, b = z.object({ tipo: z.enum(['phq9', 'gad7']), respostas: z.array(z.number().int()).max(9) }).parse(req.body), r = pontuar(b.tipo, b.respostas), pac = req.user.role === 'paciente';
    const x = await put(id, req.user.sub, 'escala', { ...r, respostas: b.respostas, autor: pac ? 'paciente' : 'profissional' });
    await audit(req, 'escala', 'patient', id, { tipo: b.tipo });
    let avisados = 0; if (r.alerta) for (const t of await team(id)) { if (t.id === req.user.sub) continue; await notify(t.id, 'psi_seguranca', 'Avaliação de segurança necessária', 'Resposta positiva no item 9 do PHQ-9. Fale com a pessoa e registre a avaliação.', id, x.id); avisados++; }
    return { ...x, ...r, avisados };
  });
  app.put('/api/patients/:id/psi/plano', { preHandler: [on, app.auth, see] }, async req => {
    const b = z.object({ passos: z.object(Object.fromEntries(PLANO.map(p => [p[0], txt(1500).optional()]))).strict() }).parse(req.body), x = await put(req.params.id, req.user.sub, 'plano', b); await audit(req, 'plano_seguranca', 'patient', req.params.id); return x;
  });
  app.post('/api/patients/:id/psi/risco', { preHandler: [on, PRO, see] }, async req => {
    const b = z.object({ nivel: z.enum(Object.keys(NIVEIS)), achados: z.array(z.enum(PERGUNTAS.map(p => p[0]))).max(8), conduta: txt(3000).min(3) }).parse(req.body), id = req.params.id, x = await put(id, req.user.sub, 'risco', b);
    await audit(req, 'avaliacao_risco', 'patient', id); if (['critico', 'alto'].includes(b.nivel)) for (const t of await team(id)) if (t.id !== req.user.sub) await notify(t.id, 'psi_seguranca', 'Prioridade ' + NIVEIS[b.nivel].nome.toLowerCase() + ' em saúde mental', 'Nova avaliação registrada. Veja a conduta combinada.', id, x.id);
    return x;
  });
  app.post('/api/patients/:id/psi/conduta', { preHandler: [on, MED, crm, see] }, async req => {
    const b = z.object({ texto: txt(6000).min(3), diretriz: txt(300).min(2), historia: z.boolean() }).parse(req.body), id = req.params.id, x = await put(id, req.user.sub, 'conduta', { texto: b.texto, diretriz: b.diretriz, origem: 'psitalk' });
    if (b.historia) await q("insert into clinical_entries(patient_id,author_id,kind,source,content_enc,approved,approved_by) values($1,$2,'saude_mental','psitalk',$3,true,$2)", [id, req.user.sub, enc(JSON.stringify({ raw: b.texto + '\nDiretriz: ' + b.diretriz }))]);
    await audit(req, 'psitalk_conduta', 'patient', id, { historia: b.historia }); return x;
  });
}
