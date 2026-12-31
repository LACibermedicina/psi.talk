CAPA = f'''<section class="capa"><div class="m"><img src="{LOGO}" alt=""><span>psi<b>.talk</b></span></div><div class="t">Manual do<br>usuário</div><p>Para pacientes, profissionais de saúde, recepção e administração.</p>
<div class="g">{''.join(f'<img src="{IC[x]}" alt="">' for x in ['psitalk','contato','humor','chat','agenda','plano','ajuda','respirar','prontuario','cubo'])}</div><small>Dezembro de 2026 · psi.talk.m3d.pro<br>Todas as pessoas e dados das imagens são fictícios.</small></section>'''
B = lambda x: f'<b>{x}</b>'
C = []
C.append(H1('Antes de começar', 'O psi.talk reúne conversas, agenda, prontuário e cuidado em saúde mental. Você conta o que precisa, por texto ou voz, e o app leva até lá.')
+ cx('em','Em perigo agora?','Ligue 192 (SAMU) ou vá à UPA ou ao pronto-socorro mais próximo. Para apoio emocional gratuito, 24 horas: 188 (CVV). O psi.talk não é serviço de emergência e as mensagens não são acompanhadas 24 horas.')
+ H2('O que cada perfil pode fazer')
+ tab(['Perfil','O que vê e faz','Onde ler'],[
['Paciente','Conta como está, responde escalas, conversa, faz exercícios, guarda o plano para momentos difíceis e vê a agenda.','Capítulo 4'],
['Profissional de saúde','Vê os pacientes vinculados: escalas, avaliação de segurança, plano, técnicas, rede, conversas e prontuário.','Capítulos 5 e 7'],
['Médico','Tudo do profissional e, com CRM cadastrado, a organização do caso com IA.','Capítulos 5 a 7'],
['Recepção','Agenda, cadastros de pacientes, vínculos, financeiro e conversas. Não vê conteúdo clínico.','Capítulo 8'],
['Administrador','Usuários, chaves, créditos, auditoria e configuração. Não vê conteúdo de saúde mental.','Capítulo 9']])
+ '<p>Cada pessoa vê só as funções do seu perfil. Se algo deste manual não aparece para você, é por isso.</p>'
+ H2('O que o app não faz')
+ lis('Não faz diagnóstico, não calcula nem prevê risco de suicídio. As escalas acompanham sintomas.','Não chama ninguém por telefone. Os alertas aparecem só dentro do app.','Não indica doses de medicamentos.','Não substitui a consulta nem o julgamento do profissional.')
+ cx('al','Para quem vai implantar','Antes do uso com pacientes, um médico responsável técnico precisa revisar os textos, as escalas e o fluxo de urgência do serviço. Combine também quem acompanha os avisos e em que horário.'))

C.append(H1('Entrar no app','Abra psi.talk.m3d.pro no navegador do celular ou do computador.')
+ telas(('login','Entrada da demonstração. Na versão oficial, a faixa “Demonstração” não aparece.'),('login_ajuda','O botão Ajuda mostra 192 e 188 sem entrar na conta.'))
+ pas(f'Toque na <b>bandeira</b> do seu idioma, abaixo da logo: português, espanhol, guarani, inglês ou chinês.','Digite o <b>usuário ou e-mail</b> e a <b>senha</b>.','Toque em <b>Entrar</b>. Com senha temporária, o app pede uma nova, com 12 caracteres ou mais.')
+ '<p>Tocar na logo abre uma versão 3D da entrada. Para voltar, toque no × do canto.</p>'
+ H2('Criar a sua conta')
+ '<p>Depende da escolha da clínica. Na tela de entrada pode aparecer:</p>'
+ lis('<b>Criar conta:</b> preencha seus dados. A conta entra como paciente e pode esperar a aprovação da clínica.','<b>Usar token de convite:</b> informe o código que a clínica enviou.','Nenhuma das duas: peça à recepção para criar o seu cadastro.')
+ H2('Não consigo entrar')
+ lis('<b>Oito senhas erradas</b> bloqueiam a conta por 15 minutos. Espere ou peça ao administrador para destravar.','<b>Esqueci a senha:</b> peça ao administrador para redefinir. Você recebe uma senha temporária.','<b>“Aguarda aprovação”:</b> a clínica ainda não liberou o seu cadastro.')
+ H2('Usar como aplicativo no celular')
+ lis('<b>Android (Chrome):</b> menu do navegador (três pontos) e <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.','<b>iPhone (Safari):</b> botão de compartilhar e <b>Adicionar à Tela de Início</b>.')
+ H2('Versão de demonstração')
+ '<p>Em <b>psi.talk.m3d.pro/demo</b> você experimenta o app com pessoas fictícias. Escolha Médica, Paciente ou Admin. Nada é salvo, nada é enviado à IA e a compra é simulada. Não digite dados de pessoas reais ali.</p>')

