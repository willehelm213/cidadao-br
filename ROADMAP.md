# Roadmap — Cidadão BR

Planejamento evolutivo priorizando confiabilidade, segurança *client-side*, acesso offline e utilidade prática para o cidadão brasileiro.

## Curto Prazo (v14.x → v15 — Hardening & Confiabilidade) ✅ Concluído na v15
- [x] **Eliminar `onclick` inline com JSON serializado:** migradas chamadas como `openLocalEleito(...)` para delegação segura de eventos com `regAction()` / `data-act`, eliminando risco de quebra com aspas e reforçando proteção contra XSS.
- [x] **Service Worker offline real (PWA):** adicionados `sw.js` e `manifest.webmanifest` para cachear o app, `data/` e últimas respostas de APIs oficiais sem quebrar o modo `file://`.
- [x] **Script automatizado de auditoria de links (`scripts/check-links.mjs`):** workflow agendado mensal no GitHub Actions (`.github/workflows/check-links.yml`) para monitorar `data/orgaos-uf.json` e `data/ies-uf.json`.
- [x] **Limpeza do `README.md`:** removido o histórico duplicado do `README.md`, adicionadas badges de CI/Licença e referências diretas para `CHANGELOG.md`, `ROADMAP.md`, `CONTRIBUTING.md` e `AGENTS.md`.

## Médio Prazo (v15 → v16 — Qualidade, Acessibilidade, Impressão & LRF) ✅ Concluído na v16
- [x] **Testes automatizados das Calculadoras e utilitários (`node:test`):** suíte `tests/app.test.mjs` cobrindo segurança XSS/URLs, normalização IBGE/CNPJ, lotes de e-mail, calculadoras trabalhistas/financeiras, comparador de votos e invariantes de DOM/ARIA integrada ao CI.
- [x] **Acessibilidade (WCAG AA):** adicionados `role="dialog"`, `aria-modal="true"`, restauração automática de foco no modal universal e contorno `:focus-visible`.
- [x] **Exportação de Dossiê Cidadão (PDF via `window.print()`):** folha de estilo `@media print` limpa + botões `🖨️ PDF` para imprimir abaixo-assinados, pedidos LAI e o Diagnóstico da Cidade.
- [x] **Indicadores de Folha de Pessoal (LRF — 54% RCL):** base `data/siconfi-rgf.json` extraída do SICONFI/Tesouro Nacional via `scripts/sync-siconfi-rgf.mjs` + workflow periódico `.github/workflows/sync-siconfi.yml`, integrada ao Semáforo, Diagnóstico, Comparador de Cidades, Card PNG e Cobrança LAI + alerta automático da **LC 237/2026** para cidades de até 65 mil habitantes.

## Longo Prazo (v16 → v18+ — Inteligência Cívica Local)
- [x] **Comparador de Votações por Parlamentar (Câmara):** comparador ao vivo entre dois Deputados Federais ou de alinhamento com a maioria da bancada do estado + nova aba **Votos** dentro do Raio-X individual de cada Deputado Federal.
- [x] **Comparador de Votações no Senado Federal (v17):** comparador nominal estendido para os 81 Senadores via API de Dados Abertos do Senado (`legis.senado.leg.br`), com aba **Votos** no Raio-X de cada Senador e leitura direta da matéria votada.
- [x] **Deep-Links Compartilháveis por Cidade (v17):** URLs diretas (`?uf=MT&mun=Rondonópolis&tab=diag#politica`) para compartilhar o diagnóstico exato de qualquer município.
- [x] **Pipeline automatizado de dados (`scripts/`):** scripts versionados `scripts/sync-siconfi-entes.mjs`, `scripts/sync-siconfi-rgf.mjs` e `scripts/sync-tse-eleitos.mjs` + workflow `.github/workflows/sync-siconfi.yml` (**27/27 Governos Estaduais/DF** + ~1.900 municípios já sincronizados).
- [x] **Modularização com empacotamento single-file (`src/` → `index.html`, v18):** código modularizado em `src/shell.html`, `src/styles.css`, `src/body.html` e `src/js/01..08`, compilado de forma determinística e zero-dependências por `scripts/build.mjs` (validado em CI com `--check`) mantendo `index.html` único para distribuição `.zip` / `file://`.
- [x] **Radar de Inconsistências Públicas & Auditoria de Emendas Pix (v19):** cruzamento automático de 7 APIs oficiais (incluindo TransfereGov Transferências Especiais ao vivo), detector de campo em 6 setores e verificador matemático de aditivos/dispensas/fracionamento (Lei 14.133/2021 + Decreto 12.807/2025).
- [x] **Economia em 3 Esferas (Cidade, Estado e País) & Memória de Cálculo/Leis Global (v20):** PIB setorial IBGE SIDRA 5938, desemprego/renda estadual PNAD Contínua, 8 séries SGS do Banco Central e explicação matemática + base legal em todas as calculadoras e módulos.
- [x] **Central de Envio Direto de Reclamações em 1 Toque (v21–v22):** resolução automática de destinatário e canal oficial nos 5 geradores e no Radar de Inconsistências, modelos LAI auditáveis (`CSV/XLSX` + data de corte + instância recursal), assinatura completa opcional e escalonamento separado para MP/TCE.
- [x] **Integração Oficial API Portal da Transparência CGU (v23):** pipeline seguro via GitHub Actions Secret (`CGU_API_KEY`), buscador offline de **Lista Negra de Empresas Punidas (CNEP & CEIS)** com denúncia em 1 toque e **Emendas Parlamentares (CGU)** no Raio-X de Deputados e Senadores.
- [x] **Radar Diário Automático de "Canetadas" Fora do Plenário, Unificação de UX & PWA Network-First (v24–v27):** robô diário no GitHub Actions (`sync-radar.yml` → `data/radar-canetadas.json`) cobrindo Atos da Mesa, auxílios, cotão, penduricalhos acima do teto e resoluções `PRC`/`PRS`, integrado como 3ª aba dentro de **`🗳️ Decisões & Votações do Congresso`**, cobrança em 1 toque aos 3 Senadores da UF, Pacote Real Parlamentar na calculadora de impostos, `Diagnóstico da sua Cidade` acima da dobra, `UX_MAP.md` e `sw.js` em modo `Network-First`.
- [ ] **Cobertura 100% dos 5.570 municípios em `data/siconfi-rgf.json`:** varredura incremental acelerada (2x por semana em `.github/workflows/sync-siconfi.yml`, 1.500 novos entes por execução, sem reconsultar municípios sem RGF homologado).
