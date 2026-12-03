# Energia Aberta — cinco jornadas simuladas

**29 de novembro de 2026 · avaliação do protótipo local · branch `correcoes-dona-lurdes`, com alterações locais**  
[Auditoria anterior](../relatorios/avaliacao-energia-aberta-2026-11-28.html)

## Resumo

O Início responde quanto a conta fictícia deve dar assim que o painel está aberto. A planta e a fatura de demonstração explicam de onde vêm os números com poucos passos. O controle remoto dá à apresentação uma ação concreta, com mudança de potência que pode ser acompanhada em duas telas. A maior falha apareceu na jornada de quem traz a própria fatura. A aplicação dos dados funcionou, mas abrir **Conta** depois disso derrubou a interface. O segundo risco é de interpretação. Coexistem a casa fictícia do painel, a casa fictícia interativa, a projeção de 30 dias e a fatura pessoal.

## Método

- **Navegador.** Percorri o Início em Simples, a Conta de demonstração, Energia, Mais, Cômodos, o detalhe do banheiro, o comparador, a geração e o encerramento do convite e o cadastro/aplicação de uma fatura fictícia. Usei a interface e a árvore de acessibilidade. A sessão começou com o painel já configurado.
- **API e código.** Usei os resultados da verificação local do controle remoto com uma casa de teste e examinei os fluxos, os cálculos e a ordem dos componentes. As etapas de primeiro acesso limpo, montagem do sensor, votação, leitura horária, detalhes das ofertas e uso por câmera entram como percursos reconstruídos. A seleção do mês do meu ensaio foi feita por teclado após o preenchimento por automação não persistir. Isso não demonstra falha para quem usa o seletor normalmente.
- **Cliques.** Uma ativação de botão, aba, opção, filtro ou controle conta como um clique/toque. Campos preenchidos, rolagem, espera, abertura do link pela câmera e atalhos do navegador são descritos à parte. A base é o **Início já configurado**, salvo quando indicada outra. Para um visitante novo pelo caminho curto, some 3 ativações. Os números são custo do caminho, sem supor que uma pessoa real o descobriria de primeira.
- **Foco.** A ordem abaixo estima o que chama atenção pela posição, tamanho, contraste, texto e tarefa. Em tela estreita, a ordem foi reconstruída pelo layout. Não houve rastreamento ocular, teste em telefone físico nem entrevista. Notas, reações, hábitos e frequência são hipóteses dos cinco perfis.

## Quem são as cinco pessoas

| Pessoa fictícia | Rotina e gatilho | Prioridade | Afinidade (1–5) | Aberturas por semana | Condição de retorno |
|---|---|---|---:|---:|---|
| Lurdes, 64 | Organiza as contas da casa no celular, usa fonte maior e abriu o app depois de uma cobrança acima do esperado | Saber o total e o que pode reduzir | 4 | 1 na semana da conta, 0 nas demais | Encontrar a explicação da cobrança e uma ação prática |
| Mariana, 35 | Divide a conta com o parceiro, guarda o PDF da distribuidora e quer conferir a própria casa | Aplicar a fatura e explicar a linha de energia | 2 | 1 na semana da fatura, 0 após o bloqueio | Conta pessoal abrir e preservar os valores informados |
| Diego, 29 | Trabalha em casa, usa ar à tarde e consulta comparadores no computador | Decidir se compensa mudar fornecedor ou horário | 3 | 2 enquanto compara, 0–1 depois | Ver condições, custo efetivo e validade da simulação |
| Beatriz, 17 | Visita a feira com amigos, recebe o convite no celular e quer ver o efeito de um aparelho | Interagir e entender W e kWh | 5 | 1 na semana da feira, 0 em semanas comuns | Voltar com alguém ou refazer um desafio |
| Renato, 42 | Professor, prepara aula no notebook e alterna projeção e celular durante o ensaio | Mostrar custos, impacto de uma carga e diferenças entre cenários | 4 | 3 na semana da feira, 0–1 depois | Convite previsível e explicação clara dos cenários |

Escala de afinidade. 1 = não usaria para a tarefa proposta. 3 = útil em ocasiões específicas. 5 = voltaria a usar no contexto que motivou a primeira visita. As frequências são por contexto, sem inferência sobre retenção da população.

## 1. Lurdes — entender a cobrança e escolher um hábito

**Primeiro contato.** Abre pelo celular depois do jantar. Espera poder entrar sem senha e encontrar o valor do mês. Na primeira visita, Visitante → Pular → Simples são 3 ativações reconstruídas. O tutorial integral leva 7 ao todo, contando a entrada e a escolha de modo. Escolher Simples antes de ver o painel exige confiar na descrição da opção.

| Pergunta | Percurso | Cliques | Evidência |
|---|---|---:|---|
| De quanto é a previsão? | Ver cartão do Início | 0 | Navegador, R$ 292,00 |
| Por que parece mais alta? | Ler energia, taxas e comparação no mesmo cartão | 0 | Navegador, R$ 272,00 + R$ 20,00, 10% acima de outubro |
| Qual aparelho mais pesa? | Descer até Quem mais pesa | 0 + rolagem | Ranking visto no navegador, rolagem depende do visor |
| Quanto gasta o banheiro? | Cômodos → Banheiro | 2 | Navegador, R$ 99 e 36% |
| O que é iluminação pública? | Conta → botão de ajuda da linha | 2 | Valor e controle vistos. A abertura da ajuda é reconstruída |
| Como aumentar a letra? | Mais → Texto maior | 2 + possível rolagem | Código |

**Ranking de foco no celular.** 1. R$ 292,00 do destaque. 2. Energia e taxas, com a variação logo abaixo. 3. Dica da semana. 4. Ranking de aparelhos. 5. Gráfico de sete dias e atalhos. Na Conta, a prioridade muda para o total pago de R$ 265,00, seguido da divisão e das ajudas. Esse total corresponde a outubro, enquanto R$ 292,00 é a previsão de novembro.

**Reação simulada.** Gostaria de ler reais antes de kWh e de encontrar chuveiro, ar e geladeira em ordem (R$ 97, R$ 79 e R$ 35 arredondados). Poderia interpretar a frase “Sua conta” como cobrança pessoal até ler a indicação de demonstração. Esperaria uma ação junto ao primeiro aparelho, como simular efeito de encurtar o banho, e um caminho evidente para inserir sua conta. A cada novo boleto, voltaria se conseguir reconhecer de imediato mês, tipo de valor e fonte.

## 2. Mariana — cadastrar uma fatura e revisar o resultado

**Primeiro contato.** Abre com o PDF em outra aba. O perfil é local e a jornada começa com a expectativa de que os valores aplicados apareçam também na aba Conta. Para o ensaio usei mês de referência de 2026, 200 kWh e R$ 220,00 para total e energia, com taxas opcionais em branco.

