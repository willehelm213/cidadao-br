# 🇧🇷 Cidadão BR — Portal de Cidadania Ativa

Portal de cidadania 100% client-side (sem servidor pago e sem chave de API) para facilitar o exercício prático da cidadania no Brasil — da política ao dia a dia.

👉 **Acesse online (sem precisar baixar nada):** https://willehelm213.github.io/cidadao-br/

> **Objetivo:** reunir em um só lugar dados oficiais, leis diretas ao ponto, canais que realmente respondem e geradores de cobrança/crítica pública para qualquer cidadão exercer seus direitos sem depender de favor.

---

## Como usar

- **Online (recomendado):** abra https://willehelm213.github.io/cidadao-br/ no navegador ou salve na tela inicial do celular.
- **Local (.zip):** baixe o repositório e abra o [`index.html`](./index.html) no navegador (com fallback automático para carregar os JSONs da pasta `data/` via GitHub Pages mesmo aberto em `file://`).

---

## Estrutura do repositório

| Caminho | Descrição |
| --- | --- |
| `index.html` | App completo do Portal de Cidadania (Menu Inicial + 6 módulos) |
| `data/eleitos/<UF>.json` | Base oficial do TSE com **5.568 municípios** (Prefeitos, Vices e **58.174 Vereadores** de 2024) + **27 Governadores, Vices e Deputados Estaduais/Distritais** (2022 e **2026 — mandato 2027–2030**) |
| `data/siconfi-entes.json` | **5.598 CNPJs oficiais** das Prefeituras e Governos Estaduais (Tesouro Nacional / SICONFI) |
| `data/partidos-tse.json` | **30 partidos políticos registrados** no TSE (sigla, número oficial e nome completo) |
| `data/ies-uf.json` | **Universidades Públicas (Federais/Estaduais) e Institutos Federais (IFs)** das 27 UFs com site oficial e atalho de cobrança |
| `data/orgaos-uf.json` | Links oficiais auditados de Governo, Assembleia Legislativa, TCE, MP Estadual e Defensoria Pública das 27 UFs |

---

## Módulos do Portal

- **🏠 Menu Inicial (Hub) + Busca Rápida:** guia *"Por que exercer a cidadania na prática?"*, busca instantânea por problema (*internet/SVA, barulho, escola, SUS, banco, prefeito...*) e atalho direto para **Meus Protocolos e Prazos**.
- **🏛️ Política & Poder:** Prefeito, Vice, Vereadores, Governador e Dep. Estaduais (TSE local), Deputados Federais e Senadores ao vivo (Câmara e Senado), Diagnóstico da cidade (IBGE + Banco Central + **SIOPS Saúde 15%** + **SIOPE Educação 25%**), e-mail em lote e pedidos oficiais (LAI, Ouvidoria, MP/TC) com controle de prazos e lembretes `.ics`.
- **⚖️ Direitos do Dia a Dia:** guias práticos e gerador de reclamações fundamentadas em lei para **Consumidor & Internet (SVA/Anatel/Procon)**, **Trabalho (CLT/MPT)**, **Saúde (SUS/ANS)** e **Moradia/Serviços (Banco Central/ANEEL)**.
- **🤝 Convivência & Comunidade:** Escada da Resolução de conflitos, regras reais sobre barulho (art. 42 LCP), lixo/terreno baldio, trânsito/pedestre e gerador de avisos/mediação educada para WhatsApp, síndico ou prefeitura.
- **🎓 Educação & Universidades:** fiscalização de escolas públicas (PDDE/PNAE/Conselho Escolar), Institutos Federais e Universidades (Fala.BR/MEC/e-MEC/QEdu) e direitos em instituições privadas (Lei 9.870/99), com gerador de cobrança educacional.
- **🏥 Cuidados & Emergência:** discagem em 1 toque (190, 192, 193, 199, 188, 180, 100, 136, 1331, 151), checklist preventivo salvo no aparelho (Registrato, 2FA, Gov.br, revisão de faturas) e guia de ação rápida contra golpes do Pix (MED).
- **📢 Mural de Críticas Públicas:** estruturador de críticas regionais baseadas em fatos, com texto pronto, compartilhamento no WhatsApp e **gerador de Card PNG (1080×1080)** direto no navegador.

