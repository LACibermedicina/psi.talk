# psi.talk

Cuidado em saúde mental num só lugar: o profissional conta o caso por voz ou texto, o psi.talk organiza, e quem decide é o profissional. Inclui conversas, agenda, prontuário, escalas (PHQ-9 e GAD-7), avaliação de segurança, plano de segurança, técnicas breves e rede de apoio.

- Endereço oficial: `https://psi.talk.m3d.pro`
- Demonstração: `https://psi.talk.m3d.pro/demo` (casos fictícios, sem IA real, sem cobrança)

> A IA só faz rascunhos. Eles podem conter erros e não substituem o julgamento clínico. Antes do uso com pacientes, um médico responsável técnico precisa revisar os textos e o fluxo de urgência.

## Instalar ou atualizar na VPS
Como root, em Ubuntu ou Debian:
```
git clone https://github.com/LACibermedicina/psi.talk /opt/psi.talk
cd /opt/psi.talk && bash deploy/psitalk-preparar.sh
```
O script escolhe uma porta livre a partir da 7100, cria banco e chaves, liga o serviço `psi-talk`, configura o proxy reverso (nginx ou Caddy) com HTTPS e agenda a cópia diária do banco. Pode ser repetido: porta, banco e chaves são mantidos. Detalhes em [docs/IMPLANTACAO.md](docs/IMPLANTACAO.md).

Com o segredo `VPS_SSH_KEY` no GitHub, cada push na `main` que passa no CI vai sozinho para a VPS.

## Oficial e demonstração
| | Oficial | Demonstração |
|---|---|---|
| Dados | Banco próprio, conteúdo clínico cifrado | Fictícios, só no navegador |
| IA | Claude, Gemini e OpenAI, com nomes removidos antes do envio | Respostas prontas |
| Créditos | Compra pelo Stripe | Compra simulada |
| Acesso | Login; psi.talk só para médicos com CRM cadastrado e autorizados | Aberto |

`PSITALK_MODO=demo` põe uma instalação inteira em modo demonstração.

## Credenciais
As chaves de IA e do Stripe vêm do arquivo comum dos apps m3d (`/etc/m3d/comum.env`, o mesmo do appet), administrado com `m3d-env`. O administrador pode definir uma chave própria em **Saúde mental > Credenciais**, que prevalece. Nenhuma chave fica no código, e a tela nunca mostra o valor. Veja [docs/PSI_TALK.md](docs/PSI_TALK.md).

## Desenvolvimento
Node 22 e PostgreSQL.
```
npm install
npm run check && npm test
python3 scripts/demo-mental.py    # refaz demo/index.html
```
| Pasta | Conteúdo |
|---|---|
| `src/` | API (Fastify), regras clínicas, IA e créditos |
| `public/` | Interface, ícones voxel e modo leve |
| `db/` | Migrações, aplicadas ao iniciar |
| `deploy/` | Instalação na VPS |
| `demo/` | Demonstração em um arquivo |

Outros documentos: [manual do usuário em PDF](docs/psi-talk-manual-do-usuario.pdf), [manual da visão completa](docs/MANUAL_USUARIO.md), [manual técnico](docs/MANUAL_TECNICO.md) e [referência da base clínica](docs/REFERENCIA_BASE.md).