| Pergunta | Percurso | Cliques | Evidência |
|---|---|---:|---|
| Onde digitar a fatura? | Início → Usar os dados da minha casa, ou Mais → Minha casa | 1 pelo atalho ou 2 pelo menu | Atalho visível e rota do menu percorrida |
| O que está faltando? | Minha casa → Próximo passo com formulário vazio | 2 acumulados pelo atalho | Navegador mostrou orientação para mês e os três números |
| Meu total já aparece? | Minha casa → Próximo passo → Chuveiro elétrico → Aplicar dados ao painel | 4 pelo atalho + 4 campos | Contagem do caminho direto. Ensaio usou menu e tentativa extra |
| Qual o peso do chuveiro? | Preset de 5.500 W, 0,5 h/dia, 30 dias | Incluso no preenchimento acima | Cálculo, 82,50 kWh e R$ 90,75, 41,25% do consumo informado |
| Onde está a explicação na minha fatura? | Depois de aplicar, tocar Conta | 1 adicional, 5 acumulados sem desvios | Bloqueado no navegador |

**Ranking de foco.** 1. Abas dos passos. 2. Conta real do mês e campos obrigatórios. 3. Campos opcionais e ajuda. 4. Botão Próximo. 5. Aplicação e exportação. No retorno ao Início, o destaque passou a R$ 220,00 e a indicação passou a “Seus dados”.

**Reação simulada.** Gostaria de ver R$ 220,00 preservados e de começar com um aparelho pronto. O formulário teria menos atrito se separasse os quatro campos essenciais e explicasse a estimativa antes de avançar. A tela vazia na Conta quebraria a confiança e faria Mariana voltar ao PDF. O erro reproduzido foi `Cannot read properties of undefined (reading 'titulo')` em `Ajuda`. A linha pessoal usa `energia`, sem entrada correspondente no glossário da fatura. A correção proposta é adicionar a explicação da energia informada e tratar IDs desconhecidos com segurança. O resultado esperado é que a Conta pessoal abra e que a ajuda da linha explique o valor cadastrado.

## 3. Diego — comparar preço, condições e horário

**Primeiro contato.** Vê o ar em segundo lugar no Início e tenta entender se o desconto compensa. Espera poder informar kWh e comparar ofertas por uma mesma parcela. Depois do primeiro acesso prefere Completo, pois quer olhar horários e conferir números.

| Pergunta | Percurso | Cliques | Evidência |
|---|---|---:|---|
| Qual oferta custa menos? | Início → Escolher seu fornecedor | 1 + rolagem | Navegador, destaque e ranking exibidos |
| Consigo filtrar e conferir o contrato? | Comparador → Sem fidelidade → abrir uma oferta | 3 acumulados pelo atalho | Controles vistos, sequência reconstruída |
| Posso testar outro consumo? | Comparador → focar campo numérico → informar kWh | 2 acumulados com foco + digitação | Campo inspecionado |
| Quando minha casa fictícia gasta mais? | Início → Completo → Consultar valores por dia e hora | 2 + rolagem | Código e cálculo, pico às 19h |
| Há recomendação de três meses? | Conta → Dá pra pagar menos? | 2 | Código, área de Empresas |

**Ranking de foco.** 1. Consumo mensal. 2. Custo de energia na distribuidora. 3. Menor preço e condições. 4. Filtros. 5. Ranking, regra de retorno e critérios. Em desktop, o ranking pode ser lido em paralelo ao painel de referência.

**Reação simulada.** A R$ 221,79 na Andrômeda para 272 kWh, a diferença de R$ 50,21 chama atenção. A instalação completa e a possibilidade de desligar o ar por até 30 minutos, até quatro vezes por mês mediante combinação, podem mudar a escolha porque Diego trabalha no horário de maior calor. Gostaria de ver rapidamente a opção com menor custo que preserve seu critério, e distinguir instalação, mensalidade e custo de energia. Esperaria que comparar sua conta pessoal preservasse o contexto, com uma explicação de por que a oferta horária exige dados adicionais.

## 4. Beatriz — brincar com a casa e entender o que mudou

**Primeiro contato.** Recebe o QR do apresentador e abre o link no celular. Espera descobrir logo o que pode tocar. O convite pode ter apenas um convidado ativo, então os amigos assistem ou aguardam a troca de QR.

| Pergunta | Percurso | Cliques | Evidência |
|---|---|---:|---|
| Como ligar o ar? | Após abrir o convite → Quarto infantil → Ar-condicionado | 2 | Percurso pelo código. Resultado confirmado pela API |
| Ele realmente desligou? | Tocar novamente no ar | 1 adicional | API, queda de 900 W |
| Perdi todo o consumo quando desliguei? | Ler o acumulado após desligar | 0 adicionais | API, energia acumulada preservada |
| A luz pequena também gasta? | No quarto → ligar luz noturna | 1 | Código e estimativa de arredondamento |
| Posso responder à pesquisa? | No app principal, Mais → Pesquisa → tema → Registrar voto | 4 | Código. Jornada separada do link convidado |

**Ranking de foco no celular.** 1. Planta e cômodo reconhecível. 2. Ilustração e objeto acionável. 3. Mudança no estado do aparelho. 4. Lista de controles. 5. Consumo ao vivo, que pode ficar depois da planta. No computador do professor o painel de consumo fica ao lado, com posição mais favorável.

**Reação simulada.** Gostaria de causar uma mudança que todo mundo consegue ver. Na API, durante o ciclo observado da geladeira, 120 W passaram a 1.020 W com o ar ligado. Após 2,116 minutos simulados, o ar tinha acumulado 0,03174 kWh. O relógio avança um minuto simulado por segundo real. Uma luz de 1 W muda a potência imediatamente, mas cerca de 30 segundos reais podem passar antes de o gasto isolado arredondar para 0,001 kWh. Beatriz poderia achar que o toque falhou olhando só kWh ou reais. Um resumo fixo de potência e energia durante o toque ajudaria, com Wh ou indicação de consumo menor que 0,001 kWh. Ela voltaria para outro desafio em aula, com pouca razão para abrir semanalmente fora desse contexto.

## 5. Renato — preparar e conduzir a demonstração em sala

**Primeiro contato.** Antes da aula, abre a casa no notebook e pretende convidar um aluno. Depois quer mostrar a mesma energia em horários diferentes e terminar com o caminho do dinheiro. Precisa separar na fala os cenários de exemplo e o experimento ao vivo.

| Pergunta | Percurso | Cliques | Evidência |
|---|---|---:|---|
| Como gerar o convite? | Mais → Controle remoto da casa → Conectar celular | 3 | Navegador, contador inicial de 15:00 |
| Como encerrar? | Na casa → Encerrar sessão | 1 adicional | Navegador e API |
| Como mostrar uso fora de ponta? | Mais → Controle remoto → Simular um mês → Mais uso fora de ponta | 4 do Início | Caminho pelo código, números reproduzidos |
| Onde estão ICMS, federais e iluminação? | Energia → Sua casa / etapa 4 | 2 | Mapa e controle vistos, composição verificada no código |
| Como orientar sobre o sensor? | Início → Como conectar o sensor | 1 + rolagem | Atalho visto, etapas do sensor reconstruídas |

**Ranking de foco no desktop.** 1. Planta e título da casa. 2. Potência ao vivo e relógio. 3. Último comando e ranking de aparelhos. 4. Convite e ações de sessão. 5. Comparação mensal, fechada inicialmente. No mapa, origem e mapa aparecem antes da composição da etapa selecionada.