C.append(H1('Conhecer a tela','A tela inicial tem três partes: a caixa central, as pessoas ou funções principais e os ícones do dia.')
+ telas(('med_home','Início do profissional: caixa central, pessoas e o dia.'),('pac_home','Início do paciente: seis ícones grandes.'),('med_mais','Depois de tocar em Mais.'))
+ H2('A caixa central')
+ '<p>É o jeito mais rápido de usar o app. Escreva o que quer e toque na seta. Se houver o <b>microfone</b>, toque nele, fale e toque de novo para parar. O texto aparece para você conferir.</p>'
+ tab(['Você escreve','O app faz'],[['abrir agenda','Abre a agenda'],['Sofia','Abre a pessoa (profissionais)'],['aplicar PHQ-9 na Maria','Abre a primeira pergunta para a Maria'],['prontuário do Paulo','Abre o prontuário'],['conversar com Maria','Abre a conversa'],['respirar','Abre os exercícios'],['Um relato maior','Médico: organiza o caso. Paciente: oferece enviar ao profissional']])
+ H2('Os botões do topo')
+ tab(['','Botão','Para que serve'],[[ic('ouvir'),'Ouvir','Lê a tela em voz alta. Toque de novo para parar.'],[ic('acesso'),'Acessibilidade','Texto em três tamanhos, alto contraste e parar animações.'],[ic('guia'),'Como funciona','Explica a tela em balões, um item por vez.'],['●','Estado','Online, Ocupado ou Offline.'],['‹','Início ou Voltar','Volta. O que você já salvou continua guardado.']],'fun')
+ '<p>Em <b>Mais</b> ficam as funções menos usadas, a <b>Visão completa</b> e <b>Sair</b>. A lista de ícones está no capítulo 12.</p>'
+ f'<div class="lado"><div>{H2("Ajuda em balões")}<p>Toque no <b>?</b> do topo. Um balão com seta aponta para cada item e diz o que ele faz.</p>'+lis('<b>Próximo</b> e <b>Voltar</b> mudam o item.','Tocar fora do balão fecha.','Tocar no item em destaque fecha o balão e abre o item.','No computador: <kbd>Alt</kbd> + <kbd>G</kbd> abre e <kbd>Esc</kbd> fecha.')+f'<p>A ajuda nunca abre sozinha.</p></div>{tel("balao2","Balão explicando a lista de pessoas.",(.3,.95))}</div>'
+ f'<div class="lado"><div>{H2("Acessibilidade")}<p>Toque no boneco azul do topo.</p>'+lis('<b>Tamanho do texto:</b> três tamanhos.','<b>Alto contraste:</b> cores mais fortes.','<b>Parar animações:</b> os ícones ficam parados. O app também respeita “reduzir movimento” do aparelho.','<b>Teclado:</b> <kbd>Tab</kbd> passa pelos ícones, as setas andam entre eles e <kbd>Enter</kbd> abre.')+f'<p>As escolhas ficam salvas no aparelho.</p></div>{tel("acc","Tela de acessibilidade.",(0,.36))}</div>'
+ H2('No computador')+'<p>Tudo funciona igual, com mais espaço. A <b>Visão completa</b>, em Mais, troca o modo de ícones por um painel com menu lateral, quadros e post-its. Para voltar, use o ícone <b>Modo leve</b>.</p>'+larga('d_home','Início do profissional no computador.')+larga('d_full','Visão completa.'))

