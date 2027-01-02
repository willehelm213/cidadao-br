# Changelog

Todas as mudanças notáveis do **Cidadão BR** estão documentadas neste arquivo.
O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).

## [Unreleased]

## [v29] — 2027-01-02
### Alterado
- **Aba `🚨 Fora do Plenário` aberta por padrão em `🗳️ Decisões & Votações do Congresso`:** ao abrir `Política & Poder`, o cidadão já vê imediatamente os alertas reais do dia (Vetos na LDO, Atos da Mesa, Penduricalhos) sem precisar clicar em nenhuma aba, com `🏛️ Câmara` e `🏛️ Senado` a 1 toque ao lado.
- **`Network-First` para `data/radar-canetadas.json` no `sw.js` (`v29`):** garante que alertas novos do robô diário apareçam já no primeiro carregamento, sem servir o JSON antigo do cache.

## [v28] — 2027-01-02
### Adicionado
- **Cobertura dos 3 Poderes no Robô Diário (`scripts/sync-radar-canetadas.mjs` + aba `🚨 Fora do Plenário`):** adicionada a 3ª frente **🇧🇷 Vetos & Cortes (Executivo)** monitorando diariamente vetos presidenciais na LDO/LOA, contingenciamentos e bloqueios de verbas (como universidades federais, institutos federais, saúde e educação) com balanceamento entre Executivo, Legislativo e Judiciário — integrado como pill dentro do card existente **`🗳️ Decisões & Votações do Congresso`** (zero card novo).

## [v27] — 2027-01-02
### Alterado
- **Service Worker `Network-First` para o HTML principal (`sw.js` v27):** atualizações publicadas no GitHub Pages agora aparecem já no **primeiro carregamento/F5** (sem exibir o layout da versão anterior em cache `Stale-While-Revalidate`), mantendo 100% do suporte offline como fallback.
- **Hierarquia "Acima da Dobra" em `🏛️ Política & Poder → Diagnóstico`:** `Diagnóstico da sua Cidade` e `Raio-X da Câmara Municipal` subiram para o topo da aba, colocando os dados vivos da cidade antes da lista de referência `Metas de qualidade`.
- **Mapa de Arquitetura de Informação (`UX_MAP.md`):** criado mapa vivo de todas as telas e cards do portal para manter a regra Anti-Frankenstein em todas as próximas versões.

## [v26] — 2027-01-02
### Alterado
- **Unificação de Layout em `🏛️ Política & Poder → Representantes`:** o **🚨 Radar de "Canetadas" Fora do Plenário** foi integrado como 3ª aba dentro do card **`🗳️ Decisões & Votações do Congresso`** (`🏛️ Câmara` · `🏛️ Senado` · `🚨 Fora do Plenário`), eliminando o card duplicado mais abaixo e reunindo no mesmo ponto tudo o que o Congresso decidiu no painel e fora dele.

## [v25] — 2027-01-02
### Adicionado
- **🤖 Robô Diário Automático do Radar de "Canetadas" (`scripts/sync-radar-canetadas.mjs` + `.github/workflows/sync-radar.yml` + `data/radar-canetadas.json`):**
  - Substitui o aviso estático por um feed **100% automático atualizado todos os dias às 06h (Brasília)** via GitHub Actions, varrendo Atos da Mesa, reajustes de auxílio-moradia, cota parlamentar, verba de gabinete, penduricalhos acima do teto constitucional, Emendas Pix e resoluções internas (`PRC`/`PRS`) com deduplicação inteligente e priorização de veículos nacionais/oficiais.
  - Filtros rápidos no card (**🔥 Todos** · **🏛️ Congresso & Mesa** · **⚖️ Judiciário & Teto**), selo de data da última varredura automática e botão **📣 Cobrar Senadores** individual em cada alerta já preenchendo o assunto e o texto com o fato específico.

