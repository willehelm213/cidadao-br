# AGENTS.md — Guia de Repositório para Agentes de Código

Este arquivo define a arquitetura, regras de modificação, comandos de verificação e limites obrigatórios para agentes de IA e contribuidores atuando no repositório **Cidadão BR**.

## 1. Visão Geral da Arquitetura
- **Tipo:** Aplicação Web estática 100% *client-side* (Single-File SPA + PWA offline), sem backend e sem segredos em runtime.
- **Hospedagem:** GitHub Pages (`https://willehelm213.github.io/cidadao-br/`).
- **Arquivos principais:**
  - `src/` (`shell.html`, `styles.css`, `body.html` e `js/01..09`) — Código-fonte modular do aplicativo.
  - `scripts/build.mjs` — Empacotador determinístico zero-dependências que gera o `index.html` único (validado via `--check`).
  - `index.html` — Artefato final Single-File distribuído no GitHub Pages e via `.zip` (`file://`).
  - `sw.js` e `manifest.webmanifest` — Service Worker para uso offline real (`Network-First` para HTML principal + cache offline para `data/`) e manifesto PWA.
  - `UX_MAP.md` — Mapa vivo de telas, perguntas únicas por card e limite Anti-Frankenstein (máx. 3–4 cards primários por aba).
  - `tests/app.test.mjs` — Suíte de testes automatizados (`node:test` nativo, zero dependências).
  - `scripts/check-links.mjs` — Auditor automatizado de URLs oficiais.
  - `scripts/sync-siconfi-rgf.mjs`, `scripts/sync-siconfi-entes.mjs`, `scripts/sync-tse-eleitos.mjs`, `scripts/sync-cgu-dados.mjs`, `scripts/sync-radar-canetadas.mjs` — Pipeline reprodutível de sincronização e validação de dados oficiais (SICONFI, TSE, CGU via `CGU_API_KEY` em Secret e Radar Diário de Canetadas Fora do Plenário).
- **Dados estáticos (`data/`):**
  - `data/eleitos/<UF>.json` — Prefeitos, Vices, Vereadores (TSE 2024) e Governadores/Vices/Dep. Estaduais (2022 e 2026).
  - `data/siconfi-entes.json` — CNPJs oficiais de Prefeituras e Estados (Tesouro Nacional).
  - `data/siconfi-rgf.json` — Despesa Total com Pessoal (% da RCL Ajustada — LRF) via SICONFI/Tesouro Nacional.
  - `data/cgu-sancoes.json` — Lista Negra da CGU (CNEP Lei Anticorrupção + CEIS) sincronizada via GitHub Actions.
  - `data/cgu-emendas.json` — Emendas Parlamentares da CGU agregadas por autor (empenhado, pago e áreas).
  - `data/radar-canetadas.json` — Feed diário automatizado (`.github/workflows/sync-radar.yml`) de Atos da Mesa, auxílios, cotão, penduricalhos acima do teto e resoluções `PRC`/`PRS`.
  - `data/partidos-tse.json` — Partidos registrados no TSE.
  - `data/ies-uf.json` — Universidades Públicas e IFs por UF.
  - `data/orgaos-uf.json` — Links auditados de Governo, Assembleia, TCE, MPE e Defensoria das 27 UFs.
- **APIs ao vivo consumidas direto do navegador:**
  - Câmara dos Deputados (`dadosabertos.camara.leg.br`)
  - Senado Federal (`legis.senado.leg.br`)
  - IBGE (`servicodados.ibge.gov.br`)
  - Banco Central SGS (`api.bcb.gov.br`)
  - SIOPS / Min. da Saúde (`siops-consulta-publica-api.saude.gov.br`)
  - SIOPE / FNDE (`www.fnde.gov.br/olinda-ide/...`)
  - TransfereGov / Transferências Especiais (`api.transferegov.gestao.gov.br/transferenciasespeciais`)

## 2. Convenções de Código e Padrões do Projeto
- **Zero dependências obrigatórias em runtime:** não introduzir frameworks (React, Vue, Tailwind, etc.) nem etapas de build obrigatórias que impeçam abrir `index.html` diretamente no navegador ou via `file://`.
- **Fallback `file://`:** qualquer novo arquivo em `data/` deve ser carregado via `fetchLocalOrGhJson()`, e o registro do `sw.js` só deve ocorrer em `http:`/`https:`.
- **Persistência local:** usar exclusivamente `lsGet`, `lsSet`, `lsGetJSON` e `lsSetJSON` com chaves prefixadas por `cid_`. Nunca enviar dados pessoais do usuário para servidores externos.
- **Segurança (XSS e URLs):**
  - Todo dado vindo de API externa, JSON estático ou input do usuário inserido em HTML **deve** passar por `esc()`.
  - Toda URL externa renderizada em `href`/`src` **deve** passar por `safeUrl()` ou `toHttps()`, usando `target="_blank" rel="noopener noreferrer"`.
  - Proibido `eval()`, `new Function()` em runtime e handlers `onclick` inline com interpolação de JSON (`JSON.stringify`) — utilizar delegação de eventos com `regAction()` / `data-act`.
- **Controle de concorrência:** requisições assíncronas dependentes de seleção (UF, Município, Modal) devem respeitar contadores de sequência (`ufSeq`, `diagSeq`, `modalSeq`, `cmpSeq`) para descartar respostas obsoletas.
- **Navegação mobile, Layout & Acessibilidade:** novos módulos devem ser registrados em `MOD_TITLES`, possuir `<div id="mod-<nome>" class="module-view">` e preservar `history.pushState` / `popstate` e atributos ARIA do modal (`role="dialog"`, `aria-modal="true"`). **Antes de alterar `src/body.html`, consultar `UX_MAP.md`:** agrupar novas funcionalidades por pergunta do usuário (em pills/abas dentro de cards existentes), respeitar o teto de 3–4 cards primários por aba e manter dados vivos/acionáveis acima da dobra.

## 3. Comandos de Validação Local
```bash
# Recompilar index.html a partir de src/ (sempre que editar src/*)
node scripts/build.mjs

# Verificar sincronização exata entre src/ e index.html
node scripts/build.mjs --check

# Executar suíte completa de testes unitários, DOM e segurança
node --test tests/app.test.mjs

# Validar integridade estrutural dos 27 arquivos do TSE
node scripts/sync-tse-eleitos.mjs --validate

# Auditar links externos das bases oficiais
node scripts/check-links.mjs

# Servir localmente
python3 -m http.server 8080
```

## 4. Limites e Restrições para Agentes
- Não alterar manualmente os JSONs massivos em `data/eleitos/` sem script reprodutível ou fonte oficial do TSE.
- Não remover módulos existentes, quebrar chaves de `localStorage` (`cid_*`) ou quebrar a compatibilidade de importação de backups `.json` existentes.
- Não adicionar rastreadores, analytics de terceiros, cookies de marketing ou chaves de API privadas.
- Sempre atualizar `CHANGELOG.md` ao concluir uma mudança relevante.