**Reação simulada.** Gostaria de ver o impacto do comando do aluno no painel. A API confirmou que o primeiro convidado entra, um segundo recebe 403 e o link encerrado recebe 410. O convite depende da conexão com o servidor local e o roteiro de um mês usa hábitos fixos. Renato esperaria um aviso claro junto ao resultado de que os comandos ao vivo não alteram os hábitos usados no mês. Também pode perder de vista o QR conforme a lista de aparelhos cresce. Aumentar a visibilidade de convite e encerramento facilita repetir o exercício.

| Cenário fixo de 30 dias | kWh | Custo |
|---|---:|---:|
| Habitual | 431,10 | R$ 428,94 |
| Intenso | 672,48 | R$ 669,12 |
| Econômico | 290,30 | R$ 288,84 |
| Mais uso fora de ponta | 431,10 | R$ 358,89 |

Valores reproduzidos pelo modelo. Mais uso fora de ponta preserva 431,10 kWh e reduz R$ 70,05 perante o habitual. A sessão ao vivo usa R$ 1/kWh. Os cenários mensais usam R$ 0,80 e R$ 1,45 por kWh conforme o período fictício. No mapa didático do cenário auditado, o acumulado evolui de R$ 85,75 para R$ 105,35, R$ 159,25 e R$ 265,00. A etapa final inclui R$ 12,25 federais, R$ 49,00 de ICMS e R$ 15,00 de iluminação pública.

## Áreas complementares e atalhos

| Área | O que a pessoa encontra | Esforço e risco observado ou previsto |
|---|---|---|
| Tutorial e boas-vindas | Explicação das abas e escolha Simples ou Completo | 3 ativações pelo caminho curto de visitante e 7 pelo integral. O código das sobreposições merece ensaio de Tab e Shift+Tab |
| Cômodos | Planta, cores, ranking e lista de aparelhos | 2 para abrir o cômodo, 4 para chegar ao detalhe de um aparelho se a pessoa já abriu o cômodo, pois precisa fechar a folha e usar a lista. Pelo ranking do Início, o aparelho em destaque abre em 1 |
| Mapa de calor | Gráfico por dia e hora e tabela numérica consultável | 2 a partir de Simples mais rolagem. O conteúdo fica mais fundo no Completo |
| Caminho da energia | Seleção de fontes, etapas, reprodução e valores | Energia → Seguir o dinheiro são 2 ativações, com espera nominal de 6,6 s até a etapa final. Escolher a fonte muda o roteiro mantendo a fatura didática. Em modo pessoal, a faixa geral pode conflitar com o contexto didático da página |
| Sensor | Tomada individual e guia de sensor de quadro | Via atalho, até Conectar são 7 ativações contando o foco na senha de teste, mais digitação. Rede errada acrescenta 1. Há duas esperas programadas. A simulação ainda pode induzir a buscar uma senha real |
| Empresas | Histórico de três meses e exigências de instalação | 2 via Conta na demonstração. O código prevê aviso quando existe só uma fatura pessoal, mas a rota via Conta pessoal esbarra na falha reproduzida |
| Pesquisa | Votos locais e agregados por tema | 4 para votar em um tema via Mais. As contagens representam marcações locais, com possibilidade de nova entrada. Não permitem deduzir pessoas únicas |
| Tema e fonte | Preferências em Mais | 2 ativações por preferência, com possível rolagem |
| Modo de apresentação | Gestos no logo para demonstração de calor | 3 toques rápidos e mais 1 para alternar calor. Difícil descobrir sem a dica em Mais e fácil confundir com a casa interativa |

## Priorização e critérios de aceite

| Ordem | Trabalho | Por que vem antes | Verificação proposta |
|---|---|---|---|
| P0 | Corrigir abertura de Conta pessoal | Bloqueia a tarefa de quem já digitou e aplicou dados | Inserir 200 kWh e R$ 220,00, aplicar, abrir Conta e usar ajuda de Energia sem erro. Conferir também a Conta fictícia |
| P1 | Identificar o contexto junto ao número | Confundir fatura, previsão e cenário compromete a interpretação | Pedir que a pessoa nomeie a origem e o mês de cada valor sem receber explicação prévia |
| P1 | Aproximar estado do aparelho, potência e acumulado do controle | Viabiliza a demonstração em celular e evita confusão com arredondamento | Ligar ar e luz de 1 W em telefone. Ver o estado e a potência sem sair do cômodo |
| P1 | Facilitar descoberta e encerramento do QR | O apresentador precisa convidar e trocar de aluno rapidamente | Ensaiar no Wi-Fi da apresentação, com câmera, dois convidados, troca de QR e perda seguida de retorno de conexão |
| P2 | Dar acesso direto ao detalhe do aparelho na folha do cômodo | Elimina fechar e procurar outra lista | De Início, Cômodos → Banheiro → Chuveiro em três ativações |
| P2 | Organizar os quatro campos essenciais e posicionar condições das ofertas no ranking | Reduz leitura e melhora comparação | Encontrar potência, resultado e restrições sem ajuda, inclusive com fonte grande |
| P2 | Rever texto do sensor e testar foco do tutorial | Protege a confiança e melhora o acesso | Usar dados fictícios no ensaio e alcançar todos os controles via teclado sem vazar foco |
| P2 | Medir se há uso após o primeiro contato | A pesquisa local não responde sobre retorno | Entrevistar cinco pessoas reais e pedir um diário simples de aberturas por duas semanas |

## Roteiro para validar com pessoas reais

1. Fazer as cinco tarefas sem dizer o nome da tela ou dos botões. Registrar conclusão espontânea, com ajuda ou bloqueio, tempo até a primeira informação correta, cliques, erros, retornos e rolagem.
2. Depois de cada tarefa, perguntar o que apareceu primeiro, o que parecia clicável, qual era a expectativa, o que gostou e o que faltou. Para contexto, pedir que a pessoa explique com suas palavras se o número é uma fatura pessoal, um exemplo, uma projeção ou uma leitura.
3. Repetir pelo menos um fluxo em celular pequeno, com texto maior e navegação por teclado. Ensaiar a câmera e a rede da feira separadamente do teste de lógica.
4. Pedir nota de afinidade de 1 a 5 e expectativa semanal. Comparar com o diário após duas semanas, indicando dias de fatura e de feira para contextualizar as aberturas.

## Referências do aplicativo

- Navegação, entrada e preferências. [App](../src/App.jsx), [Entrada](../src/telas/Entrar.jsx), [Tutorial](../src/telas/Tutorial.jsx), [Boas-vindas](../src/telas/BoasVindas.jsx), [Mais](../src/telas/Mais.jsx).
- Fatura, estimativas e ofertas. [Início](../src/telas/Inicio.jsx), [Cômodos](../src/telas/Comodos.jsx), [Conta](../src/telas/Conta.jsx), [Minha casa](../src/telas/MinhaCasa.jsx), [Modelo da casa](../src/lib/casa.js), [Composição da conta](../src/lib/conta.js), [Comparador](../src/telas/Comparador.jsx), [Ofertas fictícias](../src/data/ofertas.json).
- Demonstração. [Mapa](../src/components/MapaEnergia.jsx), [Controle remoto](../src/telas/CasaDemo.jsx), [Servidor](../server/casaDemo.js), [Cenários](../src/lib/casaDemo.js), [Sensor](../src/telas/Sensor.jsx), [Pesquisa](../src/telas/Interesse.jsx).