## [v24] — 2027-01-02
### Adicionado
- **🚨 Radar de "Canetadas" Fora do Plenário (Atos da Mesa & Recesso) em `🏛️ Política & Poder → Representantes`:**
  - Expõe decisões administrativas assinadas pela **Mesa Diretora / Presidência** (em Boletim Administrativo e durante o recesso) que alteram auxílios e verbas sem passar por votação nominal em Plenário — destacando o **Ato da Mesa do Senado de Dez/2026 (vigência 01/02/2027)** que elevou o Auxílio-Moradia em ~90% (`R$ 5.500 → R$ 10.400/mês`) e reajustou a Cota Parlamentar em `+7,35%` (teto até `R$ 56.700/mês` + contratação de IA/nuvem).
  - **Consulta ao vivo de Resoluções Internas (`loadAtosForaPlenario`):** busca diretamente nas APIs oficiais da **Câmara (`PRC`)** e do **Senado (`PRS`)** as propostas recentes que alteram regimento, estrutura e benefícios, com links diretos para **Transparência Senado**, **Atos e Legislação da Câmara** e **Diário Oficial da União (DOU)**.
  - **Pressão em 1 Toque nos 3 Senadores do seu Estado (`cobrarSenadoresAtoMesa`):** filtra automaticamente os 3 Senadores da UF selecionada e abre e-mail nativo / Gmail Web / WhatsApp já preenchidos pedindo posicionamento público e revogação/submissão ao Plenário aberto.
- **Pacote Real Parlamentar na Calculadora de Impostos (`calcImp`) + Manual do Jogo Político (`POL_GUIA`) + Guia Global de Metodologia:** agora compara sua renda tanto com o **Subsídio (`R$ 46.366,19/mês`)** quanto com o **Pacote Real com Verbas (até `~R$ 113,5 mil/mês` fora verba de gabinete)** e explica a manobra do **Ato da Mesa no Recesso**.

## [v23] — 2027-01-01
### Adicionado
- **Integração Segura com a API do Portal da Transparência (CGU — `scripts/sync-cgu-dados.mjs` + `.github/workflows/sync-cgu.yml`):** sincronização automatizada via Secret privado `CGU_API_KEY` no GitHub Actions (zero segredos expostos no frontend!) gerando duas novas bases públicas offline em `data/`:
  - **🚫 Consulta Lista Negra da CGU (CNEP & CEIS — `data/cgu-sancoes.json`):** novo buscador instantâneo por CNPJ ou razão social dentro de **🔎 Radar de Inconsistências**, identificando empresas punidas pela **Lei Anticorrupção (12.846/2013)** ou impedidas de licitar (**Lei 14.133/2021**) com botão **🚀 Denunciar ao MP / TCE (1 Toque)** já preenchido.
  - **💸 Emendas Parlamentares da CGU no Raio-X de Deputados e Senadores (`data/cgu-emendas.json`):** exibe total de emendas, valor **Empenhado vs. Pago** e principais áreas de destino ao abrir o perfil de qualquer Deputado Federal ou Senador.

## [v22] — 2027-01-01
### Adicionado
- **Assinatura Rápida Completa Opcional (exigida por TCEs/Ouvidorias):** novos campos locais opcionais de **CPF/RG** e **Endereço/Bairro** com opção *"Incluir identificação completa nos pedidos oficiais"* (evitando devolução de protocolo por falta de qualificação — ex.: RN nº 20/2022 do TCE-MT) + preenchimento automático da assinatura no **E-mail a Parlamentares**.
- **Modelos LAI em Padrão Auditável (todos os 7 temas):** exigência expressa de **dados abertos/estruturados (`CSV/XLSX` ou PDF pesquisável — art. 8º, § 3º, III da LAI)**, **data de corte explícita**, itens objetivos por tema (empenhado/liquidado/pago, filas com tempo médio/máximo, estoque REMUME, contratos/aditivos, folha LRF) e cláusula final exigindo **fundamentação legal e indicação de instância recursal** em caso de negativa (arts. 11, § 4º e 15).
- **URL Direta Oficial do Formulário da Ouvidoria do TCE-MT:** integrada `https://servicos.tce.mt.gov.br/ouvidoria/incluir/outros` em `data/orgaos-uf.json` e na Central de Envio Direto.

### Alterado
- **Separação Limpa entre Executor e Controle Externo na Central de Envio Direto:** em pedidos **LAI / Ouvidoria municipal**, o botão principal envia exclusivamente à **Ouvidoria da Prefeitura** (evitando abrir protocolo paralelo desnecessário no TCE/MP no dia 0), deixando **MP e TCE** em botões dedicados de escalonamento logo abaixo; no modo **Denúncia MP / TC**, o envio principal continua direto para MP + TCE.