---

## Fontes de dados

- **Ao vivo no navegador (APIs abertas):** Câmara dos Deputados, Senado Federal, IBGE, Banco Central (SGS), **SIOPS (Min. da Saúde — piso 15%)** e **SIOPE (FNDE — piso 25%)**.
- **Base estática no GitHub (`data/`):** Dados Abertos do TSE (`consulta_cand_2024` e `consulta_cand_2022`) e diretório oficial dos 27 estados.

---

## Changelog

### v14 — UX Mobile Nativo, Central de Protocolos, Filtro/Ordenação de Vereadores & Infográfico PNG da Cidade
- **📱 Navegação Mobile Nativa + PWA:** botão/gesto **Voltar** do celular agora fecha modais abertos e retorna ao Menu Inicial sem sair do site (`history.pushState` + URLs com `#modulo`), manifesto PWA + ícone `BR` para instalar na tela inicial, aviso inicial guiado (Passo 1) e notificações *toast*.
- **📋 Módulo Dedicado `Meus Protocolos e Prazos`:** central própria (separada da aba Política) com **barra visual de contagem regressiva** dos prazos legais (20d LAI / 30d Ouvidoria), filtros (`Todos`, `Em aberto`, `Vencidos`, `Respondidos`) e **Backup Completo unificado** (Protocolos + Mural + Checklists + Assinatura).
- **✍️ Minha Assinatura Rápida (opcional):** salva nome e contato apenas no aparelho e assina automaticamente todos os modelos de LAI, Ouvidoria, Direitos e Educação.
- **🗳️ Filtro e Ordenação em Vereadores & Dep. Estaduais:** busca instantânea por nome/partido/profissão e ordenação em 1 toque por **Mais votados**, **Maior patrimônio (TSE)** ou **A–Z**.
- **🖼️ Infográfico PNG (1080×1350) + Resumo WhatsApp do Diagnóstico da Cidade:** gere um card visual oficial com Prefeito, População, Receita/hab, Caixa, Saúde, Educação, FUNDEB, IDEB, Água e Esgoto para compartilhar em grupos locais.
- **🔗 100% Deep Links + Status de 6 APIs:** removidos todos os links genéricos restantes em Representantes e Contato; painel de status agora monitora as **6 APIs ao vivo** (Câmara, Senado, IBGE, Banco Central, SIOPS e SIOPE).

### v13 — Tradução Real (Impacto no Bolso), Deep Links da Cidade, Votações com Projeto & Layout Simétrico
- **⚡ Consulta Rápida filtrada na SUA cidade:** substituídos links genéricos de home estadual por links diretos/filtrados da cidade selecionada (Verbas Federais CGU da cidade, IBGE Cidades da cidade, Contratos/Licitações, Câmara Municipal, sua cidade dentro do TCE e página de denúncia do MP).
- **🗳️ Votações da Câmara com o projeto votado:** clicar em qualquer votação agora exibe a **ementa oficial** e links diretos para **ler o projeto na Câmara** e **entender do que se trata**.
- **📊 Diagnóstico traduzido para português prático:** legenda explicando cada chip/porcentagem do semáforo + explicação real do impacto de Saúde (SIOPS), Educação (SIOPE), Superávit/Déficit e Saneamento + botões 1-clique **"Cobrar via LAI"** já pré-preenchidos.
- **💳 Termômetro Econômico (BCB) traduzido para o bolso:** cada indicador (Selic, IPCA, Dólar, Desocupação, Dívida) agora explica o impacto concreto no dia a dia (financiamento, renda fixa, reajuste salarial, combustível/eletrônicos).
- **📘 Metas de Qualidade ampliadas (12 garantias legais):** incluindo FUNDEB 70%, teto de folha da LRF (54%), transparência em tempo real (LC 131), prazos LAI/Ouvidoria e prazos SUS/ANS.
- **📱 Layout simétrico:** Menu Inicial com grid uniforme (Calculadoras e Protocolos lado a lado) e barra inferior com 5 atalhos diretos (`Início`, `Política`, `Direitos`, `Calc`, `Mural`).

