# Veltria — Inteligência que conecta seu dinheiro

Ecossistema de inteligência financeira baseado em Open Finance (projeto acadêmico UNICAP). Reúne contas, cartões, investimentos, extrato unificado e projeção de fluxo de caixa em um único ambiente, com controle transparente de consentimentos.

## Telas

| Tela | Arquivo | O que faz |
|---|---|---|
| Login | `index.html` | Layout dividido com painel da marca Veltria, campo de senha com botão mostrar/ocultar e links para cadastro e recuperação. |
| Criar conta | `cadastro.html` | Cadastro com validação em tempo real, indicador de força da senha, lista de requisitos e aceite dos Termos/LGPD. |
| Esqueci a senha | `esqueci-senha.html` | Fluxo em etapas: envio de e-mail, confirmação neutra, estado de link expirado e redefinição com indicador de força. |
| Início | `inicio.html` | Patrimônio consolidado, cards uniformes por categoria, gráfico de rosca (Chart.js), cards por instituição com link para consentimentos, Panorama do Pix no Brasil (Dados nacionais) e Mercado hoje (Selic e dólar via Banco Central). |
| Instituições | `instituicoes.html` | Resumo de conexões, cards padronizados, modal de revogação e fluxo de permissão em etapas com estados alternativos (negado, erro de conexão, consentimento expirado). |
| Extrato | `extrato.html` | Indicadores de receitas, despesas e saldo líquido, barra de filtros com chips, gráfico de gastos por categoria (Chart.js) e tabela responsiva. |
| Fluxo de caixa | `fluxo.html` | Gráfico com histórico real (linha contínua), marca "Hoje" e projeção (linha tracejada) em 3/6/12 meses, recorrentes considerados e metas em cards com barra de progresso (CRUD via Back4App). |
| Perfil e configurações | `configuracoes.html` | Dados pessoais, avatar, preferências sincronizadas de tema e notificações, alteração de senha, gestão de consentimentos ativos (`#consentimentos`) e exclusão de conta com confirmação. |

## Sistema de design

- **Tokens:** `css/tokens.css` (paleta Veltria em azul profundo `#102A43`, azul elétrico `#1769AA`, turquesa `#20A6A6`, amarelo `#F3BD45`, superfície clara `#F3F6FA` e paleta escura dedicada `#101820` / `#142331` / `#1C2C3A` com contraste WCAG AA).
- **Componentes:** `css/components.css` (botões, badges com ponto e texto, cards, toasts, skeletons, estados vazios e indicador de força de senha).
- **Marca:** `brand/logo-veltria.svg`, `brand/logo-veltria-dark.svg` e `brand/icon-veltria.svg`.

## Origem dos dados e transparência

- **Transações e saldos pessoais:** amostra real anonimizada do conjunto MoneyVis / EuroVis 2023 (`dados/transacoes.json` → `js/dados.js`), com calendário alinhado a `Set/2026`. Nenhum número fictício de mockup foi inserido.
- **Indicadores econômicos e Pix:** consultados em tempo real nas APIs públicas de Dados Abertos do Banco Central do Brasil (`api.bcb.gov.br` e `olinda.bcb.gov.br`).
- **Marcas de terceiros:** Nubank, Inter e Itaú pertencem aos respectivos titulares.

## Acesse o projeto

A aplicação está disponível online:

[**Open Finance Hub – Acessar aplicação**](https://open-finance-hub-unicap.onrender.com/)