### Corrigido
- **Workflow `sync-siconfi.yml` (GitHub Actions):** corrigida a ordem de `git commit` antes de `git pull --rebase origin main`, que impedia o salvamento dos +1.500 municípios sincronizados por rodada.

## [v21] — 2026-12-29
### Adicionado
- **🚀 Central de Envio Direto em 1 Toque (`src/js/09-despacho-direto.js` + `data/orgaos-uf.json`):** elimina o trabalho manual de descobrir *para quem* e *onde* mandar cada reclamação em todos os **5 geradores do aplicativo** (*Política → LAI/Ouvidoria/MP*, *Inconsistências → Auditoria de Campo*, *Direitos do Dia a Dia*, *Educação & Universidades* e *Convivência & Posturas*), além de um **Modal de Envio Imediato em 1 Toque** direto nos cartões do *Radar de Inconsistências* e do *Verificador de Contratos*:
  - **Resolução Automática de Destinatário (`resolveComplaintTargets`):** aponta exatamente qual órgão responde/investiga em cada caso (Prefeitura, Governo Estadual, Fala.BR/CGU, todos os **27 Ministérios Públicos Estaduais**, **TCEs**, **MPF/TCU**, **Anatel 1331**, **Banco Central Meu BC 145**, **Consumidor.gov.br**, **ANEEL 167**, **Ouvidoria SUS 136 / ANS**, **MPT Denuncie**, **ANPD / Não Me Perturbe** e detecção automática de **Institutos Federais / Universidades Federais** com nome exato do órgão no Fala.BR + e-mail institucional).
  - **Envio em 1 Toque por E-mail Já Preenchido (App Nativo RFC 6068 + Gmail Web) e WhatsApp Oficial da Ouvidoria:** preenche automaticamente `Para:` (ex.: `ouvidoria@mpmt.mp.br`, `ouvidoria@tce.mt.gov.br`, `ouvidoria@rondonopolis.mt.gov.br`, `ouvidoria@ifmt.edu.br`), `Assunto:` e `Corpo:` completo, sem login intermediário.
  - **Lançador Guiado de Portais (`🚀 Copiar + Abrir Formulário Oficial`) + Roteiro em 3 Passos:** copia o texto, abre a URL direta do formulário (sem cair em buscas genéricas do Google) e mostra exatamente em qual opção clicar lá dentro.
  - **Ativação Automática do Prazo Legal + Campo Inline de Protocolo:** qualquer botão de envio já salva o pedido em **Meus Protocolos** com o cronômetro de `20+10 dias` (LAI) ou `30 dias` (Ouvidoria) rodando na hora e abre um campo rápido na mesma tela para colar o número do protocolo recebido.
  - **Memória Local de Ouvidoria da Cidade (`⚙️ Salvar Ouvidoria da Cidade` / `cid_canais_custom`):** permite salvar uma única vez o e-mail/link/WhatsApp da Ouvidoria de qualquer um dos 5.570 municípios brasileiros (incluído no Backup Completo `.json`) para despachar cobranças locais em 1 toque.

## [v20] — 2026-12-29
### Adicionado
- **Módulo 10 — 📈 Economia: Cidade, Estado e País (`mod-economia` / `src/js/08-economia-e-metodologia.js`):**
  - **🏙️ Economia da Cidade (IBGE SIDRA Tabela 5938 + CEMPRE):** PIB municipal total e per capita, participação exata no PIB do Estado (`% UF`) e do Brasil (`% BR`), impostos líquidos sobre produtos, empregos formais, salário médio (convertido em SM 2026 `R$ 1.621,00`), barras visuais do **DNA Econômico Setorial** (*Serviços Privados*, *Indústria*, *Agropecuária* e *Administração Pública*) comparadas com Estado e País, e classificação automática da vocação econômica local (incluindo alerta de dependência da máquina pública quando `Adm. Pública ≥ 35%`).
  - **🏛️ Economia do Estado (`UF` — IBGE SIDRA 5938 + PNAD Contínua `4099`/`5436` + SICONFI):** PIB estadual, participação nacional, **Taxa Trimestral de Desocupação da UF** vs. Brasil, **Rendimento Médio Real Habitual do Trabalhador na UF** vs. Brasil e Folha LRF do Governo Estadual (teto 49%).
  - **🇧🇷 Economia do País (8 Séries SGS do Banco Central):** Meta Selic (`432`), IPCA 12m (`13522`), Juro Real ex-post pela Equação de Fisher, Dólar PTAX (`1`), Desocupação (`24369`), Dívida Bruta/PIB (`13762`), IBC-Br (`24364`), Endividamento das Famílias (`29037`) e Inadimplência Pessoa Física (`21082`).
  - **🧠 Guia Prático de Circulação do Dinheiro e Impostos:** explica por que os empregos e salários mudam de cidade para cidade e o caminho completo dos impostos municipais (`IPTU`, `ISS`, `ITBI`), estaduais com partilha (`ICMS` 25% pelo Valor Adicionado e `IPVA` 50%) e federais (`IR`/`IPI` → `FPM`, `FPE`, `SUS`, `FUNDEB`).
