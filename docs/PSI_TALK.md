# psi.talk: como funciona

## Quem vê o quê
| Perfil | Acesso |
|---|---|
| Médico com CRM cadastrado e acesso liberado | Tudo, inclusive organizar o caso com IA |
| Demais profissionais de saúde | Escalas, risco, plano, técnicas e rede dos pacientes vinculados |
| Paciente | Conta como está, responde escalas, vê o plano de segurança, exercícios e ajuda. Não vê avaliações de risco. Só vê a conduta se o médico marcar a inclusão na história clínica |
| Administrador | Credenciais, modo, consumo e acesso por médico. Sem conteúdo clínico |
| Cuidador e recepção | Sem acesso ao conteúdo |

## Uma pessoa, uma tela
O início mostra a caixa central, as pessoas (quem precisa de atenção vem primeiro) e o dia. As demais funções ficam em **Mais**.

Ao tocar numa pessoa, a cena diz o próximo passo: avaliação de segurança pendente, plano que falta, escala com mais de duas semanas ou, se está em dia, contar o caso. Escalas, avaliação de segurança e plano ficam nessa mesma tela, com um só **Salvar tudo**. O próximo passo é um lembrete por regras fixas; não calcula risco. Conversa e prontuário voltam sempre para a tela da pessoa.

## Do relato à conduta
1. O médico fala ou digita, depois de autorizar o uso de IA. A autorização é dada uma vez e pode ser retirada em **Ajustes > Uso de inteligência artificial**.
2. Nomes, telefones, documentos e e-mails são retirados antes do envio. A retirada é automática e pode falhar.
3. O relato vira campos, que o médico confere. O que falta é perguntado uma coisa por vez.
4. Um modelo escreve o rascunho e outro, de provedor diferente quando houver, faz a segunda leitura.
5. O médico escolhe o que adota, edita o texto e registra.

Regras fixas no servidor: a IA não apaga sinal de risco; dose que não estava no texto do médico é retirada; fontes fora da lista conhecida aparecem como não conferidas; o bloco de segurança não depende de IA.

A mesma caixa abre funções: "abrir agenda", "aplicar PHQ-9 na Sofia", "prontuário do Paulo".

## Credenciais
Prioridade de cada chave: painel do administrador, arquivo comum m3d, configuração do app. Painel: **Saúde mental > Credenciais** (informar, testar, voltar ao arquivo comum). As chaves do painel ficam cifradas no banco e nunca são exibidas. Provedores: Claude, Gemini, OpenAI e um compatível com OpenAI. O serviço anônimo que o appet usa como reserva ficou de fora: dado de saúde não vai para lá.

O acesso de cada médico pode ser suspenso na mesma tela. Limite por médico: `PSI_LIMITE_DIA` (80 pedidos por dia).

## Créditos
Os pacotes têm os preços do appet: 100 por R$ 19,90, 330 por R$ 49,90 e 920 por R$ 119,90. A carteira é própria: o saldo do appet não vale aqui. Ditado custa 1, organizar custa 1 e pensar no caso custa 5. Se a IA falhar, o crédito volta.

## Segurança
- Qualquer resposta acima de zero no item 9 do PHQ-9 mostra 192 e 188 ao paciente e notifica os profissionais de saúde vinculados.
- Falas de risco nas mensagens do paciente fazem o mesmo. É uma lista de expressões em português: não detecta tudo, nem outros idiomas.
- O sistema não calcula nem prevê risco. A prioridade é escolhida pelo profissional.
- O aviso fica dentro do sistema. **Ninguém é acionado por telefone ou SMS.** Combine quem acompanha as notificações e em que horário.
- "Preciso de ajuda agora" abre sem login.

## Privacidade
O conteúdo clínico é cifrado (AES-256-GCM) e os acessos entram na auditoria encadeada. O sistema não confere o CRM no CFM.

Ao usar IA, o relato sem identificação vai para o provedor configurado. Confira o contrato e a base legal (LGPD) com o seu responsável por dados.

## Antes do uso com pacientes
Revisão por médico responsável técnico dos textos em `src/psiLogic.js`, da versão das escalas adotada e do fluxo de urgência do município.

## Modo leve (ícones voxel)
O app abre no modo leve: uma tela com todas as funções do perfil em ícones 3D animados, sempre com o nome escrito. `public/voxel.js` desenha os ícones em canvas, sem biblioteca externa, e `public/leve.js` monta as telas.
- **Visão completa** volta ao desktop de antes; o ícone **Modo leve** traz de volta. A escolha fica no navegador.
- Funções novas registradas em `HOME_APPS` aparecem sozinhas (com um cubo, se não houver desenho próprio).
- **Acesso fácil:** texto maior (3 tamanhos), alto contraste, parar animações e ouvir a tela (voz do navegador). O sistema também respeita "reduzir movimento" do aparelho.
- **Ajuda:** o botão **?** explica a tela atual em balões com seta, um item por vez. Só abre quando pedida e fecha com um toque fora (ou Esc). Atalho: Alt+G. Os textos ficam em `public/help.js`.
- Teclado: Tab, setas entre ícones e Enter.
- Ícones de risco, plano de segurança e ajuda não têm rosto nem animação, de propósito.
- Demonstração: `python3 scripts/demo-mental.py` atualiza `demo/index.html`, servido em `/demo`.
