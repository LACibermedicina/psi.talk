// Credenciais comuns dos apps m3d (o mesmo arquivo do appet: /etc/m3d/comum.env, administrado com `m3d-env`).
// O psi.talk lê SÓ o que usa: IA e Stripe. Prioridade: painel do administrador > arquivo comum > .env do app.
// O segredo do webhook do Stripe é próprio de cada endereço e nunca vem daqui.
import { readFileSync } from 'node:fs';
import { parseEnv } from './boot/config.js';
export const ACEITAS = ['ANTHROPIC_API_KEY', 'ANTHROPIC_MODEL', 'GEMINI_API_KEY', 'GEMINI_MODEL', 'OPENAI_API_KEY', 'OPENAI_BASE_URL', 'OPENAI_MODEL', 'OPENAI_ALT_API_KEY', 'OPENAI_ALT_BASE_URL', 'OPENAI_ALT_MODEL', 'STRIPE_SECRET_KEY', 'STRIPE_PMC_TEST', 'STRIPE_PMC_LIVE'];
const APELIDO = { CLAUDE_MODEL: 'ANTHROPIC_MODEL', GOOGLE_API_KEY: 'GEMINI_API_KEY' };
const st = { arquivo: '', lido: false, motivo: 'ainda não carregado', v: {}, antes: {} };
export function filtrar(o) { const r = {}; for (const [k, v] of Object.entries(o)) { const d = APELIDO[k] || k; if (!ACEITAS.includes(d) || !v || (APELIDO[k] && o[d])) continue; r[d] = v; } return r; }
export function carregarComum(env = process.env) {
  st.arquivo = env.M3D_COMUM || (env.CREDENTIALS_DIRECTORY ? env.CREDENTIALS_DIRECTORY + '/comum.env' : '/etc/m3d/comum.env'); st.v = {};
  try { st.v = filtrar(parseEnv(readFileSync(st.arquivo, 'utf8'))); st.lido = true; st.motivo = ''; } catch (e) { st.lido = false; st.motivo = e.code === 'ENOENT' ? 'arquivo não existe neste servidor' : e.code === 'EACCES' ? 'sem permissão de leitura: o arquivo é só do root' : 'não foi possível ler'; }
  for (const k of ACEITAS) st.antes[k] = env[k]; for (const [k, v] of Object.entries(st.v)) env[k] = v; return st;
}
export const doComum = k => st.v[k] !== undefined, valorBase = k => st.v[k] !== undefined ? st.v[k] : st.antes[k];
export const estadoComum = () => ({ arquivo: st.arquivo, lido: st.lido, motivo: st.motivo, chaves: Object.keys(st.v) });