## Auditoria ampliada por tela e estado

Esta rodada aprofunda a revisão de código e executa casos de borda no motor de dados. **Reproduzido** significa observado no navegador, API ou execução direta do módulo, conforme indicado. **Constatado no código** descreve uma condição verificável na implementação. **A verificar** significa que a consequência ainda precisa de ensaio. P0 bloqueia uma tarefa central. P1 pode produzir perda, erro de interpretação ou interromper a apresentação. P2 cobre atrito, acessibilidade ou robustez. A prioridade é uma avaliação do impacto no protótipo.

### Funcionalidade, persistência e conta

| ID | Área | Prioridade e evidência | Falha ou risco | Critério para fechar |
|---|---|---|---|---|
| F01 | Conta pessoal | P0 · reproduzido no navegador | Com fatura de 200 kWh e R$ 220,00 aplicada, abrir Conta deixa a interface vazia. A ajuda tenta ler o título de uma entrada ausente no glossário | Abrir a conta pessoal e explicar a parcela de energia. A ausência de outra entrada no glossário também não deve derrubar a tela |
| F02 | Validação numérica | P1 · reproduzido no módulo | Uma sequência de 400 dígitos no consumo vira infinito e passa como fatura válida. Os resultados podem virar valores não finitos | Recusar entradas não finitas antes de aplicar e exibir erro junto ao campo |
| F03 | Consistência monetária | P1 · reproduzido nos cálculos | As duas tolerâncias independentes podem permitir discrepância exibida. Com energia de 200,004, total digitado de 200,008, consumo de 200 e tarifa de 1, a casa é aceita. O painel calcula R$ 200,00 e o total informado arredonda para R$ 200,01 | Normalizar valores monetários, validar precisão e tomar o total a ser exibido como uma única referência |
| F04 | Leituras | P1 · reproduzido no módulo | Uma data como 2026-11-99 passa pela expressão regular e pode entrar na projeção quando vem de importação | Validar data de calendário, vínculo com aparelho e intervalo mensurável |
| F05 | Hábitos mensais | P1 · reproduzido no módulo | Um aparelho de 1.000 W por uma hora em 31 dias gera 31 kWh mesmo com fatura de novembro. Leitura e consumo em espera já usam o tamanho do mês | Ajustar ou explicar o limite de dias e usar a mesma base no formulário e no resultado |
| F06 | Importação | P1 · reproduzido no módulo | Uma lista de 201 aparelhos devolve 200. Leituras também têm limite silencioso de 1.000. Se datas ou IDs válidos forem descartados, o resultado pode mudar sem aviso | Rejeitar com mensagem ou apresentar resumo do que será preservado e descartado antes de aplicar |
| F07 | Importação e visita | P2 · constatado no código | Estrutura com campos inválidos pode entrar como rascunho. A leitura do arquivo é integral e ocorre antes da validação. Cancelar a seleção, importar arquivo muito grande e importar referências órfãs merecem ensaio | Cancelamento mantém estado, entradas fora do limite mostram diagnóstico e a casa anterior segue disponível |
| F08 | Armazenamento | P1 · constatado no código | Falhas de persistência do rascunho são sinalizadas. A gravação da cópia aplicada não tem verificação equivalente. Com armazenamento cheio, recarregar pode restaurar uma cópia aplicada antiga | Simular falha de gravação e avisar qual versão existe apenas na sessão |
| F09 | Reset | P1 · constatado no código | O reset preserva a chave do rascunho no armazenamento, mas remove a cópia aplicada, preferências e votos locais. O texto pode dar expectativa diferente da perda efetiva | Confirmar o escopo com linguagem explícita e verificar os efeitos nas duas versões da casa |
| F10 | Navegação | P2 · constatado no código | Voltar usa o histórico global e pode sair da aplicação quando uma rota é aberta de outro site ou aba. O destino indicado só é usado em histórico curto | Testar entrada por link e histórico externo. Voltar no app deve levar ao destino esperado |
| F11 | Fatura comum | P2 · constatado no código | O vencimento da fatura fictícia é montado como dia 15 do mês atual. A referência é o mês anterior. A pessoa pode ler a data como vencimento da própria casa | Manter a indicação de exemplo junto do vencimento e testar a virada de dezembro para janeiro |

### Simulação, conexão e empacotamento

| ID | Área | Prioridade e evidência | Falha ou risco | Critério para fechar |
|---|---|---|---|---|
| S01 | Contexto dos dados | P1 · observado no navegador e código | Painel de exemplo, fatura pessoal, casa de feira e cenários mensais representam universos diferentes. Faixas globais podem continuar dizendo “Seus dados” numa tela didática | Identificar a origem no ponto de leitura e testar se uma pessoa nova distingue os quatro conjuntos sem ajuda |
| S02 | Comparador e Tarifa Branca | P1 · constatado no código | Há valores e horários fictícios, taxas mantidas por hipótese e custo de instalação fora da oferta. A economia em reais pode parecer proposta contratual. Relatório de três meses também usa perfil horário de um dia típico | Exibir premissas junto à diferença e conferir se a pessoa sabe o que entra no valor |
| S03 | Sensor | P1 · constatado no código | A etapa simulada pede uma senha e orienta conferir a etiqueta real do roteador. O estado “conectado” pode ser interpretado como leitura efetiva do sensor | Usar campo ou ação claramente fictícia, destacar que nenhuma medição real começou e manter separado o estado do relatório |
| S04 | Cargas pequenas | P2 · cálculo reproduzível | A potência muda de imediato, mas uma lâmpada de 1 W pode parecer sem efeito em kWh e R$ por arredondamento | Conferir carga de 1 W por 30 s reais e fornecer unidade ou indicação adequada abaixo do limiar |
| S05 | Automáticos e simultaneidade | P1 · parcial, verificação da API anterior cobriu um comando no ar | A geladeira cicla, alguns aparelhos desligam por duração e o painel destaca o último comando manual. O destaque pode sobreviver ao desligamento automático. A soma com cargas simultâneas e o limite temporal merecem ensaio controlado | Ligar duas cargas, deixar uma expirar, validar watts, energia e mensagem com a outra ativa, incluindo reinício |
| S06 | Convite na rede | P1 · parcial, exclusividade e encerramento verificados na API | O navegador escolhe IP local ou o endereço usado pelo anfitrião. Interface virtual, rede de convidados, mudança de endereço ou DNS podem produzir QR válido porém inacessível ao celular | Testar câmera física e rede da feira, conferir endereço e oferecer retorno claro se o link não alcança o host |
| S07 | Convite retomado | P1 · constatado no código | Vínculo do aparelho depende do armazenamento da aba. Fechar a aba e reabrir pelo QR pode perder a identidade original enquanto o convite segue ocupado | Ensaiar recarga da mesma aba, fechamento, nova aba, perda de rede e expiração real de 15 min |
| S08 | Disponibilidade ao vivo | P1 · constatado no código | Casas e convites vivem na memória do servidor. Reiniciar limpa sessões e resultados. Parar o anfitrião ou perder a rede pode deixar a pessoa sem saber se um comando foi aplicado | Reiniciar durante uma sessão e mostrar perda e recuperação com estado coerente. Validar reenvio sem presumir sucesso |
| S09 | Navegador com armazenamento restrito | P2 · constatado no código | Leitura de sessionStorage no controle acontece durante renderização, fora das proteções usadas para preferências. Um ambiente que negue o armazenamento pode falhar antes de mostrar instruções | Restringir armazenamento e obter estado de erro ou alternativa utilizável |
| S10 | Deploy estático | P1 · constatado no código, hospedagem a verificar | A rota da casa ao vivo é montada nos hooks de servidor dev/preview do Vite. A compilação de arquivos estáticos por si só não inclui esse servidor | Ensaiar o ambiente de entrega do evento e conferir que a rota de sessão responde com JSON e permite convidado em outra tela |
| S11 | PWA e atualização | P1 · constatado no código, reprodução de versão a verificar | O cache de navegação grava a resposta sem checar o status e a usa como fallback. Uma página de erro pode substituir a cópia boa. O controle remoto precisa de servidor, mesmo com a interface carregada offline | Rodar preview, aquecer cache, devolver erro, desligar a rede e verificar resposta offline e retomada após atualização |
| S12 | Limite de sessões | P2 · constatado no código | O servidor recusa novas casas ao atingir 200. Casas ociosas só são removidas conforme tráfego e após três horas. Reinício do servidor elimina todas | Ensaiar muitas aberturas de abas de teste sem ambiente compartilhado e definir mensagem e recuperação para o apresentador |