### v12 — Super Raio-X de Vereadores & Links Diretos para o Perfil Exato (Zero Navegação)
- **Mais dados de Vereadores, Prefeitos, Governadores e Dep. Estaduais (`data/eleitos/<UF>.json` — 11,79 MB):**
  - **Votos exatos recebidos** (`votacao_candidato_munzona_2024`) com **Vereadores ordenados do mais votado para o menos votado**.
  - **Número na urna**, **status de Reeleição** (`badge Reeleito`), **Patrimônio Declarado**, **Ocupação** e **Escolaridade**.
  - **Redes Sociais Oficiais diretas** (`rede_social_candidato` 2024/2026): botões 1-clique para **Instagram, Facebook, YouTube, TikTok, X e Site oficial** de cada vereador, prefeito, governador e deputado estadual.
- **Links externos diretos para o perfil exato (sem precisar navegar/buscar):**
  - **TSE (Vereadores/Prefeitos/Governadores/Dep. Estaduais):** link direto para `divulgacandcontas.tse.jus.br/divulga/#/candidato/<ano>/<eleicao>/<sgUe>/<sqCandidato>` (abre já na ficha exata com bens detalhados, doadores, despesas e certidões).
  - **Deputados Federais:** links diretos para `/deputados/{id}`, `/verba-gabinete` (equipe e salários de gabinete) e `/biografia`.
  - **Senadores:** links diretos para `/perfil/{cod}`, `/materias`, `/votacoes` e `/transparencia/sen/{cod}/`.

### v11 — Manual do Jogo Político (3 Esferas + Tradutor sem Juridiquês)
- **🎮 Entenda o Jogo Político (`Política → Temas`):** guia interativo em 4 abas (**Municipal**, **Estadual**, **União** e **Tradutor & Debates**) migrado e estruturado a partir das notas de *Política e Geopolítica*:
  - Detalhamento de cada cargo (onde fica, como entra, o que faz, merdas mais comuns e como cobrar).
  - Realidade dos municípios pequenos (~90% até 65 mil hab. + LC 237/2026) vs. médios vs. capitais.
  - Os 2 Palcos de Brasília, Teoria dos Jogos no Congresso, autoaumento em cascata (R\$ 46.366,19) e truques de bastidor.
  - **Tradutor sem juridiquês** (Sanção, Veto, PEC, LC, MP, Emenda Pix, LRF, Fundo Eleitoral), **3 perguntas para desmontar qualquer debate**, **Cobrança Simétrica** e **Como construir liderança real**.
- Atalho integrado na **Busca Rápida Global** por termos políticos (*veto, PEC, jabuti, Emenda Pix, STF, TCE, debate, liderança*).

### v10 — Super Upgrade dos Módulos de Cidadania Prática
- **⚖️ Direitos do Dia a Dia:** +2 categorias (**Polícia & Justiça** — abordagem/art. 244 CPP, Juizado Especial sem advogado até 20 SM, Defensoria; **LGPD & Golpes** — nome sujo +5 anos, exclusão de dados), **Escada de Efetividade de Canais** e +4 modelos prontos no gerador (**Nome sujo indevido**, **Ressarcimento ANEEL**, **Voo/Ônibus ANAC/ANTT** e **Exclusão LGPD**).
- **🤝 Convivência & Comunidade:** novos guias de **Condomínio/Síndico/Vazamentos** e **Participação Comunitária (Audiências Públicas, Conselhos e Abaixo-Assinado)** + 3 novos modelos (**Vazamento/Obra**, **Pet/Dejetos** e **Abaixo-Assinado de Bairro** pronto para protocolar).
- **🎓 Educação & Universidades:** guia de **Estágio (Lei 11.788/2008), Auxílios PNAES, Meia-Entrada/ID Jovem e Diploma Gratuito**, **Checklist de Fiscalização da Escola/Campus** salvo no aparelho e +2 modelos no gerador (**Auxílio/Bolsa** e **Estágio**).
- **🏥 Cuidados & Emergência:** novo card de **Primeiros Socorros Rápidos** (Engasgo/Heimlich, regra S.A.M.U. para AVC, Queimadura, Convulsão, Sangramento), card **Farmácia Popular (remédios 100% gratuitos)**, **Guia Anti-Golpes 2026** (falsa central, vaga falsa, MED do Pix) e checklist ampliado para 10 itens.
- **📢 Mural de Críticas Públicas:** escolha de formato (**Quadrado 1080×1080** ou **Stories/Status 1080×1920**), **3 temas visuais** (Escuro, Alerta Vermelho, Claro) e botão **📋 Virar Cobrança** (envia direto para Meus Protocolos).
- **🧮 Calculadoras Cidadãs:** +2 novas calculadoras 100% offline — **⚡ Conta de Luz (kWh)** e **💳 Parcelado vs. À Vista (calcula a taxa de juros mensal embutida)**.