- **Transparência Total de Cálculos, Fórmulas e Leis em Todo o App:**
  - **Botão Global `📖` no cabeçalho (`openMethodologyModal`):** enciclopédia rápida cobrindo todas as fórmulas matemáticas, fontes oficiais e artigos de lei dos módulos do portal.
  - **Memória de Cálculo Viva (`📐 Como este cálculo é feito + Base Legal`)** em todas as **6 Calculadoras Cidadãs**, no **Diagnóstico da Cidade**, no **Comparador de Votos**, no **Radar de Inconsistências** e em **Meus Protocolos**.

## [v19] — 2026-12-29
### Adicionado
- **Módulo 9 — 🔎 Radar de Inconsistências Públicas (`mod-auditoria` / `src/js/07-auditor-inconsistencias.js`):**
  - **Cruzamento Automático da Cidade (7 APIs oficiais):** cruza IBGE, SIOPS, SIOPE, SICONFI e TransfereGov para apontar contradições reais entre orçamento e entrega na ponta (*Caixa com Superávit × falta de esgoto/água*, *Saúde ≥15% no papel × menos de 4% em remédios ou alta terceirização PJ*, *Educação ≥25% × IDEB abaixo da meta*, *Receita alta por habitante × indicadores vitais baixos* e *pressão de Folha LRF*), com geração em 1 clique do pedido LAI ou representação ao MP/TCE.
  - **7ª API Oficial `.gov.br` ao Vivo — Auditoria de Emendas Pix (`api.transferegov.gestao.gov.br`):** consulta pelo CNPJ oficial da Prefeitura (`data/siconfi-entes.json`) todos os planos de ação, executores, planos de trabalho e relatórios de gestão, sinalizando **prazos de execução vencidos sem prestação de contas (ADPF 854/STF)**, **emendas impedidas/travadas**, **recursos fora de conta bancária específica**, **investimento abaixo dos 70% constitucionais (Art. 166-A, § 5º CF)** e **possível inversão contábil** (ex.: eventos/festas lançados como despesa de investimento de capital).
  - **Auditoria de Campo Interativa em 6 Setores:** checklist prático de irregularidades presenciais em *Infraestrutura & Obras*, *Educação & Campus*, *Saúde & UBS*, *Transporte & Iluminação (COSIP)*, *Licitações/Contratos & Comissionados* e *Água, Esgoto & Lixo*, montando automaticamente a fundamentação legal, perguntas obrigatórias da LAI, links diretos (CNES, QEdu, PNCP, CGU, TCE, MP), PDF e envio ao Mural.
  - **Verificador Matemático de Contratos, Aditivos e Dispensas (100% offline):** confere valores de placas de obras e compras sem licitação contra os tetos legais vigentes da **Lei nº 14.133/2021** atualizados pelo **Decreto nº 12.807/2025 (vigência 2026)** (`25%` obras/compras, `50%` reformas, `R$ 130.984,20` dispensa de obras/engenharia, `R$ 65.492,11` dispensa de compras/serviços e detecção de **fracionamento ilegal de despesa** — art. 75, § 1º).