C.append(H1('Para pacientes','Você escolhe o que contar e para quem enviar.')
+ H2('Contar como você está')
+ telas(('pac_conte','Depois de escrever, você escolhe o que fazer.'),('pac_phq','Uma pergunta por tela.'),('pac_env','Confirmação do envio e envios anteriores.'))
+ pas('Na caixa central, escreva ou fale do seu jeito.','Escolha: <b>Enviar para</b> o seu profissional, responder sobre o humor, fazer um exercício ou abrir o seu plano.','Nada é enviado antes de você tocar em <b>Enviar para</b>.')
+ H2('Responder às perguntas')
+ f'<p>{ic("humor")} <b>Como estou</b> tem nove perguntas sobre humor e energia (PHQ-9). {ic("ansiedade")} <b>Ansiedade</b>, em Mais, tem sete (GAD-7). As duas falam das últimas duas semanas.</p>'
+ pas('Toque na resposta que mais combina. A próxima pergunta aparece sozinha.','No fim, confira as respostas e toque em <b>Enviar</b>.','Seu profissional vê o resultado e conversa com você. Não existe resposta certa.')
+ cx('em','Se você marcar que pensa em morrer ou em se ferir','O app mostra 192 e 188 na hora e avisa os profissionais que cuidam de você. O aviso é dentro do app e pode demorar a ser visto. Se há perigo agora, ligue 192.')
+ H2('Ajuda agora e o seu plano')
+ telas(('pac_ajuda','Telefones e plano na mesma tela.',(0,.96)),('pac_iv','Respiração guiada pelo círculo.',(0,.96)),('pac_chat','Conversar: escolha com quem falar.',(0,.96)))
+ f'<p>{ic("ajuda")} <b>Ajuda agora</b> junta os telefones e o seu <b>plano para momentos difíceis</b>, com seis partes: sinais de crise, o que posso fazer, pessoas e lugares, a quem pedir ajuda, serviços e como deixar o ambiente mais seguro.</p>'
+ pas('Toque em uma parte e escreva com as suas palavras. É melhor preencher em um dia calmo e com o seu profissional.','Toque em <b>Salvar plano</b>. <b>Copiar plano</b> serve para guardar em outro lugar.')
+ H2('Respirar e outros exercícios')
+ f'<p>{ic("respirar")} <b>Respirar</b> já abre no exercício de respiração. Toque em <b>Começar</b> e acompanhe o círculo: ele cresce quando você puxa o ar e diminui quando solta. Pare se sentir tontura. Em <b>Passo a passo</b> está a explicação.</p>'
+ H2('Conversar, agenda e o seu cuidado')
+ lis(f'{ic("chat")} <b>Conversar:</b> toque na pessoa, escreva e envie.',f'{ic("agenda")} <b>Agenda:</b> suas consultas. Toque em uma para ver os detalhes.',f'{ic("prontuario")} <b>Meu cuidado</b> (em Mais): resumo, metas, plano terapêutico, receitas e exercícios que a equipe liberou. {ic("tele")} <b>Teleconsulta</b>: capítulo 7.')
+ '<p>Você não vê as avaliações de segurança. Uma conduta só aparece para você quando o médico escolhe incluir na sua história clínica.</p>')