### v9 — Votações Nominais ao Vivo, Comissões, Raio-X da Câmara Municipal, Calculadoras & Universidades
- **🗳️ Últimas Votações do Plenário da Câmara (ao vivo):** consulta as votações recentes e mostra **como votou cada Deputado Federal do seu estado** (`🟢 Sim`, `🔴 Não`, `🟡 Abstenção/Obstrução`) + placar geral do Brasil.
- **🏛️ Comissões ao vivo (Deputados e Senadores):** nova aba **Comissões** no Raio-X de Deputados Federais (`/orgaos`) e carregamento automático de **Comissões em exercício** no Raio-X de Senadores (`legis.senado.leg.br`).
- **🏛️ Raio-X da Câmara Municipal (TSE 2024):** novo card no Diagnóstico mostrando **cadeiras por partido** (destacando o partido do Prefeito), patrimônio médio dos vereadores e **Top 5 maiores patrimônios** da Câmara Municipal.
- **🧮 Calculadoras Cidadãs (100% offline):** novo módulo com **Rescisão CLT** (saldo, aviso prévio proporcional, férias + 1/3, 13º, FGTS + multa 40%), **Imposto & Comparador Salarial** (vs. subsídio parlamentar) e **Detector de Prejuízo com SVA** (com botão direto para contestação na Anatel).
- **🎓 Universidades Públicas & IFs por Estado (`data/ies-uf.json`):** o módulo Educação agora lista automaticamente as Universidades Federais, Estaduais e Institutos Federais da sua UF com site oficial e botão **Cobrar** pré-preenchido.

### v8 — Gastos por Mês, Raio-X de Eleitos (Patrimônio TSE), Semáforo & Consulta Rápida
- **Gastos de Deputados Federais por Mês:** seletor de **Ano (`2026`/`2025`/`2024`) + Mês (`Jan..Dez` ou visão anual agrupada por mês)** com gráfico mensal clicável — toque no mês para ver todas as notas fiscais daquele mês.
- **Raio-X Completo de +70 mil Eleitos (TSE 2024 + 2026):** base `data/eleitos/<UF>.json` turbinada com **Patrimônio Declarado ao TSE (em R\$), Ocupação e Escolaridade** de cada Prefeito, Vice, Vereador, Governador e Deputado Estadual — basta clicar em qualquer nome para abrir o Raio-X e ir direto para cobrança/TCE/MP.
- **Diagnóstico Turbinado + Semáforo Visual:**
  - Chips de semáforo (`🟢`/`🟡`/`🔴`) no topo do Diagnóstico para **Saúde 15%**, **Educação 25%**, **FUNDEB 70%**, **Água 99%**, **Esgoto 90%** e **Saldo Orçamentário**.
  - **Raio-X Saúde (SIOPS):** além do piso de 15%, agora mostra **Gasto/hab**, **% Pessoal**, **% Medicamentos**, **% Terceirizados (PJ)** e **% Investimentos**.
  - **Raio-X Educação (SIOPE):** além do piso de 25%, agora mostra **% FUNDEB na remuneração dos professores (piso 70%)**.
- **Consulta Rápida no Menu Inicial:** busca global agora pesquisa **políticos pelo nome** (Prefeito, Vereadores, Governador, Dep. Estaduais, Dep. Federais e Senadores) além de problemas/direitos, e mostra o card **⚡ Consulta Rápida da Cidade** (Prefeito, Governador, CNPJ, TCE, MP, Assembleia e Verbas CGU em 1 toque).

