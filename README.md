# Energia Aberta · protótipo de demonstração

![Logo do Energia Aberta](public/logo.png)

Painel de consumo de energia **por aparelho e por cômodo**, com alertas, conta de luz explicada em palavras simples, o caminho da energia (da usina até a tomada) e um comparador de fornecedores para quando o mercado residencial abrir (previsão: nov/2028).

Projeto da disciplina **Inovações para Engenharia (UFABC) · Grupo 2**. Serve para mostrar a ideia e testar a proposta de valor. **Não é produto final.**

> ⚠️ **Todos os dados são simulados.** Tarifas, ofertas, fornecedores, alertas e medições são fictícios e aparecem rotulados como exemplo. A regra de retorno ao mercado regulado está marcada como **"a confirmar"**.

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

**Sobre funcionar sem internet:** os navegadores só deixam o app "guardar tudo" (service worker) em `localhost` ou HTTPS. Pelo IP local (`http://192.168...`) o ícone na tela inicial funciona, mas o modo offline não. Na prática: **depois de aberto, o app roda inteiro no celular**. Tudo já foi carregado, então ele continua funcionando mesmo se o Wi-Fi cair. Só **não recarregue a página**.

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
| ☀️ Simular dia de calor | Ar-condicionado dispara, a previsão da conta sobe e chega um alerta |
| ⚡ Disparar alerta | Mostra um alerta ao vivo (relâmpago na tela + aviso que treme) |
| 📊 Simples/Completo | Troca o jeito de ver o painel |
| 🌗 Tema claro/escuro | Mesma coisa que o interruptor do topo |
| 📡 Sensor | Marca o sensor como conectado/desconectado |
| 🔤 Texto maior | Aumenta todas as letras |
| ♻️ Resetar demonstração | Volta tudo ao começo (tela de boas-vindas) |

## 7. Roteiro da demo (3 minutos)

| Tempo | Tela | O que mostrar | O que falar |
|---|---|---|---|
| 0:00 | Boas-vindas | A porta abre e o raio cai. Escolha **Simples** | "Quem aqui entende a sua conta de luz? A ideia é abrir essa caixa-preta." |
| 0:20 | Início | Previsão (R$ 272, +11%), "quem mais pesa". Toque no **chuveiro** | "Um banho de 10 minutos custa R$ 0,92. A pessoa vê onde está o dinheiro." |
| 0:50 | Modo demo | 3 toques no logo → **Simular dia de calor** | "Um dia de calor e a previsão pula pra R$ 362. O app avisa *antes* da conta chegar." |
| 1:15 | Cômodos | O quarto vira o vilão (ventilador girando) | "Dá pra ver a casa por cômodo, como no app de casa inteligente." |
| 1:35 | Conta | Ligue **"Mostrar todas as explicações"**. Depois, "Para onde vai o seu dinheiro?" → **Seguir o dinheiro** | "Cada linha da conta em português claro. E o dinheiro: geração, transmissão, distribuidora, impostos." |
| 2:05 | Caminho (De onde vem) | Toque em **Itaipu** (Brasil + Paraguai) | "A energia se mistura na rede, mas dá pra entender de onde ela pode vir." |
| 2:25 | Comparador | Faixa "quando o mercado abrir", 3 ofertas fictícias | "Fase 2: em 2028 a pessoa vai poder escolher fornecedor. Com o consumo real, a comparação é honesta." |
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

## Como o protótipo foi pensado (UX)

Pessoas de todas as idades e classes sociais vão usar, então o app copia padrões de apps que quase todo mundo já conhece:

| Padrão | Inspirado em | Onde está |
|---|---|---|
| Número grande em destaque no topo | Apps de banco (Nubank, Mercado Pago) | Previsão da conta no Início |
| Barra de baixo com ícone + nome | WhatsApp, Nubank, iFood | Navegação |
| Sininho com bolinha de contagem | Instagram, apps de banco | Alertas |
| Painel que sobe de baixo | Google Maps, iFood | Detalhes de aparelho, explicações |
| Mascote simpático e tom leve | Duolingo, Octopus Energy | Faísca ⚡ |
| Escolher o nível no começo | Duolingo | Modo Simples × Completo |
| Casa por cômodos | Google Home, Apple Casa | Tela Cômodos |
| Linha do tempo de entrega | iFood, Correios | Caminho da energia |
| Gasto por aparelho | Sense, Emporia (monitores de energia) | Aparelhos |
| Passo a passo de configuração | Google Home | Conectar sensor |

Outras decisões:

- **Letra grande (18 px) e alto contraste**: legível a 2 metros. Tem a opção "Texto maior".
- **Cor nunca sozinha**: todo status tem ícone + frase (bom para daltônicos).
- **Botões grandes** (mínimo 44 px), fáceis de tocar.
- **Português simples**: kWh aparece só no modo Completo. No Simples, tudo em R$.
- **Leve**: sem internet depois de aberto, fonte embutida no app, animações em CSS (rodam bem em celular simples).
- **Respeita "reduzir movimento"** do celular: quem ativou vê tudo parado.
- **Tema claro/escuro** pelo interruptor de luz no topo (acender = claro, apagar = escuro).

## Estrutura do projeto

```
src/
├─ data/          ← TODOS os dados fictícios (mude aqui!)
│  ├─ casa.json      aparelhos, cômodos, tarifa de exemplo
│  ├─ alertas.json   alertas e as frases de humor
│  ├─ fatura.json    conta fictícia + explicações
│  ├─ rota.json      fontes de energia e divisão do dinheiro
│  ├─ ofertas.json   ofertas fictícias do comparador
│  └─ sensor.json    materiais e passos da instalação
├─ lib/
│  ├─ simulador.js   gera o consumo (o mesmo dia sempre dá o mesmo número)
│  ├─ formato.js     R$, kWh, porcentagem
│  └─ armazenamento.js  salva preferências no navegador
├─ components/    peças reutilizáveis (logo, Faísca, painel de baixo...)
├─ telas/         uma tela por arquivo
├─ estado.jsx     estado global (tema, modo, alertas, navegação)
└─ App.jsx        liga as telas aos endereços (#/inicio, #/conta...)
scripts/
├─ qr.js          QR code no terminal
└─ teste.js       teste rápido do simulador (npm run teste)
```

**Quer mudar um número?** Edite os arquivos em `src/data/`. Exemplo: a potência do chuveiro está em `casa.json` → `"potenciaW": 5500`.

## Tecnologias

React 19 + Vite + Tailwind CSS 4 · Recharts (gráficos) · Lucide (ícones) · fonte Nunito. Sem backend, sem banco de dados, sem envio de dados.