C.append(H1('Para profissionais: uma pessoa, uma tela','No início, toque em uma pessoa. Tudo sobre ela abre em uma tela só, já com o próximo passo.')
+ f'<div class="lado"><div><p>Quem precisa de atenção vem primeiro e mostra <b>Avaliar segurança</b> ou <b>Prioridade alta</b>. Se a lista for grande, toque em <b>Todos</b>.</p>{H2("O próximo passo")}<p>O balão ao lado da pessoa diz o que falta, nesta ordem:</p>'+lis('<b>Conversar sobre segurança:</b> o item 9 do PHQ-9 veio positivo e ainda não há avaliação depois disso.','<b>Fazer o plano de segurança:</b> prioridade alta ou crítica sem plano.','<b>Aplicar o PHQ-9:</b> não há escala ou a última tem mais de duas semanas.','<b>Aplicar o GAD-7:</b> ainda não foi aplicado.','<b>Escalas em dia:</b> o médico pode contar o caso; os demais, conversar.')+f'</div>{tel("pessoa","A tela da pessoa.")}</div>'
+ cx('al','É um lembrete, não uma avaliação','O próximo passo segue regras fixas. Ele não mede risco e não substitui a sua leitura do caso.')
+ '<p>Na mesma tela ficam <b>Conversar</b>, <b>Prontuário</b> e, para médicos, <b>Contar o caso</b>. Ao voltar da conversa ou do prontuário, você retorna à pessoa.</p>'
+ H2('Escalas')
+ '<p>Toque em <b>Aplicar</b> no PHQ-9 ou no GAD-7. É uma pergunta por tela e, no fim, você confere e envia. O gráfico mostra a evolução. O paciente também pode responder sozinho, pelo celular dele.</p>'
+ tab(['Escala','Pontos','Faixas mostradas'],[['PHQ-9, sintomas depressivos','0 a 27','0 a 4 mínima · 5 a 9 leve · 10 a 14 moderada · 15 a 19 moderadamente grave · 20 a 27 grave'],['GAD-7, sintomas de ansiedade','0 a 21','0 a 4 mínima · 5 a 9 leve · 10 a 14 moderada · 15 a 21 grave']])
+ cx('al','Item 9 do PHQ-9','Qualquer resposta acima de “nenhuma vez” pede avaliação de segurança, seja qual for o total. O app avisa os profissionais vinculados.')
+ H2('Segurança em quatro etapas')
+ telas(('seg1','1. Sinais: marque o que está presente.'),('seg2','2. Prioridade: a decisão é sua.'),('seg3','3. Combinado: respostas prontas e texto.'))
+ pas('<b>Sinais.</b> Pergunte de forma direta e com calma, e marque o que ouviu.','<b>Prioridade.</b> Escolha uma das quatro. A tela já avança e mostra a ação sugerida.','<b>Combinado.</b> Toque nas respostas prontas ou escreva quem acompanha e quando será o próximo contato.','<b>Plano.</b> Toque em cada parte e escreva junto com a pessoa, com as palavras dela.','Toque em <b>Salvar tudo</b>. O botão está em todas as etapas e guarda avaliação e plano juntos.')
+ tab(['Prioridade','Ação sugerida na tela'],[['<span class="pri p1">Crítico</span>','Emergência agora. A pessoa não fica sozinha: acione o SAMU 192 ou leve à UPA ou ao pronto-socorro, e avise a pessoa de confiança.'],['<span class="pri p2">Alto</span>','Avaliação especializada no mesmo dia (CAPS ou urgência). Plano de segurança feito antes de sair, com alguém de confiança presente.'],['<span class="pri p3">Moderado</span>','Plano de segurança, matriciamento com a eMulti ou o CAPS e contato em poucos dias, com data marcada.'],['<span class="pri p4">Baixo</span>','Seguimento na unidade, plano de segurança se houver qualquer ideação, e reavaliação a cada contato.']])
+ telas(('seg4','4. Plano: uma parte por vez.'),('seg5','Depois de salvar, o próximo passo muda.'))
+ '<p>Se aparecer <b>Refazer avaliação</b>, a última é anterior a uma nova resposta positiva no item 9. Não se baseie nela.</p>'
+ H2('Técnicas, rede e registros')
+ telas(('area_iv','Técnicas breves, com o tempo de cada uma.'),('area_rede','Rede: para onde encaminhar.'),('area_hist','Registros: condutas e avaliações.'))
+ lis('<b>Técnicas:</b> ativação comportamental, primeiros passos para insônia, respiração, resolução de problemas e entrevista motivacional, com passo a passo e fonte.','<b>Rede:</b> quando usar UBS e eMulti, CAPS, CAPS AD, CAPS i e outros pontos da RAPS.','<b>Registros:</b> tudo o que foi registrado, com data e autor.'))

