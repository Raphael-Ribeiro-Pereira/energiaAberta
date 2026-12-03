# Energia Aberta · protótipo de demonstração

![Logo do Energia Aberta](public/logo.png)

Painel de consumo de energia **por aparelho e por cômodo**, com conta de luz explicada em palavras simples, o caminho da energia (da usina até a tomada) e um comparador de fornecedores para quando o mercado residencial abrir (previsão: nov/2028).

Projeto da disciplina **Inovações para Engenharia (UFABC) · Grupo 2**. Serve para mostrar a ideia e testar a proposta de valor. **Não é produto final.**

> O painel identifica a origem dos valores. A homologação calcula energia pelas potências e comandos da sessão. A tarifa é fictícia.

---

## 1. Instalar (uma vez, com internet)

Precisa do [Node.js](https://nodejs.org) 22 ou mais novo.

```bash
npm install
```

## 2. Rodar no computador

```bash
npm run dev
```

Abra **http://localhost:5173**.

## 3. Abrir no celular (mesmo Wi-Fi)

```bash
npm run celular
```

O terminal mostra um **QR code** e o endereço (ex.: `http://192.168.0.12:5173`). Aponte a câmera do celular para o QR.

Também funciona o comando do jeito tradicional: `npm run dev -- --host`.

**Não abriu no celular?**

1. **Confira o Wi-Fi:** o celular e o computador precisam estar na **mesma rede**.
2. **Firewall do Windows:** na primeira vez, o Windows pergunta se o Node.js pode usar a rede. Marque **"Redes privadas"** e clique em Permitir. Se a rede estiver como "Pública", mude em *Configurações → Rede e Internet → Wi-Fi → Tipo de perfil de rede → Privada*.
3. **Descobrir o IP na mão:** no Windows, rode `ipconfig` e procure **"Endereço IPv4"** do adaptador Wi-Fi. No Mac, `ipconfig getifaddr en0`.
4. **Wi-Fi da faculdade bloqueando:** muitas redes de universidade isolam os aparelhos (um não enxerga o outro). Use o **plano B**: ligue o **roteador (hotspot) do celular**, conecte o notebook nele e rode `npm run celular` de novo.

## 4. Instalar como app (PWA)

- **Android (Chrome):** menu ⋮ → **"Adicionar à tela inicial"** (ou "Instalar app").
- **iPhone (Safari):** botão Compartilhar → **"Adicionar à Tela de Início"**.

**Sobre funcionar sem internet:** os navegadores só deixam o app "guardar tudo" (service worker) em `localhost` ou HTTPS. Pelo IP local (`http://192.168...`) o ícone na tela inicial funciona, mas o modo offline não. Na prática: o controle e a conta de homologação precisam de conexão com o servidor. Para a feira, rode `npm run aula` no computador e toque em **Conectar controle da casa** no Início ou em **Controle remoto da casa** no Mais. O QR aparece direto. Quando o celular entra pelo convite, o computador volta ao Início e a fatura acompanha os comandos. Outras abas do Início no mesmo endereço e perfil do navegador também acompanham a sessão. Os avanços de 1 h, 24 h e 720 h somam o uso contínuo dos aparelhos ligados. Para hospedar a experiência em outro ambiente, ele precisa servir também a API de sessões.

## 5. Plano B: versão final (estática)

```bash
npm run aula
```

Gera a versão final (`dist/`), mostra o QR code e abre o servidor na porta **4173**, sem precisar de internet.

Outras formas:

```bash
npm run build
```

```bash
npm run preview
```

```bash
npx serve dist
```

(`npx serve` baixa um programa na primeira vez, então precisa de internet. Prefira `npm run preview`.)

## 6. Modo demonstração (escondido)

**Toque 3 vezes rápido no logo** (canto de cima). Abre um painel com:

| Botão | O que faz |
|---|---|
| ☀️ Simular dia de calor | Ar-condicionado dispara, a previsão da conta sobe |
| 📊 Simples/Completo | Troca o jeito de ver o painel |
| 🌗 Tema claro/escuro | Mesma coisa que em Mais |
| 📡 Sensor | Marca o sensor como conectado/desconectado |
| 🔤 Texto maior | Aumenta todas as letras |
| ♻️ Resetar demonstração | Volta tudo ao começo (tela de boas-vindas) |

## 7. Roteiro da demo (3 minutos)

| Tempo | Tela | O que mostrar | O que falar |
|---|---|---|---|
| 0:00 | Entrar | Toque em **Só quero conhecer o app** (ou crie uma conta), passe o tutorial e escolha **Simples** | "Quem aqui entende a sua conta de luz? A ideia é abrir essa caixa-preta." |
| 0:20 | Início | Previsão (R$ 272, +11%), "quem mais pesa". Toque no **chuveiro** | "Um banho de 10 minutos custa R$ 0,92. A pessoa vê onde está o dinheiro." |
| 0:50 | Modo demo | 3 toques no logo → **Simular dia de calor** | "Um dia de calor e a previsão pula pra R$ 362. Dá para ver isso *antes* da conta chegar." |
| 1:15 | Cômodos | O quarto vira o vilão (ventilador girando). Ao lado, a lista de aparelhos | "Dá pra ver a casa por cômodo, como no app de casa inteligente." |
| 1:35 | Conta | Ligue **"Mostrar todas as explicações"**. Depois, "Para onde vai o seu dinheiro?" → **Seguir o dinheiro** | "Cada linha da conta em português claro. E o dinheiro: geração, transmissão, distribuidora, impostos." |
| 2:05 | Energia | O mapa já mostra a sua distribuidora (Itaipu + solares). Toque em ▶ **Seguir o dinheiro**: a moedinha para em cada barreira e mostra quanto ficou ali | "A energia se mistura na rede, mas dá pra entender de onde ela pode vir. E a conta vai somando a cada etapa, até a casa acender." |
| 2:25 | Comparador | A mesma conta em 5 empresas fictícias; mexa no consumo e nos filtros | "Fase 2: em 2028 a pessoa vai poder escolher fornecedor. Com o consumo real, a comparação é honesta." |
| 2:45 | Quero usar | Peça para 1 colega preencher no **seu** celular | "Esse é o nosso teste de demanda." |

> Cada celular guarda a **própria** lista de interessados. Para contar a turma toda, passe o mesmo aparelho de mão em mão (ou use o computador).

## 8. Checklist antes de entrar na sala

- [ ] Celular e notebook com mais de 80% de bateria (e carregador na mochila)
- [ ] `npm install` feito em casa (precisa de internet)
- [ ] `npm run build` rodou sem erro (plano B pronto)
- [ ] Testou `npm run celular` **na rede da faculdade** (ou no hotspot)
- [ ] Firewall do Windows liberado para "Redes privadas"
- [ ] Hotspot do celular configurado (plano B)
- [ ] App já aberto no celular antes de começar (e não recarregar)
- [ ] Modo demonstração → **Resetar** (começa na tela de boas-vindas)
- [ ] Brilho da tela no máximo e modo "Não perturbe" ligado
- [ ] Projetor: o **tema claro** costuma aparecer melhor
- [ ] Prints das telas principais no celular (plano C, se tudo falhar)

---

## Novidades

- **Login, cadastro e tutorial**: conta só neste aparelho (a senha não é guardada). Quem cria conta vê um tutorial de 5 passos; dá para rever em Mais → Ver tutorial.
- **PC**: menu lateral e telas em duas colunas (Início, Cômodos, Comparador, Caminho).
- **Aparelhos dentro de Cômodos**, com os gráficos e a tabela por aparelho.
- **Dica da semana** no Início: horário de ponta, bandeira da distribuidora, consumo de madrugada (possível fuga) e stand-by.

## Como o protótipo foi pensado (UX)

Pessoas de todas as idades e classes sociais vão usar, então o app copia padrões de apps que quase todo mundo já conhece:

| Padrão | Inspirado em | Onde está |
|---|---|---|
| Número grande em destaque no topo | Apps de banco (Nubank, Mercado Pago) | Previsão da conta no Início |
| Barra de baixo com ícone + nome | WhatsApp, Nubank, iFood | Navegação |
| Painel que sobe de baixo | Google Maps, iFood | Detalhes de aparelho, explicações |
| Mascote que reage, só em momentos-chave | Duolingo, Octopus Energy | Faísca: boas-vindas, dia de calor |
| Escolher o nível no começo | Duolingo | Modo Simples × Completo |
| Casa por cômodos | Google Home, Apple Casa | Tela Cômodos |
| Rota no mapa + etapas da entrega | Google Maps, iFood | Caminho da energia |
| Gasto por aparelho | Sense, Emporia (monitores de energia) | Aparelhos |
| Passo a passo de configuração | Google Home | Conectar sensor |

Outras decisões:

- **Letra grande (18 px) e alto contraste**: legível a 2 metros. Tem a opção "Texto maior".
- **Cor nunca sozinha**: todo status tem ícone + frase (bom para daltônicos).
- **Botões grandes** (mínimo 44 px), fáceis de tocar.
- **Português simples**: kWh aparece só no modo Completo. No Simples, tudo em R$.
- **Leve**: sem internet depois de aberto, fonte embutida no app, animações em CSS (rodam bem em celular simples).
- **Visual sério, humor só no movimento**: os textos são diretos, sem emojis nem piadas. O que descontrai são as animações: os ícones dos aparelhos "funcionam" (as gotas do chuveiro caem, o tambor da máquina gira), a lâmpada da dica acende, a conta "sai da impressora", a casa acende quando a energia chega e o Faísca sua no dia de calor.
- **Cores dos gráficos testadas**: laranja, ciano, azul e amarelo passaram num verificador de daltonismo e de contraste, nos temas claro e escuro. Cada aparelho tem sempre a mesma cor, mesmo quando o ranking muda.
- **Respeita "reduzir movimento"** do celular: quem ativou vê tudo parado.
- **Tema claro/escuro** em Mais → Do seu jeito (o ícone de ajustes no topo leva até lá).

## Estrutura do projeto

```
src/
├─ data/          ← TODOS os dados fictícios (mude aqui!)
│  ├─ casa.json      aparelhos, cômodos, tarifa de exemplo
│  ├─ fatura.json    conta fictícia + explicações
│  ├─ rota.json      fontes de energia (com a posição no mapa) e divisão do dinheiro
│  ├─ mapa-brasil.json  contorno dos estados (malha do IBGE)
│  ├─ ofertas.json   ofertas fictícias do comparador
│  └─ sensor.json    materiais e passos da instalação
├─ lib/
│  ├─ simulador.js   gera o consumo (o mesmo dia sempre dá o mesmo número)
│  ├─ conta.js       valor da fatura e quanto cada etapa do caminho acrescenta
│  ├─ formato.js     R$, kWh, porcentagem
│  └─ armazenamento.js  salva preferências no navegador
├─ components/    peças reutilizáveis (logo, Faísca, mapa da energia, painel de baixo...)
├─ telas/         uma tela por arquivo
├─ estado.jsx     estado global (tema, modo, navegação)
└─ App.jsx        liga as telas aos endereços (#/inicio, #/conta...)
scripts/
├─ qr.js          QR code no terminal
└─ teste.js       teste rápido do simulador e da conta (npm run teste)
```

**Quer mudar um número?** Edite os arquivos em `src/data/`. Exemplo: a potência do chuveiro está em `casa.json` → `"potenciaW": 5500`.

## Tecnologias

React 19 + Vite + Tailwind CSS 4 · Recharts (gráficos) · Lucide (ícones) · fonte Nunito Sans. A casa de homologação usa uma API local em memória para sincronizar os controles. A fatura pessoal fica no navegador.