### v7.4 — Auditoria de Links + Explosão de Dados Oficiais
- **Links quebrados corrigidos (auditoria de 170 URLs):** MPT (`mpt.mp.br/pgt/servicos/servico-denuncie`), TCE-MT (`tce.mt.gov.br`), TCE-RS (`tcers.tc.br`), Governo AC (`www.ac.gov.br`) e Defensorias de AC, GO e PB.
- **Eleitos de 2026 (TSE 2026 — mandato 2027–2030):** Governadores, Vices e Deputados Estaduais/Distritais eleitos em 2026 adicionados para todos os 27 estados em `data/eleitos/<UF>.json`.
- **5.598 CNPJs oficiais (Tesouro Nacional / SICONFI):** adicionados em `data/siconfi-entes.json` e exibidos no card da Prefeitura.
- **30 Partidos do TSE (`data/partidos-tse.json`):** número oficial e nome completo exibidos na lista de bancadas.
- **8 novos indicadores ao vivo no Diagnóstico da Cidade (IBGE):** População estimada (2026), **Água tratada — rede geral (Censo 2022)** (preenchendo a meta de 99%), **IDEB Anos Iniciais e Finais (2025)**, **Salário Médio Formal + Empregos Formais** e **Mortalidade Infantil**, além de comparador lado a lado expandido com Saúde (SIOPS) e Educação (SIOPE).

### v7.3
- **Correção para uso via `.zip` (`file://`):** `getTseUf()` e `getOrgaosUf()` agora usam fallback automático para `https://willehelm213.github.io/cidadao-br/data/` quando abertos direto por duplo clique (`file://`), evitando bloqueio de CORS local do navegador.
- Atualização completa do `README.md` com estrutura de `data/` e link do GitHub Pages.

### v7.2
- **TSE (Prefeitos, Vices, Vereadores 2024 + Governadores e Dep. Estaduais 2022):** base oficial filtrada em `data/eleitos/<UF>.json` (5.568 municípios e 58.174 vereadores em 1,90 MB) integrada direto na aba **Representantes**.
- **Diretório oficial das 27 UFs (`data/orgaos-uf.json`):** links diretos para Governo, Assembleia, TCE, MP Estadual e Defensoria (substituindo buscas genéricas no Google).
- **SIOPS (Min. da Saúde) ao vivo:** exibição do % real aplicado em Saúde (piso de 15% — LC 141/2012) em **Diagnóstico**, **Metas** e textos de cobrança.
- **SIOPE (FNDE) ao vivo:** exibição do % real aplicado em Educação (piso de 25% — Art. 212 CF) em **Diagnóstico**, **Metas** e textos de cobrança.

### v7 — Portal de Cidadania Ativa
- Transformação em portal modular com **Menu Inicial (Hub)**, manifesto *"Por que exercer a cidadania?"* e **Busca Rápida por problema**.
- Novos módulos completos: **Direitos do Dia a Dia**, **Convivência & Comunidade**, **Educação & Universidades**, **Cuidados & Emergência** e **Mural de Críticas Públicas** (com gerador de Card PNG via Canvas).
- Integração de todos os geradores ao rastreador local de **Meus Protocolos e Prazos**.
- Preservação integral do módulo **Política & Poder** com barra de navegação dedicada e botão `← Menu`.

### v6
- Metas movidas de **Diagnóstico** para **Temas**.
- **Diagnóstico** com cidade, estado e União.
- Links para governo estadual, Assembleia Legislativa, prefeitura, Câmara Municipal, TSE e STF.
- **Correção:** o e-mail em lote abria sem destinatários (falha da v5).

### v5
- Aba **Cobrar** virou **Contato**, com todos os e-mails.
- Metas de qualidade adicionadas no **Diagnóstico**.
- Links para senadores, Presidência e partidos.

### v4
- Carga da Câmara com novas tentativas automáticas, cópia salva (cache) e aviso de erro.

### v3
- E-mail em lote para parlamentares.

### v2
- Correção de nomes com apóstrofo, troca rápida de cidade, falha do IBGE, texto em branco, edições perdidas e prazo da Ouvidoria.

### v1
- Versão original.