C.append(H1('Para médicos: contar o caso','Você conta o caso, o app organiza e propõe um rascunho. Quem decide é você.')
+ '<p>Precisa de CRM cadastrado pelo administrador e de créditos. Na primeira vez, toque em <b>Autorizar</b> para permitir o uso de IA. Você pode retirar a autorização em <b>Ajustes &gt; Uso de inteligência artificial</b>.</p>'
+ telas(('caso0','1. Conte por texto ou voz.'),('caso1','2. Responda ao que faltou.'),('caso2','3. Marque o que vai adotar.'))
+ pas('Abra a pessoa e toque em <b>Contar o caso</b>, ou escreva na caixa do início. Diga idade, queixa, tempo, sono, funcionamento, segurança, medicação e o que já tentou.','Em <b>Entendi assim</b>, confira os campos. O app pergunta o que faltou, uma coisa por vez. Toque em um campo para corrigir. Use <b>Pular</b> se não souber.','Toque em <b>Pensar no caso</b>. O custo em créditos está no botão.','Leia as duas cartas: <b>O que você vai fazer</b> e <b>Por quê</b>. Marque só o que vai adotar.','Toque em <b>Montar conduta</b>, edite o texto, informe a <b>diretriz</b> e toque em <b>Registrar conduta</b>.')
+ telas(('caso4','4. Edite o texto e informe a diretriz.'),('caso5','5. Conduta registrada.'),('carteira','Créditos: pacotes e custo por ação.'))
+ H2('Como ler o rascunho')
+ lis('<b>Segunda leitura:</b> outro modelo de IA relê o rascunho e aponta alertas no topo da primeira carta. Só acontece quando há dois provedores configurados.','<b>Medicação:</b> aparece sem doses, de propósito. Confira bula, RENAME e REMUME.','<b>Diretrizes:</b> “reconhecida” quer dizer que o nome está em uma lista conhecida. Confirme o trecho no original.','<b>Segurança:</b> o aviso vem de regras fixas, não da IA.')
+ cx('al','A IA pode errar','O rascunho pode trazer erros e omissões. Revise tudo antes de registrar. O que vai para o prontuário é o texto que você confirmou.')
+ H2('Privacidade do relato')
+ '<p>Não diga nomes. O app retira nomes, telefones, documentos e e-mails que reconhecer antes de enviar, mas a retirada é automática e pode falhar. O <b>áudio</b> vai como foi gravado.</p>'
+ '<p>A opção <b>Incluir na história clínica, que o paciente também vê</b> vem desmarcada. Marque só se quiser que ele leia a conduta.</p>'
+ H2('Créditos do psi.talk')
+ tab(['Ação','Créditos'],[['Ditado','1'],['Organizar o relato','1'],['Rascunho com segunda leitura','5']])
+ '<p>Estes são os valores iniciais; o administrador pode mudá-los. O valor atual aparece na tela. Se a IA falhar, os créditos voltam.</p>'
+ '<p><b>Para comprar:</b> toque no saldo, escolha 100 (R$ 19,90), 330 (R$ 49,90) ou 920 (R$ 119,90) e pague na página do Stripe. O saldo entra quando o pagamento é confirmado e vale só no psi.talk.</p>')

C.append(H1('Conversas, agenda e prontuário','Funções do dia a dia, para toda a equipe.')
+ telas(('chat','Conversa com aviso de segurança.',(0,.72)),('v_agenda','Agenda no celular.',(0,.72)),('pront','Prontuário do paciente.',(0,.72)))
+ H2('Conversas')
+ lis('Toque em <b>Conversas</b>, escolha a pessoa, escreva e envie.','<b>Traduzir</b> aparece em cada mensagem recebida. A tradução automática fica em Ajustes.','Os botões acima do texto são atalhos: videochamada, agendar consulta, ver prontuário.')
+ cx('al','Aviso de fala que pede atenção','Quando o paciente escreve algo sobre morrer ou se ferir, aparece um aviso com <b>Avaliar segurança</b>. Ele procura expressões em português: <b>não detecta tudo</b>, nem outros idiomas. Leia sempre a conversa.')
+ H2('Agenda')
+ pas('<b>+ Consulta</b> cria uma consulta; <b>Nota</b> cria um lembrete.','Toque em um cartão para ver detalhes, notas e mudar a data. No computador, dá para arrastar.','Ao mudar o horário, o app pede o motivo. Conflitos são recusados.')
+ '<p>As cores mostram a situação: agendado, confirmado, na recepção, em atendimento, finalizado ou faltou. O sinal ⚠ indica risco alto de falta. Se o SMS estiver configurado, o lembrete sai 24 horas antes, ou 48 horas quando o risco de falta é alto.</p>'
+ larga('d_agenda','Agenda no computador, com resumo do dia e previsão de faltas.')
+ H2('Teleconsulta')
+ lis('<b>Consulta marcada:</b> abra a conversa e toque em <b>Video Chat</b>. O navegador pede permissão para câmera e microfone.','<b>Pessoas disponíveis agora:</b> mostra quem está online e sem consulta nos próximos 30 minutos.','<b>Chamar urgência:</b> chama ao mesmo tempo os profissionais disponíveis. O primeiro que atender assume. Se ninguém estiver disponível, use 192.','<b>Transcrição:</b> só começa com o consentimento do paciente. Sem aceite, o áudio dele não é enviado.')
+ H2('Prontuário')
+ '<p>Abra pela pessoa ou pela conversa. As abas são <b>Resumo clínico</b>, <b>Evolução e metas</b>, <b>Plano terapêutico</b> e, para profissionais, <b>Caso clínico</b>. Rascunhos feitos com IA só entram depois que você aprova.</p>'
+ '<p>Receitas, atestados e pedidos exigem registro profissional cadastrado. Cada documento tem validade, número de usos e um QR para conferência. A assinatura é eletrônica simples, <b>não ICP-Brasil</b>.</p>'
+ H2('Tarefas, avisos e outras funções')
+ lis(f'{ic("tarefas")} <b>Tarefas:</b> calendário e pendências. Marque a caixa ao concluir.',f'{ic("notif")} <b>Avisos:</b> alertas de segurança, receitas usadas e etapas concluídas. O número vermelho mostra os não lidos.',f'{ic("grafo")} <b>Relações:</b> mapa de quem cuida de quem.',f'{ic("hist")} <b>Histórico:</b> quem criou ou mudou cada compromisso.',f'{ic("notas")} <b>Anotações:</b> ficam só neste navegador. Apague em computador compartilhado.',f'{ic("biblioteca")} <b>Biblioteca:</b> diretrizes, seus materiais e preferências locais.',f'{ic("assistente")} <b>Assistente:</b> tira dúvidas sobre o uso do app.'))

