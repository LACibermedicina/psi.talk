// Créditos do psi.talk: carteira própria (o saldo do appet não é compartilhado), cobrança com estorno e compra pelo Stripe.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { q, pool } from './db.js';
import { addCredits, billingRow, bust } from './billing.js';
const API = () => process.env.STRIPE_API_BASE || 'https://api.stripe.com', key = () => process.env.STRIPE_SECRET_KEY || '';
export const stripeOn = () => /^(sk|rk)_(test|live)_/.test(key()), stripeLive = () => /^(sk|rk)_live_/.test(key());
const err = (m, c, x) => Object.assign(new Error(m), { statusCode: c, extra: x });
async function stripe(path, body, idem) {
  const r = await fetch(API() + '/v1/' + path, { method: body ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + key(), ...(body ? { 'content-type': 'application/x-www-form-urlencoded' } : {}), ...(idem ? { 'idempotency-key': idem } : {}) }, body: body ? new URLSearchParams(body) : undefined, signal: AbortSignal.timeout(20000) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(err('O pagamento está indisponível no momento.', 503), { param: j.error && j.error.param, tipo: j.error && j.error.code }); return j;
}
/** Abre a carteira do médico na primeira vez, com o bônus definido pelo administrador. */
export async function carteira(uid) {
  const n = await q('insert into user_billing(user_id,only_credits) values($1,true) on conflict do nothing returning 1', [uid]); if (n.length) { bust(uid); const b = parseInt(process.env.PSI_BONUS || '0', 10); if (b > 0) await addCredits(uid, b, 'bonus', { note: 'Boas-vindas ao psi.talk' }); }
  bust(uid); const r = await billingRow(uid); return r ? r.balance : 0;
}
export const custos = async () => Object.fromEntries((await q("select feature,cost from credit_costs where feature like 'psi\\_%'")).map(r => [r.feature, r.cost]));
/** Reserva os créditos antes de chamar a IA. Se algo falhar, chame .estornar(). */
export async function cobrar(uid, feature) {
  const saldo = await carteira(uid), c = (await custos())[feature] | 0, lim = parseInt(process.env.PSI_LIMITE_DIA || '80', 10);
  const [{ n }] = await q("select count(*)::int n from credit_ledger where user_id=$1 and kind='uso' and feature like 'psi\\_%' and created_at>now()-interval '24 hours'", [uid]); if (lim > 0 && n >= lim) throw err('Limite diário de uso do psi.talk atingido.', 429);
  if (c <= 0) return { custo: 0, saldo, estornar: async () => saldo };
  const s = await addCredits(uid, -c, 'uso', { feature }); if (s === null) throw err('Créditos insuficientes.', 402, { needCredits: true, custo: c, saldo });
  let feito = false; return { custo: c, saldo: s, estornar: async () => feito ? null : (feito = true, addCredits(uid, c, 'estorno', { feature, note: 'ação não concluída' })) };
}
export const pacotes = () => q('select id,name,credits,amount_cents from credit_packs where active order by sort');
export async function comprar(uid, packId) {
  if (!stripeOn()) throw err('Pagamento ainda não configurado. Fale com o administrador.', 503);
  const [p] = await q('select * from credit_packs where id=$1 and active', [packId]); if (!p) throw err('Pacote não encontrado.', 404); await carteira(uid);
  const [o] = await q('insert into credit_orders(user_id,pack_id,credits,amount_cents,live) values($1,$2,$3,$4,$5) returning id', [uid, p.id, p.credits, p.amount_cents, stripeLive()]), base = process.env.APP_ORIGIN;
  const b = { mode: 'payment', locale: 'pt-BR', success_url: `${base}/?psitalk=ok&ref=${o.id}`, cancel_url: `${base}/?psitalk=cancelado&ref=${o.id}`, client_reference_id: 'psitalk_' + o.id, 'metadata[app]': 'psitalk', 'metadata[pedido]': o.id, 'line_items[0][quantity]': '1', 'line_items[0][price_data][currency]': 'brl', 'line_items[0][price_data][unit_amount]': String(p.amount_cents), 'line_items[0][price_data][product_data][name]': 'psi.talk: ' + p.name };
  const pmc = stripeLive() ? process.env.STRIPE_PMC_LIVE : process.env.STRIPE_PMC_TEST; let s;
  try { s = await stripe('checkout/sessions', pmc ? { ...b, payment_method_configuration: pmc } : b, 'psitalk-' + o.id); } catch (e) { if (!pmc || e.param !== 'payment_method_configuration') throw e; s = await stripe('checkout/sessions', b, 'psitalk-' + o.id + '-b'); }
  if (!/^https:\/\//.test(s.url || '')) throw err('O pagamento está indisponível no momento.', 503); await q('update credit_orders set session_id=$2 where id=$1', [o.id, s.id]); return { pedido: o.id, url: s.url };
}
/** Confere no Stripe e credita uma única vez, na mesma transação. Vale para o retorno do pagamento e para o webhook. */
export async function conferir(id) {
  const [o] = await q('select * from credit_orders where id=$1', [id]); if (!o) return null; if (o.status !== 'pendente' || !o.session_id || !stripeOn()) return o.status;
  const s = await stripe('checkout/sessions/' + encodeURIComponent(o.session_id)); if (s.status === 'expired') { await q("update credit_orders set status='cancelado' where id=$1 and status='pendente'", [id]); return 'cancelado'; }
  if (s.payment_status !== 'paid' || s.client_reference_id !== 'psitalk_' + o.id || s.currency !== 'brl' || s.amount_total !== o.amount_cents) return 'pendente';
  const c = await pool.connect();
  try {
    await c.query('begin'); const u = await c.query("update credit_orders set status='pago',paid_at=now() where id=$1 and status='pendente' returning user_id,credits,pack_id", [id]);
    if (u.rowCount) { const { user_id, credits, pack_id } = u.rows[0]; const { rows: [b] } = await c.query('update user_billing set balance=balance+$2,updated_at=now() where user_id=$1 returning balance', [user_id, credits]); await c.query("insert into credit_ledger(user_id,delta,balance_after,kind,feature,note) values($1,$2,$3,'compra','psitalk',$4)", [user_id, credits, b.balance, 'Pacote ' + pack_id]); }
    await c.query('commit'); bust(o.user_id);
  } catch (e) { await c.query('rollback').catch(() => {}); throw e; } finally { c.release(); }
  return 'pago';
}
/** Assinatura do webhook: HMAC-SHA256 de "t.corpo", tolerância de 5 minutos. */
export function webhookOk(raw, header, secret = process.env.STRIPE_WEBHOOK_SECRET, agora = Date.now()) {
  const p = String(header || '').split(',').map(x => x.split('=')), t = (p.find(x => x[0] === 't') || [])[1]; if (!secret || !/^\d+$/.test(t || '') || Math.abs(agora / 1000 - t) > 300) return false;
  const e = createHmac('sha256', secret).update(t + '.').update(raw).digest(); return p.filter(x => x[0] === 'v1').some(x => { const b = Buffer.from(x[1] || '', 'hex'); return b.length === e.length && timingSafeEqual(b, e); });
}
