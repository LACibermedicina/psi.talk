import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pontuar, falaDeRisco, anonimizar, resumoPsi, ESCALAS, INTERVENCOES } from '../src/psiLogic.js';
const z = (n, v = 0) => Array(n).fill(v);
test('PHQ-9 e GAD-7: faixas nos limites', () => {
  const p = t => { const r = z(9); for (let i = 0; i < t; i++) r[i % 8]++; return pontuar('phq9', r); };
  for (const [t, f] of [[4, 'mínima'], [5, 'leve'], [9, 'leve'], [10, 'moderada'], [14, 'moderada'], [15, 'moderadamente grave'], [19, 'moderadamente grave'], [20, 'grave']]) assert.equal(p(t).faixa, f, 'total ' + t);
  assert.equal(pontuar('phq9', z(9, 3)).total, 27); assert.equal(pontuar('gad7', z(7, 3)).faixa, 'grave'); assert.equal(ESCALAS.gad7.itens.length, 7);
});
test('item 9 acima de zero alerta mesmo com total mínimo', () => { const r = z(9); assert.equal(pontuar('phq9', r).alerta, false); r[8] = 1; assert.equal(pontuar('phq9', r).alerta, true); assert.equal(pontuar('phq9', r).faixa, 'mínima'); });
test('escala incompleta ou fora da faixa é recusada', () => { for (const r of [z(8), z(9, 4), [...z(8), null], 'x']) assert.throws(() => pontuar('phq9', r)); assert.throws(() => pontuar('outra', z(9))); });
test('fala de risco: reconhece com e sem acento e evita expressões comuns', () => {
  for (const s of ['Não quero mais viver', 'nao aguento mais viver', 'penso em suicídio', 'tenho vontade de morrer', 'queria não acordar', 'pensei em tirar minha própria vida', 'tirar a minha vida', 'acabar com a minha vida']) assert.ok(falaDeRisco(s), s);
  for (const s of ['estou morrendo de fome', 'morri de rir', 'dormi mal essa semana', 'vou sumir do trabalho amanhã']) assert.ok(!falaDeRisco(s), s);
});
test('anonimização retira identificadores e preserva o quadro', () => {
  const r = anonimizar('Sofia Almeida, CPF 123.456.789-09, tel (11) 98765-4321, sofia@x.com.br, Rua das Flores, 120. Insônia desde 05/10/2026, sertralina 50 mg. Sofialândia.', ['Sofia de Almeida']);
  for (const x of ['Sofia Almeida', '123.456', '98765', '@x.com', 'Flores', '05/10']) assert.ok(!r.texto.includes(x), x); assert.ok(r.texto.includes('sertralina 50 mg') && r.texto.includes('Sofialândia')); assert.ok(r.trocas >= 6);
});
test('resumo do caso não leva nome e inclui escalas e pergunta', () => { const t = resumoPsi({ idade: '30 a 44 anos', quadro: 'Maria relata tristeza', escalas: [pontuar('phq9', [...z(8, 1), 0])], decisao: 'Matriciar?' }, ['Maria Santos']).texto; assert.ok(!/Maria/.test(t)); assert.match(t, /PHQ-9 8\/27 \(leve\)/); assert.match(t, /ainda não registrada/); assert.match(resumoPsi({ nivel: 'baixo', vencida: true }).texto, /baixo, mas anterior/); });
test('toda intervenção tem passos, duração e fonte', () => { for (const i of INTERVENCOES) assert.ok(i.passos.length >= 4 && i.min && i.fonte, i.id); });
test('cliente e servidor usam a mesma expressão de risco; módulo registrado', () => {
  const pub = readFileSync('public/psi.js', 'utf8'), srv = readFileSync('src/psiLogic.js', 'utf8'), rt = readFileSync('src/routes/psi.js', 'utf8'), re = s => s.match(/RISCO = (\/.*\/);/)[1];
  assert.equal(re(pub), re(srv)); assert.match(readFileSync('src/app.js', 'utf8'), /'psi'/); assert.match(readFileSync('public/sw.js', 'utf8'), /psi\.js/); assert.match(rt, /PRO, see\]/);
});
test('modo leve: todo ícone usado existe e tem nome; segurança e emergência sem animação', () => {
  const vx = readFileSync('public/voxel.js', 'utf8'), lv = readFileSync('public/leve.js', 'utf8'), ps = readFileSync('public/psi.js', 'utf8'), ids = new Set([...vx.matchAll(/def\('(\w+)'/g)].map(m => m[1]));
  for (const m of lv.matchAll(/(?:pr\('\w+'|\['\w+', '\w*'), '(\w+)', '([^']+)'/g)) { assert.ok(ids.has(m[1]), m[1]); assert.ok(m[2].length > 2); }
  for (const b of ['TI', 'IVI', 'PLI']) for (const m of ps.match(new RegExp('\\b' + b + ' = \\{([^}]+)\\}'))[1].matchAll(/: '(\w+)'/g)) assert.ok(ids.has(m[1]), m[1]);
  for (const id of ['risco', 'plano', 'ajuda']) assert.match(vx.split('\n').find(l => l.includes(`def('${id}'`)), /calm\);/);
  assert.match(vx, /prefers-reduced-motion/); assert.match(readFileSync('public/sw.js', 'utf8'), /voxel\.js.*leve\.js/);
});