C.append(H1('Para a recepção','Agenda, cadastros e contato com pacientes, sem acesso a conteúdo clínico.')
+ H2('Cadastrar um paciente')
+ pas('Em <b>Mais</b>, toque em <b>Usuários</b>.','Em <b>Novo usuário</b>, preencha nome, e-mail e telefone (usado no SMS).','Toque em <b>Criar com senha temporária</b>.','Copie a senha: ela aparece <b>uma única vez</b>. Entregue só ao paciente. No primeiro acesso ele cria a dele.')
+ H2('Vincular paciente e profissional')
+ '<p>Em <b>Usuários</b>, escolha o paciente e o profissional e toque em <b>Vincular</b>.</p>'
+ cx('al','Sem vínculo, o profissional não vê o paciente','Ele também não recebe os alertas de segurança dessa pessoa. Faça o vínculo no mesmo momento do cadastro.')
+ H2('Aprovar cadastros')+'<p>Quem criou a conta sozinho aparece em <b>Aprovações pendentes</b>. Confira os dados e toque em <b>Aprovar</b> ou <b>Recusar</b>.</p>'
+ H2('No dia a dia')
+ lis('<b>Agenda:</b> crie, remarque e atualize a situação quando a pessoa chegar.','<b>Conversas:</b> responda dúvidas de horário. Se um paciente falar em morrer ou se ferir, avise na hora o profissional responsável e oriente 192 e 188.','<b>Financeiro:</b> entradas, saídas e pendências do mês.'))

C.append(H1('Para administradores','Pessoas, chaves, créditos e segurança do sistema.')
+ telas(('adm_home','Início com Mais aberto.'),('a_psi','psi.talk: versão e credenciais.'),('a_users','Usuários: resumo e aprovações.'))
+ H2('Primeiro acesso')
+ '<p>Depois da instalação, abra o endereço e informe o <b>código de instalação</b>, que está no servidor. O assistente cria o primeiro administrador. Os comandos estão no arquivo <b>docs/IMPLANTACAO.md</b> do repositório.</p>'
+ H2('Usuários')
+ lis('Crie qualquer perfil, com senha temporária mostrada uma vez.','Cadastre o <b>registro profissional</b>. Sem CRM, o médico não usa a IA. O app não confere o número no CFM: confira você.','Redefina senha, destrave conta, encerre sessões, bloqueie e reative.','Só o superusuário cria outros administradores.')
+ H2('Rotina recomendada')
+ lis('Definir quem acompanha os avisos em cada turno e conferir se todo paciente tem profissional vinculado.','Guardar fora do servidor uma cópia da <b>DATA_KEY</b>. Sem ela, os prontuários não podem ser recuperados.','Revisar mensalmente usuários ativos e a auditoria.')
+ H2('psi.talk: versão, credenciais e acesso')
+ tab(['Bloco','O que faz'],[['Edição saúde mental','Liga ou desliga as funções de saúde mental.'],['Versão do psi.talk','Oficial usa IA e pagamentos reais. Demonstração não envia nada e simula a compra.'],['Credenciais','Mostra se cada chave está configurada e de onde vem. Toque em <b>Informar</b> ou <b>Trocar</b>, cole a chave, grave e depois <b>Testar</b>. A chave gravada aqui vale antes da do arquivo comum do servidor.'],['Modelos de IA','O primeiro da lista responde e o segundo faz a segunda leitura. Se um falhar, o próximo assume.'],['Quem pode usar','Lista de médicos, com créditos e uso em 30 dias. <b>Suspender</b> corta o acesso à IA; <b>Liberar</b> devolve.']])
+ '<p><b>Compra de créditos:</b> no Stripe, cadastre o endereço de webhook mostrado na tela e cole o segredo em Credenciais. Sem ele, o pagamento é feito mas os créditos não entram.</p>'
+ H2('Dois tipos de crédito')
+ tab(['','Créditos do psi.talk','Créditos e planos do sistema'],[['Onde','Saldo no topo de “Contar o caso”','Ícone Créditos, em Mais'],['Para quê','Ditado, organização e rascunho de casos','Transcrição, tradução e outros recursos com IA'],['Como entra','Pacotes pelo Stripe','Planos, tokens ou concessão do administrador']])
+ '<p>Em <b>Gerir créditos</b> você define regras, planos, custo por função, tokens e pedidos. Com a cobrança desligada, os recursos do sistema ficam livres.</p>'
+ H2('Integrações, financeiro e auditoria')
+ lis(f'{ic("integ")} <b>Integrações:</b> cadastro público e chaves de vídeo, IA, PayPal e SMS. Os valores são gravados cifrados e não voltam a ser exibidos.',f'{ic("fin")} <b>Financeiro:</b> resumo do mês e inadimplência.',f'{ic("audit")} <b>Auditoria:</b> quem fez o quê. <b>Verificar cadeia</b> mostra se algum registro foi alterado. Os alertas de anomalia pedem conferência.'))