## [v18] — 2026-12-29
### Adicionado
- **Arquitetura Modular `src/` com Empacotador Single-File (`scripts/build.mjs`):** separação limpa do código-fonte em `src/shell.html`, `src/styles.css`, `src/body.html` e 6 módulos ordenados em `src/js/01..06`, compilando de forma 100% determinística (zero dependências) para o `index.html` único e verificada automaticamente no CI (`node scripts/build.mjs --check`).
- **Envio de E-mail Mobile-First (Android & iOS — RFC 6068):** botão `Copiar assunto`, abertura em 1 toque no **Gmail Web** (`mail.google.com`) e compartilhamento nativo no celular (`navigator.share`).
- **Cobertura 27/27 UFs na Base LRF (`UF:DF` + Brasília `5300108`):** corrigida a extração do Distrito Federal (`co_esfera=E`, `id_ente=53`) no SICONFI, aplicando os limites constitucionais corretos do DF (Alerta 44,1%, Prudencial 46,55% e Teto 49,0%) no Diagnóstico.

### Corrigido
- **Bug de Destinatários em Lote (CCO) e Individual em Navegadores Mobile (Issue #1):** removida a codificação `%2C` / `%40` que fundia múltiplos e-mails em um único destinatário inválido no Gmail Android / Apple Mail iOS, e corrigido o modo individual (`Só <parlamentar>`) para preencher o campo `Para:` diretamente em vez de `bcc` com destinatário principal vazio.
- **Varredura Incremental do SICONFI (`scripts/sync-siconfi-rgf.mjs`):** gravação de marcador `null` para municípios já verificados sem RGF homologado (reconsultáveis com `--retry-null`) e agendamento acelerado 2x por semana (`1.500` novos entes por rodada) em `.github/workflows/sync-siconfi.yml`.

## [v17] — 2026-12-29
### Adicionado
- **Votações Nominais e Comparador do Senado Federal (ao vivo):** seletor de Casa (`🏛️ Câmara` / `🏛️ Senado`) tanto nas **Últimas Votações do Plenário** quanto no **Comparador de Votos & Alinhamento**, permitindo comparar quaisquer dois dos 81 Senadores ou medir alinhamento com a bancada estadual, com links diretos para as matérias votadas (`senado.leg.br`).
- **Nova aba `Votos` no Raio-X do Senador:** exibe a presença e os votos nominais recentes (`🟢 Sim`, `🔴 Não`, `🟡 Obstrução`, `⚪ Licença/Ausência`) ao abrir qualquer Senador(a), ao lado da aba de Comissões.
- **Deep-Links Compartilháveis por Cidade e Módulo (`?uf=MT&mun=...`):** suporte a parâmetros de URL na inicialização + botão **`🔗 Link`** no Diagnóstico e links diretos nos resumos do WhatsApp para abrir o app já posicionado na cidade e aba exatas.
- **Folha LRF dos 27 Governos Estaduais + Expansão Nacional SICONFI (`data/siconfi-rgf.json`):** corrigido mapeamento de UF dos entes estaduais no `scripts/sync-siconfi-rgf.mjs`, integrando o percentual da RCL com pessoal dos Estados (teto LRF 49%) em Representantes e no Diagnóstico (+1.100 entes sincronizados).

## [v16] — 2026-12-28
### Adicionado
- **Comparador de Votos & Alinhamento Parlamentar (Câmara ao vivo):** compare dois Deputados Federais lado a lado nas últimas votações nominais do Plenário ou meça o percentual de alinhamento de um parlamentar com a **Maioria da Bancada do Estado**, com resumo compartilhável no WhatsApp.
- **Nova aba `Votos` no Raio-X do Deputado Federal:** exibe a presença e o voto nominal (`🟢 Sim`, `🔴 Não`, `🟡 Obstrução`, `⚪ Ausente`) do deputado nas pautas recentes do Plenário, com clique direto para abrir a proposição votada.
- **Folha de Pessoal e LRF no Diagnóstico (`data/siconfi-rgf.json`):** integração oficial com o Relatório de Gestão Fiscal (SICONFI / Tesouro Nacional) mostrando o percentual da Receita Corrente Líquida gasto com pessoal (limites de Alerta 48,6%, Prudencial 51,3% e Teto Máximo 54,0%), novo modelo de pedido LAI sobre **Folha e Cargos Comissionados**, inclusão no Comparador de Cidades e no Card PNG.
- **Alerta Automático LC 237/2026 (Municípios até 65 mil hab.):** detecção automática pelo porte populacional do IBGE explicando o impacto da dispensa de certidões em transferências voluntárias/emendas e apontando os canais diretos da CGU e LAI.
- **Calculadora de Salário Líquido CLT 2026 (100% offline):** cálculo oficial com faixas progressivas do INSS 2026 (teto R$ 8.475,55), IRRF 2026 (isenção até R$ 5.000, redutor gradual até R$ 7.350 e comparação automática com desconto simplificado de R$ 607,20), teto de 6% do Vale-Transporte, FGTS (8%) e pacote total com Vale-Alimentação/Refeição.
- **Pipeline Reprodutível de Dados (`scripts/` + GitHub Actions):** adicionados `scripts/sync-siconfi-entes.mjs`, `scripts/sync-siconfi-rgf.mjs`, `scripts/sync-tse-eleitos.mjs` e workflow `.github/workflows/sync-siconfi.yml` para atualização incremental automática da base fiscal.

## [v15] — 2026-12-28
### Adicionado
- **PWA Offline Real (`sw.js` + `manifest.webmanifest`):** cache inteligente (*Stale-While-Revalidate* para `index.html`/`data/` e *Network-First* com fallback offline para APIs `.gov.br`), preservando compatibilidade total com `file://`.
- **Suíte de Testes Automatizados (`tests/app.test.mjs`):** testes unitários e de segurança com `node:test` nativo (XSS, URLs, normalização IBGE/CNPJ, lotes de e-mail, Rescisão CLT, juros Price e invariantes de DOM/ARIA) executados a cada push no CI.
- **Impressão e Exportação PDF (`@media print`):** folha de estilo dedicada para impressão limpa e botões `🖨️ PDF` em Pedidos Oficiais (LAI/Ouvidoria), Abaixo-Assinado/Convivência e Diagnóstico da Cidade.
- **Auditoria Mensal de Links (`scripts/check-links.mjs` + `.github/workflows/check-links.yml`):** verificação automatizada das URLs em `data/orgaos-uf.json` e `data/ies-uf.json`.
- **Governança completa:** `.editorconfig`, `.gitattributes` (LF), `.env.example`, templates de Issue/PR e `AGENTS.md`.

### Alterado
- **Hardening XSS (`regAction` / `data-act`):** eliminados todos os `onclick` inline com `JSON.stringify` no `index.html`, migrando para delegação segura em memória.
- **Acessibilidade (WCAG AA):** modal universal agora possui `role="dialog"`, `aria-modal="true"`, foco inicial no botão de fechar, restauração de foco ao elemento anterior e estilos `:focus-visible`.
- **`README.md` enxuto:** removido o histórico duplicado em favor de `CHANGELOG.md` e adicionada badge ao vivo do GitHub Actions.

### Corrigido
- **GitHub Actions (`ci.yml`):** removida cerca Markdown inválida (` ```yaml `) que impedia a execução do pipeline, normalizadas quebras de linha `LF` para aprovação no EditorConfig e completado o `CONTRIBUTING.md` truncado.

## [v14]
### Adicionado
- Navegação mobile nativa com `history.pushState` / `popstate` (botão Voltar fecha modais e retorna ao Menu), manifesto PWA, ícone `BR`, guia inicial (Passo 1) e notificações *toast*.
- Módulo dedicado **Meus Protocolos e Prazos** com barra visual de contagem regressiva (20d LAI / 30d Ouvidoria), filtros (`Todos`, `Em aberto`, `Vencidos`, `Respondidos`) e Backup Completo unificado.
- **Minha Assinatura Rápida** opcional (salva apenas no aparelho) preenchida automaticamente nos modelos.
- Filtro e ordenação em Vereadores e Deputados Estaduais (Mais votados, Maior patrimônio TSE, A–Z).
- Exportação de **Infográfico PNG (1080×1350)** e resumo WhatsApp do Diagnóstico da Cidade.
- Monitoramento das 6 APIs ao vivo no badge de status (Câmara, Senado, IBGE, Banco Central, SIOPS e SIOPE).

### Alterado
- Substituídos links genéricos restantes em Representantes e Contato por *deep links* diretos.

## [v13]
### Adicionado
- Consulta Rápida filtrada na cidade selecionada (CGU, IBGE Cidades, Contratos, Câmara, TCE e MP).
- Ementa oficial e links diretos do projeto votado nas Votações do Plenário da Câmara.
- Tradução prática do Diagnóstico e do Termômetro Econômico (BCB) para impacto no dia a dia + botões 1-clique "Cobrar via LAI".
- Metas de Qualidade ampliadas para 12 garantias legais.
- Layout simétrico no Menu Inicial e barra inferior com 5 atalhos diretos.

## [v12]
### Adicionado
- Base `data/eleitos/<UF>.json` expandida com votos exatos (2024), número na urna, badge de Reeleição e links diretos para redes sociais oficiais.
- Links diretos para perfis exatos no TSE (`divulgacandcontas`), Câmara (`/verba-gabinete`, `/biografia`) e Senado (`/materias`, `/votacoes`, `/transparencia`).

## [v11]
### Adicionado
- Guia interativo **Entenda o Jogo Político** em 4 abas (Municipal, Estadual, União, Tradutor & Debates) integrado à Busca Global.

## [v10]
### Adicionado
- Novas categorias em Direitos (**Polícia & Justiça** e **LGPD & Golpes**), Escada de Efetividade e 4 novos modelos (Nome sujo, ANEEL, ANAC/ANTT, LGPD).
- Novos guias e modelos em Convivência (Condomínio, Audiência Pública, Abaixo-Assinado, Vazamento/Obra, Pet).
- Guia de Estágio (Lei 11.788), PNAES, Meia-Entrada/ID Jovem e Checklist de Fiscalização em Educação.
- Primeiros Socorros Rápidos, Farmácia Popular e Guia Anti-Golpes 2026 em Cuidados.
- Mural com formatos Quadrado (1080×1080) e Stories (1080×1920), 3 temas e conversão direta em cobrança.
- Calculadoras offline de Conta de Luz (kWh) e Parcelado vs. À Vista (taxa mensal Price).

## [v9]
### Adicionado
- Últimas Votações Nominais da Câmara ao vivo com filtro por UF.
- Comissões ao vivo para Deputados Federais e Senadores.
- Raio-X da Câmara Municipal (cadeiras por partido e Top 5 patrimônios).
- Módulo **Calculadoras Cidadãs** (Rescisão CLT, Imposto & Comparador, SVA).
- Lista de Universidades Públicas e IFs por estado (`data/ies-uf.json`).

## [v8]
### Adicionado
- Gastos de Deputados Federais agrupados por mês (2024–2026) com gráfico clicável.
- Patrimônio declarado, ocupação e escolaridade no Raio-X de +70 mil eleitos do TSE.
- Semáforo visual no Diagnóstico + detalhamento de SIOPS (Saúde) e SIOPE (FUNDEB 70%).
- Busca global por nome de político e card Consulta Rápida da Cidade.

## [v7.4]
### Adicionado
- Eleitos de 2026 (Governadores, Vices e Dep. Estaduais) em `data/eleitos/<UF>.json`.
- 5.598 CNPJs oficiais (`data/siconfi-entes.json`) e 30 partidos (`data/partidos-tse.json`).
- 8 novos indicadores do IBGE no Diagnóstico (Água Censo 2022, IDEB, Salário Médio, Mortalidade Infantil).

### Corrigido
- Auditoria de 170 URLs e correção de links quebrados (MPT, TCE-MT, TCE-RS, Governo AC, Defensorias).

## [v7.3]
### Corrigido
- Fallback automático para GitHub Pages ao abrir via `.zip` (`file://`), evitando bloqueio CORS.

## [v7.2]
### Adicionado
- Base estática do TSE (`data/eleitos/<UF>.json`), diretório de órgãos (`data/orgaos-uf.json`) e APIs ao vivo SIOPS e SIOPE.

## [v7]
### Adicionado
- Portal modular com Menu Inicial, Busca Rápida e módulos de Direitos, Convivência, Educação, Cuidados e Mural (com Card PNG).

## [v1] – [v6]
- Evolução inicial do app de fiscalização política (representantes federais, diagnóstico IBGE/BCB, e-mail em lote em CCO, cobranças LAI/Ouvidoria e metas de qualidade).