### Design, acessibilidade e explicação

| ID | Área | Prioridade e evidência | Risco e verificação |
|---|---|---|---|
| U01 | Primeiro acesso | P2 · código | Testar se iniciantes entendem modo, perfil local e dados fictícios antes de ver o painel. Comparar saída curta com tutorial completo |
| U02 | Modal e teclado | P1 · código | Tutorial e boas-vindas declaram modal. Ensaiar contenção e retorno do foco, inclusive no modal sobre modal e ao navegar para outra tela |
| U03 | Visor estreito e zoom | P1 · a verificar | Reexecutar em 320 e 390 px com texto normal e ampliado. Medir rolagem involuntária, corte de valores, botões da planta e tabelas do comparador |
| U04 | Estados e contraste | P2 · a verificar | Rodar claro e escuro. Medir contraste de texto suave, chips, estado ligado/desligado e foco. Conferir se cor é complementada por texto ou nome acessível |
| U05 | Gráficos e movimento | P2 · a verificar | Avaliar com teclado, leitor de tela e movimento reduzido. A grade horária possui tabela alternativa. Verificar séries dos gráficos semanais, setas do mapa e reprodução animada |
| U06 | Visibilidade do convite | P1 · código e navegador | No computador o convite vem abaixo do ranking. No celular o consumo ao vivo fica abaixo dos controles. Conferir descoberta e leitura com ranking longo e tela pequena |
| U07 | Hierarquia das tarefas | P2 · percursos observados | Os cliques para acessar aparelhos são baixos, mas a pessoa pode rolar ou fechar folhas antes de encontrar o item. Medir sucesso espontâneo e tempo até a resposta, com e sem tutorial |
| U08 | Pesquisa local | P2 · código | Contagem agrega marcações e uma pessoa pode votar de novo ao voltar. Conferir se o texto evita interpretar votos como usuários únicos ou pesquisa de retenção |
| U09 | Mensagens e recuperação | P1 · parcial | A Conta pessoal cai sem mensagem. Em sensor, convite e importação, verificar se a ação seguinte é clara após erro e se o foco chega à orientação |
| U10 | Documentação e feira | P2 · inspeção | Conferir README contra o comportamento de retorno à distribuidora e as condições offline da casa ao vivo. Ensaio deve incluir o ambiente real de apresentação |

### Matriz de conclusão desta rodada

| Recorte | Situação | O que falta |
|---|---|---|
| Início, Conta didática, Cômodos, Energia, menu, comparador e casa com QR | Caminhos principais observados | Revisão completa por caminho em celular e desktop, inclusive zoom, fontes do mapa e filtros |
| Fatura pessoal e validação | Falhas F01 e F02–F06 confirmadas na superfície indicada | Repetir após correções, incluir divergência, faturamento com créditos, consumo zero, importação e persistência |
| QR e simulação ao vivo | Entrada exclusiva, ar e revogação verificados anteriormente pela API | Temporizadores simultâneos, expiração completa, Wi-Fi da feira, câmera, atualização de estado e retomada |
| Cálculos e comparação | Cálculos principais reproduzidos | Limites de valores permitidos, transições horárias e consistência entre totais arredondados |
| Design e acessibilidade | Hierarquia estimada e pontos estruturais inspecionados | Dispositivos físicos, leitor de tela, contraste medido, teclado e zoom em todos os estados |
| Instalação e ambiente | Arquitetura Vite e estratégia do cache inspecionadas | PWA em preview, atualização, funcionamento offline, ambiente publicado e carga concorrente |
| Explicação e retenção | Cinco perfis simulados | Pessoas reais repetindo tarefas sem ajuda e diário de retorno |

**Sequência recomendada.** Resolver F01 e refazer a jornada da Mariana. Em seguida, tratar o grupo de validação e preservação de dados F02–F09. Antes da feira, verificar contexto dos números, senha simulada, entrega do servidor, convite e recuperação. Use a matriz para ampliar cobertura por combinações. Ela documenta o que foi descoberto e o que ainda precisa de execução.

**Evidências adicionais no repositório.** [Armazenamento](../src/lib/armazenamento.js), [estado global](../src/estado.jsx), [layout e ação Voltar](../src/components/Tela.jsx), [service worker](../public/sw.js), [inicialização](../src/main.jsx), [configuração do Vite](../vite.config.js).

## Terceira rodada — o que acontece entre tarefas

A revisão abaixo parte de situações que um teste focado numa única tela não costuma alcançar. Entradas são fictícias. Os três casos marcados como reproduzidos foram executados diretamente no motor de dados.