C.append(H1('Privacidade e segurança')
+ tab(['Quem','Vê'],[['Profissional','Só pacientes vinculados a ele'],['Paciente','Os próprios dados. Não vê avaliações de segurança'],['Recepção e cuidador','Não veem conteúdo de saúde mental'],['Administrador','Configuração e consumo, sem conteúdo clínico']])
+ lis('Mensagens, notas e prontuário são gravados cifrados no servidor.','Os acessos ficam registrados na auditoria.','Quando a IA é usada, o texto vai para o provedor configurado pela clínica, sem os nomes reconhecidos. Isso só acontece com a sua autorização.')
+ H2('Cuidados de quem usa')
+ lis('Não compartilhe senha nem código de instalação.','Em aparelho de uso comum, toque em <b>Mais</b> e <b>Sair</b> ao terminar.','Bloqueie a tela do celular.','Paciente: se mora com alguém de quem prefere guardar segredo, saia da conta depois de usar.')
+ cx('al','Limites importantes','Os alertas dependem de alguém abrir o app. A detecção de falas de risco usa uma lista de expressões e falha em ironias, gírias, erros de digitação e outros idiomas. Um dia sem alerta não quer dizer um dia sem risco.'))

C.append(H1('Dúvidas e soluções')
+ tab(['O que acontece','O que fazer'],[
['Não vejo uma função','Ela pode não ser do seu perfil ou estar em <b>Mais</b>.'],
['O paciente não aparece para mim','Falta o vínculo. Peça à recepção.'],
['O microfone não aparece ou não grava','Permita o microfone no navegador. Se o botão não aparece, a clínica não configurou a transcrição: escreva.'],
['“Exclusivo para médicos com CRM”','Peça ao administrador para cadastrar o seu CRM.'],
['“Seu acesso está suspenso”','O administrador suspendeu o uso da IA. Fale com ele.'],
['Faltam créditos','Toque no saldo para comprar. O resto do app continua funcionando.'],
['Paguei e os créditos não entraram','Aguarde alguns minutos e reabra a tela. Se não resolver, o administrador confere o webhook do Stripe.'],
['A IA falhou','Os créditos voltam. Tente de novo ou registre a conduta à mão.'],
['Vídeo sem imagem ou som','Permita câmera e microfone e feche outros apps que os usem.'],
['A tela está antiga depois de uma atualização','Feche e abra o app, ou recarregue a página.'],
['Os ícones se mexem demais','Acessibilidade &gt; <b>Parar animações</b>.'],
['Fui parar em uma tela diferente, com menu lateral','É a Visão completa. Toque no ícone <b>Modo leve</b>.']]))

