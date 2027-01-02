# 🇧🇷 Cidadão BR — Portal de Cidadania Ativa

[![CI — Qualidade, Dados e Segurança](https://github.com/willehelm213/cidadao-br/actions/workflows/ci.yml/badge.svg)](https://github.com/willehelm213/cidadao-br/actions/workflows/ci.yml)
[![Licença: MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-0284c7.svg)](./LICENSE)

Portal de cidadania **100% client-side** (sem servidor pago, sem rastreadores e sem chaves de API), projetado para facilitar o exercício prático da cidadania no Brasil — da fiscalização política aos direitos do dia a dia.

👉 **Acesse online (PWA instalável com suporte offline):** https://willehelm213.github.io/cidadao-br/

> **Objetivo:** reunir em um só lugar dados oficiais traduzidos em impacto real, leis diretas ao ponto, *deep links* filtrados na sua cidade e **despacho de reclamações/denúncias em 1 toque** (e-mail já preenchido para Ouvidorias/MP/TCE, WhatsApp oficial e roteiro exato nos reguladores) para qualquer cidadão exercer seus direitos sem precisar caçar links.

---

## Como usar

- **Online / Celular (recomendado):** abra https://willehelm213.github.io/cidadao-br/ e adicione à tela inicial (o Service Worker mantém o portal, calculadoras, emergências e a base TSE da sua UF disponíveis **mesmo offline**).
- **Local (`.zip` / `file://`):** baixe o repositório e abra [`index.html`](./index.html) direto no navegador (possui fallback automático para os JSONs de `data/`).

---

## Os 11 Módulos do Portal (com Memória de Cálculo & Leis em Tudo)

1. **🏠 Menu Inicial (Hub) + Busca Rápida + 📖 Guia Global:** manifesto prático de cidadania, busca instantânea por **problema, irregularidade, economia ou nome de político**, botão **`📖` (Guia Completo de Cálculos, Fontes e Leis)** no topo, card **⚡ Consulta Rápida da Cidade** e **✍️ Minha Assinatura Rápida**.
2. **🔎 Radar de Inconsistências Públicas:** cruzamento automático de **7 bases oficiais** (IBGE × SIOPS × SIOPE × SICONFI × **TransfereGov Emendas Pix ao vivo**) para achar contradições entre verba e entrega real, **Auditoria de Campo** interativa em 6 setores e **Verificador de Contratos, Aditivos e Dispensas** (Lei 14.133/2021 + Decreto 12.807/2025).
3. **📈 Economia: Cidade, Estado e País (Novo):** acompanhamento ao vivo das 3 esferas — **Cidade** (PIB total/per capita, participação na UF/Brasil, empregos formais, salário médio e DNA setorial Agro/Indústria/Serviços/Adm. Pública via IBGE SIDRA 5938), **Estado** (PIB estadual, taxa de desemprego e renda média real da PNAD Contínua + Folha LRF estadual), **País** (8 séries SGS do Banco Central: Selic, IPCA 12m, Juro Real ex-post de Fisher, Dólar PTAX, Desocupação, Dívida/PIB, IBC-Br, Endividamento e Inadimplência) e **Guia de Circulação do Dinheiro e Impostos** (IPTU, ISS, ICMS, IPVA, FPM, FUNDEB e SUS).
4. **🏛️ Política & Poder:** Prefeito, Vice, Vereadores (ordenáveis por votos ou patrimônio TSE), Governador e Dep. Estaduais (com Folha LRF estadual), Deputados Federais e Senadores (gastos, projetos, comissões, emendas CGU, votos recentes, **Comparador de Votos & Alinhamento na Câmara e no Senado** e **🚨 Radar de "Canetadas" Fora do Plenário** com cobrança em 1 toque aos 3 Senadores da UF), Diagnóstico completo da cidade (com **Folha LRF 54%/49%**, alerta LC 237/2026, **Deep-Link compartilhável** e **Infográfico PNG**), e-mail em lote (CCO), pedidos LAI/Ouvidoria/MP e **Manual do Jogo Político** em 4 abas.
5. **⚖️ Direitos do Dia a Dia:** guias práticos em 6 áreas (Consumidor/SVA, Trabalho CLT, SUS/Planos, Moradia, Polícia/Juizado sem advogado e LGPD/Nome sujo) + gerador de notificações fundamentadas em lei.
6. **🤝 Convivência & Comunidade:** Escada da Resolução, lei do barulho (art. 42 LCP), condomínio/síndico, audiências públicas e gerador de avisos, mediação e **Abaixo-Assinado imprimível em PDF**.
7. **🎓 Educação & Universidades:** Universidades Públicas e IFs do seu estado (`data/ies-uf.json`), checklist de fiscalização escolar/acadêmica, direitos de estágio (Lei 11.788), PNAES e gerador de cobranças.
8. **🏥 Cuidados & Emergência:** discagem em 1 toque (`190`, `192`, `193`, `199`, `188`, `180`, `100`, `136`, `1331`, `151`), Primeiros Socorros Rápidos (Heimlich, AVC/SAMU), Farmácia Popular, Guia Anti-Golpes e checklist preventivo.
9. **📢 Mural de Críticas Públicas:** estruturador de cobranças regionais baseadas em fatos com exportação de **Card PNG** (Quadrado `1080×1080` ou Stories `1080×1920` em 3 temas) e conversão direta em protocolo.
10. **🧮 Calculadoras Cidadãs (6 calculadoras 100% offline com Memória de Cálculo):** Salário Líquido CLT 2026 (INSS progressivo + isenção/redutor IRRF + Vale), Rescisão CLT, Imposto no Bolso vs. Subsídio Parlamentar, Prejuízo com SVA (devolução em dobro CDC), Conta de Luz (kWh) e Juros Reais em Parcelamento (Tabela Price).
11. **📋 Meus Protocolos e Prazos:** central unificada com barra visual de contagem regressiva (20d LAI / 30d Ouvidoria), exportação para agenda (`.ics`), gerador de Recurso (art. 15 LAI), impressão PDF e Backup Completo `.json`.

---

## Estrutura do Repositório

| Caminho | Descrição |
| --- | --- |
| [`index.html`](./index.html) | Artefato final Single-File gerado por `scripts/build.mjs` (pronto para GitHub Pages, PWA e `.zip`/`file://`) |
| `src/` (`shell.html`, `styles.css`, `body.html`, `js/01..09`) | Código-fonte modularizado por responsabilidade (incluindo Central de Envio Direto em 1 Toque) |
| [`sw.js`](./sw.js) / [`manifest.webmanifest`](./manifest.webmanifest) | Service Worker offline (cache inteligente) e manifesto PWA |
| `data/eleitos/<UF>.json` | **5.568 municípios** (Prefeitos, Vices e **58.174 Vereadores** de 2024 com votos, patrimônio e redes sociais) + eleitos estaduais 2022/2026 |
| `data/siconfi-entes.json` | **5.598 CNPJs oficiais** de Prefeituras e Estados (Tesouro Nacional / SICONFI) |
| `data/siconfi-rgf.json` | Indicadores oficiais de **Folha de Pessoal (% da RCL — LRF)** das **27 UFs** e municípios (SICONFI) |
| `data/cgu-sancoes.json` | **Lista Negra oficial da CGU (CNEP Lei Anticorrupção + CEIS)** para checagem instantânea de CNPJs de empreiteiras/fornecedores |
| `data/cgu-emendas.json` | Resumo oficial de **Emendas Parlamentares da CGU** (empenhado, pago e áreas por parlamentar) |
| `data/radar-canetadas.json` | Feed diário automatizado de **Atos da Mesa, auxílios, cotão, penduricalhos e resoluções `PRC`/`PRS`** (`.github/workflows/sync-radar.yml`) |
| `data/partidos-tse.json` | **30 partidos registrados** no TSE (sigla, número e nome oficial) |
| `data/ies-uf.json` | **Universidades Públicas e Institutos Federais (IFs)** das 27 UFs |
| `data/orgaos-uf.json` | Diretório auditado de Governo, Assembleia, TCE, MP, Defensoria e e-mails/links diretos de Ouvidorias das 27 UFs |
| [`tests/app.test.mjs`](./tests/app.test.mjs) | Suíte de testes automatizados (`node:test`, zero dependências) |
| `scripts/*.mjs` | Empacotador `build.mjs`, pipeline de dados (`sync-siconfi-rgf`, `sync-siconfi-entes`, `sync-tse-eleitos`, `sync-cgu-dados`, `sync-radar-canetadas`) e auditor de links (`check-links`) |

---

## Fontes Oficiais

- **APIs ao vivo (7):** Câmara dos Deputados, Senado Federal, IBGE (Localidades, Censo 2022 e Pesquisas), Banco Central (SGS), **SIOPS (Min. da Saúde — piso 15%)**, **SIOPE (FNDE — piso 25% e FUNDEB 70%)** e **TransfereGov (Transferências Especiais / Emendas Pix, Planos de Trabalho e Relatórios de Gestão)**.
- **Bases estáticas (`data/`):** Dados Abertos do TSE (`consulta_cand`, `bem_candidato`, `rede_social_candidato`, `votacao_candidato_munzona` 2024/2026) e Tesouro Nacional (SICONFI).

---

## Documentação do Projeto

- 📜 **Histórico de versões:** [`CHANGELOG.md`](./CHANGELOG.md)
- 🗺️ **Planejamento e próximos passos:** [`ROADMAP.md`](./ROADMAP.md)
- 🤝 **Como rodar, testar e contribuir:** [`CONTRIBUTING.md`](./CONTRIBUTING.md)
- 🤖 **Diretrizes técnicas e de segurança:** [`AGENTS.md`](./AGENTS.md)
- 🧩 **Mapa de arquitetura de telas e UX:** [`UX_MAP.md`](./UX_MAP.md)