| ID | Evidência | Cenário e consequência | Aceite proposto |
|---|---|---|---|
| X01 | Reproduzido · P1 | O parser transforma entradas mal agrupadas como `1.2,3` em 12,3 e `1.00,50` em 100,50. O campo pode aceitar um erro de digitação como outro valor válido | Aceitar formatos brasileiros com agrupamento consistente e mostrar o valor interpretado antes de aplicar |
| X02 | Reproduzido · P1 | Duas leituras de 24 h, uma de 8 kWh e outra de 2 kWh, produzem projeção de 150 kWh para novembro. Duplicar a primeira faz a projeção subir para 180 kWh. A entrada não representa início e fim com precisão suficiente para distinguir leituras legítimas de sobreposição | Avisar sobre registros idênticos e tratar sobreposição quando houver informação suficiente. Explicar a média ponderada pelo intervalo |
| X03 | Reproduzido · P1 | Um aparelho marcado como Casa toda de 20 kWh, mais 10 W em espera, atribui 5,44 kWh a cada um dos cinco cômodos em novembro. Todos passam a ter dados mesmo sem aparelhos localizados | Informar que houve rateio e distinguir medição ou estimativa atribuída ao cômodo de uma parcela geral da casa |
| X04 | Código · P1 | Remover um aparelho do rascunho também elimina suas leituras. Enquanto a versão anterior permanece aplicada, o painel ainda pode exibir o aparelho removido | Explicar o efeito na confirmação ou oferecer desfazer. Identificar claramente a versão aplicada e avisar quando ela divergir do rascunho |
| X05 | Código · P2 | Uma leitura válida de outro mês pode continuar marcada como medida na lista, mas fica fora da projeção da fatura ativa | Indicar na linha se o registro entra no cálculo e por qual motivo fica de fora. Oferecer visão por mês |
| X06 | Código · P1 | A consulta periódica da casa tem limite de 4,5 s. Enviar um comando usa a mesma função sem passar um sinal de cancelamento. Se a resposta ficar pendente, os controles que dependem desse comando podem continuar bloqueados | Simular resposta que não termina. Exibir “resultado desconhecido”, atualizar o estado pelo servidor e permitir a próxima ação segura |
| X07 | Código · P1 | Depois que a chave do anfitrião se torna inválida, a consulta tenta criar uma casa nova. Uma reinicialização pode trocar a sessão e zerar o exercício entre duas leituras | Mostrar que a sessão anterior terminou, indicar que os números pertencem à nova casa e pedir novo convite quando necessário |
| X08 | Código · P2 | O painel didático usa cálculo memorizado. Se a aba ficar aberta na virada do dia ou mês, partes da interface que leem a data diretamente podem divergir das que usam o cálculo anterior | Abrir antes da virada, cruzar meia-noite e verificar atualização coerente do período, sem apagar o rascunho |
| X09 | Código · P2 | Nome e preferências são persistidos no navegador e os comentários pressupõem continuidade local. Duas abas editando a mesma casa podem manter cópias distintas e gravá-las sem coordenação | Ensaiar edição concorrente em abas e impedir sobrescrita silenciosa ou avisar sobre a versão em conflito |
| X10 | Código · P2 | Alguns gráficos exibem séries diárias e perfis horários gerados. Uma ponta de uso no exemplo pode ser interpretada como um evento observado na casa | Fazer a legenda explicar período, unidade e origem. Pedir a alguém que diga se consegue localizar um evento real daquele dia |

### Casos de regressão para repetir após mudanças

| Caso | Preparação e sequência | Resultado observável | Situação |
|---|---|---|---|
| R01 · centavos | Aplicar 200 kWh, R$ 220,00. Abrir Início, Conta, Comparador e voltar | Conta abre. A referência pessoal e as parcelas fecham. Comparador identifica sua base | Bloqueado na aba Conta na versão auditada |
| R02 · separadores | Digitar `1.234,56`, `1234.56`, `1.2,3` e um número longo em campos equivalentes | Formatos aceitos têm valor previsível. Os demais recebem orientação sem alterar o painel | Agrupamento inválido e infinito reproduzidos no motor |
| R03 · sobreposição | Importar um aparelho com duas leituras válidas e repetir a primeira | A projeção não muda silenciosamente ao duplicar | Falha reproduzida no motor |
| R04 · mês curto | Aplicar fevereiro de 2027, fevereiro de 2028 e novembro com 31 dias declarados de uso | Os limites do mês e a referência aparecem na UI e no cálculo | 31 dias em novembro reproduzidos no motor |
| R05 · editar e desistir | Aplicar uma casa, editar aparelho sem reaplicar, navegar e recarregar | Usuário sabe que vê uma edição pendente. Versão aplicada e rascunho são previsíveis | Pendente em navegador |
| R06 · isolamento | Começar em perfil local, sair, entrar como visitante, modificar e sair novamente | Visitante começa sem a fatura alheia. Perfil reabre com dados esperados | Pendente em navegador |
| R07 · conflito | Abrir a mesma casa em duas abas. Salvar mudanças diferentes e recarregar ambas | Conflito é explícito ou mudanças são preservadas por regra conhecida | Pendente em navegador |
| R08 · comando sem resposta | Em controlar casa, interromper conexão na hora de ligar o ar. Retomar a rede e ler watts e acumulado nas duas telas | Estado converge. A interface indica se o comando foi aplicado | Pendente em navegador e telefone |
| R09 · circuito de acessibilidade | Passar por boas-vindas, formulário, ajuda da conta, mapa e comparador usando Tab, Shift+Tab, Enter e Escape | Ordem útil, foco visível, retorno do foco e nenhum bloqueio para continuar | Pendente por fluxo completo |
| R10 · valor sem cor | Em 320 px, fonte grande, tema escuro e movimento reduzido, tentar identificar cômodo, aparelho e oferta selecionados | Seleção e estado legíveis por texto ou nome acessível, com controles visíveis | Pendente em navegador |
| R11 · recuperação de feira | Convidar telefone, ligar duas cargas, recarregar a aba, trocar QR e deixar o novo convite vencer | Consumo e potência explicáveis em cada transição. Convite vencido deixa de comandar | Exclusividade e revogação verificadas na API. Restante pendente |
| R12 · rede e instalação | Abrir versão de preview, preparar funcionamento offline, parar servidor e retomar | Telas estáticas recuperam conforme prometido e o controle declara dependência da rede | Pendente em preview e telefone |

### Registro para repetir com os cinco perfis

Use uma linha por tentativa e registre a versão, a largura útil da tela e o estado inicial. Exemplo de cabeçalho para planilha ou formulário:

| Perfil | Tarefa e ponto de partida | Cliques até o primeiro resultado correto | Campos e rolagem | Erros e voltas | Resultado sem ajuda | Primeira informação relatada | Afinidade de 1 a 5 | Aberturas previstas e reais |
|---|---|---|---|---|---|---|---|---|
| Identificador sem nome real | Enunciado e modo inicial | Número ou tarefa bloqueada | Quantidade e motivo | Registrar cliques sem efeito | Sim, com ajuda ou bloqueado | Resposta espontânea | Nota e motivo | Separar semana comum, fatura e feira |

Para comparar versões, repita o mesmo enunciado e o mesmo ponto de partida. Registre a causa quando o caminho de menor número de cliques exigir que a pessoa já conheça um atalho. A tarefa de explicar a fatura deve incluir indicar o período, a origem e o que entra no valor. A tarefa ao vivo deve incluir prever o que acontece ao desligar o aparelho. Esses critérios ajudam a distinguir localizar um número de entendê-lo.

[Motor de cálculos e validação](../src/lib/casa.js) · [Formulário e leituras](../src/telas/MinhaCasa.jsx) · [Controle ao vivo](../src/telas/CasaDemo.jsx) · [Estado entre telas](../src/estado.jsx) · [Simulador didático](../src/lib/simulador.js)

## Plano de correção consolidado