FUN=[('humor','Como estou','PHQ-9: humor e energia','Paciente'),('ansiedade','Ansiedade','GAD-7: preocupação e tensão','Paciente'),('respirar','Respirar','Exercícios guiados','Paciente'),('ajuda','Ajuda agora','192, 188 e plano para momentos difíceis','Paciente'),('prontuario','Meu cuidado / Prontuário','Resumo, evolução, plano e documentos','Paciente e profissional'),('chat','Conversas','Mensagens','Todos'),('agenda','Agenda','Consultas e lembretes','Todos'),('tarefas','Tarefas','Pendências e calendário','Equipe'),('notif','Avisos','Alertas e notificações','Equipe'),('tele','Teleconsulta','Vídeo, disponíveis agora e urgência','Todos'),('intervencoes','Técnicas','Intervenções breves com passo a passo','Profissional'),('rede','Rede','Para onde encaminhar na RAPS','Profissional'),('plano','Segurança','Avaliação e plano, na tela da pessoa','Profissional'),('psitalk','psi.talk','Contar o caso; no administrador, credenciais','Médico e administrador'),('biblioteca','Biblioteca','Diretrizes, materiais e preferências','Médico e administrador'),('grafo','Relações','Mapa de vínculos','Equipe'),('hist','Histórico','Mudanças na agenda','Equipe'),('notas','Anotações','Notas guardadas neste navegador','Equipe'),('cred','Créditos','Saldo e planos do sistema','Todos'),('credadm','Gerir créditos','Regras, planos, custos e tokens','Administrador'),('fin','Financeiro','Entradas, saídas e pendências','Recepção e administrador'),('users','Usuários','Cadastros, vínculos e aprovações','Recepção e administrador'),('integ','Integrações','Chaves e cadastro público','Administrador'),('audit','Auditoria','Registro de ações e alertas','Administrador'),('privpesq','Privacidade','Privacidade e pesquisa','Paciente'),('cfg','Ajustes','Uso de IA, tradução, entrada pelo rosto e conta','Todos'),('assistente','Assistente','Dúvidas sobre o uso do app','Todos'),('completa','Visão completa','Painel com menu lateral e quadros','Todos'),('sair','Sair','Encerra a sessão neste aparelho','Todos')]
C.append(H1('Índice de ícones','Todo ícone tem o nome escrito ao lado. Os que você não encontrar no início estão em Mais. O superusuário vê ainda Equipes, Contatos e Volumes, da base do sistema.')+tab(['','Nome','Para que serve','Quem vê'],[[ic(a,30),b,c,d] for a,b,c,d in FUN],'fun'))

SEC.append((1,'Folha do paciente (para imprimir)'))
C.append(f'''<section class="fol"><h1 id="s{len(SEC)}" style="break-before:auto">Folha do paciente</h1><p>Seu acesso: <b>psi.talk.m3d.pro</b> &nbsp; Usuário: ______________________________</p>
<div class="bx r"><h3>{ic('ajuda',44)} Em perigo agora</h3><p><span class="num">192</span> SAMU, emergência &nbsp;&nbsp; <span class="num">188</span> CVV, apoio emocional, 24 horas, gratuito</p><p style="margin:0">Ou vá à UPA ou ao pronto-socorro mais próximo. Se puder, fique perto de alguém de confiança.</p></div>
<div class="bx"><h3>{ic('humor',44)} Contar como estou</h3><p style="margin:0">Escreva ou fale na caixa do início e escolha <b>Enviar para</b> o seu profissional. Ou toque em <b>Como estou</b> e responda às perguntas.</p></div>
<div class="bx"><h3>{ic('respirar',44)} Respirar</h3><p style="margin:0">Toque em <b>Respirar</b>, depois em <b>Começar</b>, e acompanhe o círculo.</p></div>
<div class="bx"><h3>{ic('plano',44)} Meu plano</h3><p style="margin:0">Fica em <b>Ajuda agora</b>. Escreva em um dia calmo o que ajuda você e com quem pode contar.</p></div>
<div class="bx"><h3>{ic('agenda',44)} Próxima consulta</h3><p style="margin:0">Dia ____ / ____ às ____ : ____ &nbsp; com ______________________________</p></div>
<p>As mensagens do app não são acompanhadas 24 horas. O seu profissional pode demorar a responder.</p></section>''')
def num(c, i): return re.sub(r'(<h1 id="s\d+">)', rf'\g<1>{i}. ', c, count=1)
CORPO = ''.join(num(c, i) for i, c in enumerate(C, 1)); k = 0
for i, (n, t) in enumerate(SEC):
    if n == 1:
        k += 1
        if k < len(C): SEC[i] = (1, f'{k}. {t}')