O primeiro marco é Mariana conseguir aplicar a fatura, abrir Conta, entender a parcela de energia e voltar ao painel. O segundo é preservar os dados da casa ao editar, importar e recarregar. O terceiro é Renato conseguir repetir a apresentação com outro aluno mesmo após uma queda de conexão. As ações abaixo cobrem os 43 achados identificados nas matrizes F, S, U e X. São propostas de implementação e validação. Para itens ainda hipotéticos, o primeiro passo é executar o cenário e registrar o resultado antes de mudar o produto.

### 1. Recuperar a fatura e proteger os cálculos

| Achados | Correção proposta | Evidência necessária para concluir |
|---|---|---|
| F01, U09 | Cadastrar a explicação de energia pessoal no glossário. Fazer o controle de ajuda consultar a entrada antes de renderizar. Se faltar uma explicação, preservar a linha, seu valor e o restante da fatura. Posicionar mensagens recuperáveis junto ao controle que falhou | R01 completo com conta pessoal e fictícia. Abrir a ajuda por teclado, fechar e conferir o retorno do foco |
| F02, F03, X01 | Centralizar o parser de números. Validar agrupamento de milhares e finitude. Para dinheiro, aceitar até duas casas decimais e comparar parcelas e total em centavos inteiros. Preservar precisão maior no preço por kWh e arredondar somente ao obter a cobrança | R01 e R02. Repetir os exemplos de F03 e X01 e verificar os mesmos valores no formulário, Início e Conta |
| F04, F05, X02, X05 | Validar datas pelo calendário e limitar dias ao mês da fatura. Identificar leituras fora do período. Alertar sobre duplicata idêntica antes de aplicar. Para detectar sobreposição entre registros diferentes, coletar início e fim do intervalo e preservar a identificação de registros antigos com intervalo incerto | R03 e R04 mais uma leitura válida fora do mês. Mostrar quais registros entraram na projeção e por quê |
| X03 | Manter consumo sem localização em uma linha “Casa toda”. Exibir rateio somente quando houver uma regra visível. Ao calcular o total, contabilizar a parcela geral uma única vez | Repetir o cenário dos 27,2 kWh. A soma deve fechar e os cômodos sem aparelho localizado devem ser reconhecíveis |
| X10 | Identificar gráficos horários e diários com unidade, período e origem dos valores, inclusive ao abrir o detalhe | Pedir ao visitante que explique de onde saiu o pico das 19h e se há medição da sua residência |

### 2. Preservar o trabalho da pessoa

| Achados | Correção proposta | Evidência necessária para concluir |
|---|---|---|
| F06, F07 | Checar tamanho e formato antes de importar. Validar limites, IDs e vínculos sem truncar. Mostrar resumo da importação e substituir a casa somente após validação integral | Arquivo com 201 aparelhos, 1.001 leituras, referência órfã, JSON inválido e cancelamento. A casa original permanece recuperável em todos os casos de erro |
| F08, X04 | Identificar rascunho e versão aplicada. Sinalizar falha ao salvar qualquer uma delas e oferecer exportação. Ao remover aparelho, informar quantas leituras serão removidas e permitir cancelar ou desfazer | R05, mais tentativa com armazenamento cheio. Após recarregar, o conteúdo recuperado corresponde ao aviso dado |
| F09, X09 | Explicitar no reset quais dados serão apagados. Versionar o rascunho por gravação e detectar mudança feita em outra aba antes de sobrescrever. Permitir preservar uma cópia em conflito | R06 e R07 com dados fictícios. Conferir antes/depois de cancelar e confirmar o reset |
| F10, F11, X08 | Fazer Voltar levar a uma rota interna conhecida quando a entrada veio de fora. Atualizar o período na virada de dia e no retorno à aba. Rotular o vencimento fictício junto à data | Abrir link direto e voltar. Cruzar meia-noite e a virada dezembro–janeiro. Conferir período de referência, vencimento e total nas telas |

### 3. Mostrar o significado dos números

| Achados | Correção proposta | Evidência necessária para concluir |
|---|---|---|
| S01, S02 | Nomear o conjunto de dados junto a cada total. No comparador, alinhar a mesma parcela, mostrar instalação e condições junto à economia. Nos cenários mensais, mostrar os hábitos e a tarifa usados e como diferem da sessão ao vivo | Comparar a mesma casa antes e depois de mudar o horário. A pessoa deve explicar por que o custo muda com os mesmos 431,10 kWh |
| S03 | Trocar a senha do roteador por uma ação fictícia de pareamento. Identificar sensor demonstrativo nas telas que consomem seu estado | Concluir, interromper e repetir a conexão sem inserir credencial pessoal. Conferir que a interface descreve corretamente a origem dos dados |
| S04, S05 | Exibir Wh para consumos muito pequenos. Diferenciar último comando de estado atual. Mostrar término automático de uma sessão e calcular o total de potência pelas cargas efetivamente ativas | Ligar luz de 1 W e duas cargas maiores, deixar uma expirar e verificar o acumulado e a potência em ambos os dispositivos |
| U07, U08 | Abrir o detalhe do aparelho diretamente da folha do cômodo. Identificar votos locais como marcações por tema e distinguir quantidade de respostas de pessoas únicas | Repetir a jornada do banheiro em três ativações. Votar em dois temas e verificar que o resumo não sugere dois participantes |

### 4. Garantir continuidade na feira

| Achados | Correção proposta | Evidência necessária para concluir |
|---|---|---|
| S06, S07, U06 | Manter o estado de conexão e o botão de encerramento visíveis junto à planta. Oferecer seleção do endereço de rede e instrução de recuperação quando a aba original do convidado for perdida. Preservar o limite de um controlador | R11 na rede do evento, com dois celulares e troca de convidado. Conferir o destino do QR pela câmera e a revogação do convite anterior |
| S08, X06, X07 | Adotar tempo limite para comandos. Se a resposta se perder, consultar o estado antes de indicar sucesso ou repetir. Avisar quando o servidor criar outra casa e invalidar a apresentação anterior | R08 e R11. Registrar watts, energia e última ação antes e depois da falha, incluindo reinício do servidor |
| S09, S12 | Proteger acesso ao armazenamento da aba e oferecer sessão temporária quando possível. Dar ao apresentador uma saída clara quando a capacidade for atingida e encerrar casas ociosas sem atingir as ativas | Exercitar armazenamento indisponível e limite em ambiente isolado. Confirmar mensagem de recuperação e continuidade de uma sessão existente |
| S10, S11, U10 | Documentar o comando e o ambiente que servem tanto interface quanto API. Guardar no cache apenas respostas válidas da aplicação, limitar a limpeza aos caches do projeto e atualizar o roteiro de operação offline | R12 em preview e na hospedagem escolhida. Reabrir depois de uma atualização, indisponibilidade e resposta de erro sem perder a última interface válida |

### 5. Fechar design, compreensão e acessibilidade

| Achados | Correção proposta | Evidência necessária para concluir |
|---|---|---|
| U01, U02 | Explicar a escolha Simples/Completo com um exemplo concreto e oferecer entrada curta. Reutilizar contenção e restauração de foco nas sobreposições de boas-vindas e tutorial | R09 desde o primeiro acesso. Percorrer tutorial completo e caminho curto somente pelo teclado |
| U03, U04, U05 | Rever quebras em 320 e 390 px, contraste em ambos os temas, nome acessível e estado textual dos controles. Oferecer equivalentes numéricos aos gráficos. Respeitar movimento reduzido na reprodução | R09 e R10, com fonte ampliada, leitor de tela e medição de contraste. Registrar elemento, tamanho, estado e resultado de cada falha |

### Encerramento de cada correção

Registrar no item original a versão corrigida, o dispositivo, o cenário executado, o resultado esperado, o observado e a evidência. Usar **corrigido e verificado** quando o cenário passar no ambiente afetado. Para um risco não reproduzido, registrar **não reproduzido nas condições ensaiadas**. Os testes com telefone, câmera, rede da feira e pessoas reais continuam identificados separadamente até a execução.

## Correções implementadas e verificações de 2 de dezembro de 2026

Versão local de desenvolvimento. Os ensaios de interface usaram Microsoft Edge no Windows, com perfis temporários e dados fictícios. As cinco jornadas acima continuam sendo simulações de uso.

### Ensaio da apresentação

1. No computador, abrir Início e escolher **Conectar controle da casa** para mostrar o QR. Quando o celular abre o convite, o computador volta ao Início. O cartão principal passa a mostrar a fatura da sessão. O convite reserva um controle por até 15 minutos reais.
2. No celular, escanear o QR pelo mesmo Wi-Fi. Os cartões mostram o cômodo, o estado do aparelho e a potência. O filtro **Ligados** reúne os aparelhos ativos.
3. Ligar o ar de 900 W e a luz noturna de 1 W. Avançar uma hora acrescenta 0,901 kWh. Avançar um dia acrescenta mais 21,624 kWh. Desligar a luz e avançar 30 dias acrescenta 648 kWh só ao ar. Entre comandos continua correndo um minuto simulado por segundo real.
4. Observar no computador a conta acumulada, a potência atual, os aparelhos ligados e o consumo de cada um. A conta usa R$ 1,00/kWh e zero taxas adicionais. Encerrar o convite preserva o acumulado. Reiniciar a casa desliga os aparelhos e zera a sessão.

No ensaio de integração, duas instâncias do Edge representaram o computador e o celular. O teste decodificou a imagem do QR e abriu o endereço da rede local no segundo navegador. O cartão da fatura mostrou os 900 W do ar-condicionado e o avanço de 30 dias. Outra aba já aberta no Início recebeu os comandos. O acumulado permaneceu após desligar o aparelho e recarregar a página. Os atalhos de Início e Mais abriram o QR diretamente.

### Resultado por grupo de achados

| Achados | Mudança no produto | Evidência obtida |
|---|---|---|
| F01–F03, X01, U09 | Glossário da fatura pessoal, proteção de entradas ausentes, validação de separadores e de valores finitos, conciliação em centavos | No Edge, uma conta de 200 kWh e R$ 220,00 abriu após a aplicação. A ajuda de energia abriu por Enter e, após Escape, o foco voltou ao botão. Testes do motor cobrem formato e discrepâncias. |
| F04–F05, X02, X05 | A projeção considera o calendário da fatura, informa por que uma leitura ficou de fora e permite filtrar o mês. O horário inicial e a duração permitem detectar intervalos coincidentes. Leituras antigas continuam aceitas com indicação de horário desconhecido | Regressões para data inválida, mês curto, ano bissexto, duplicata, intervalos adjacentes, sobreposição e medição que ultrapassa o mês. |
| X03, X04, X10 | Aparelhos sem localização ficam em Casa toda. A remoção informa a quantidade de leituras afetadas. Mudanças pendentes aparecem no editor e no painel pessoal. Séries horárias e diárias têm valores consultáveis em tabelas | Teste de soma por cômodo e verificação em duas abas de que editar um aparelho preserva a última versão aplicada. |
| F06–F09, X09 | Importação limitada por tamanho, contagem e vínculo. A confirmação resume o arquivo. Rascunho, versão aplicada e conflito têm avisos próprios. A exportação da versão aplicada fica disponível se a gravação falhar. O reset explica o que preserva | Testes de formato e contagem. No Edge, duas edições concorrentes produziram aviso e a recarga preservou o rascunho salvo. Um visitante começou sem fatura e o perfil recuperou os dados ao voltar. |
| F10–F11, X08 | Voltar tem destino interno. O vencimento de exemplo é rotulado. O período é revisto durante o uso e no retorno à aba | O painel aberto em dezembro avançou para janeiro sem recarga no ensaio com relógio controlado. |
| S01–S03 | A homologação calcula sua própria conta. O comparador identifica a parcela de energia, o mês, os custos e as condições da oferta. O pareamento do sensor usa uma ação fictícia | Conferência do comparador na interface e da conta ao vivo em duas sessões de navegador. A compreensão das premissas pelo visitante exige observação presencial. |
| S04–S05, U06 | Aparelhos começam desligados e mantêm seu estado até o próximo comando. A tela destaca potência, consumo em Wh ou kWh e último comando confirmado | O teste da API reproduz os três avanços do roteiro, o tempo entre comandos e o reinício. O computador acompanhou o controle pelo endereço de rede no Edge. |
| S06–S09, X06–X07 | Convite com seleção de interface de rede, estado do vínculo, troca e encerramento. Consultas e comandos têm tempo limite. A tela informa perda da sessão. Há alternativa em memória quando o navegador restringe o armazenamento | Ensaios de reserva por um convidado, troca, revogação e expiração com relógio controlado. Um comando aplicado com resposta perdida convergiu após a consulta seguinte. Recarregar o controle preservou a identidade. O anfitrião gerou QR com armazenamento de sessão bloqueado. |
| S10–S12, U10 | README descreve servidor e condições offline. O cache preserva respostas válidas e limita a limpeza às versões do aplicativo. Casas ativas e ociosas têm tratamento distinto no limite de capacidade | No preview, a fatura pessoal reabriu com resposta HTTP 503 e com a rede desligada. O convite voltou a funcionar após reconexão. A API foi exercitada com 200 casas em uma instância isolada. |
| U01–U05, U07–U08 | Diálogos de entrada e tutorial, atalho ao detalhe no cômodo, contagem de marcações por tema, contraste e ajuste das telas estreitas. Gráficos oferecem valores em tabela | O controle foi usado a 320 e 390 px, nos dois temas com texto maior. Em 320 px, Comparador, Cômodos e Mais passaram a caber na largura da página. O axe verificou dez telas em 390 px nos dois temas, e o controle convidado em 320 px. Após os ajustes de contraste, a execução não apontou violações nas regras avaliadas. |

**Validação fora do computador.** Ainda falta escanear o QR com câmera física na rede da apresentação, testar a leitura por voz no telefone e observar pessoas reais usando o app sem orientação. Preferência, compreensão espontânea e frequência semanal continuam sem medição com participantes. A sessão vive na memória do servidor da apresentação e seu consumo se perde se esse processo for reiniciado.

**Verificação reproduzível.** Na raiz do projeto, `npm test` executa as regressões de faturamento, projeções e API, `npm run teste` confere o simulador didático e `npm run build` gera a versão de apresentação.
