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
- [x] **Pipeline automatizado de dados (`scripts/`):** scripts versionados `scripts/sync-siconfi-entes.mjs`, `scripts/sync-siconfi-rgf.mjs` e `scripts/sync-tse-eleitos.mjs` + workflow `.github/workflows/sync-siconfi.yml` (27 Governos Estaduais + +1.100 municípios já sincronizados).
- [ ] **Cobertura 100% dos 5.570 municípios em `data/siconfi-rgf.json`:** completar a varredura incremental restante via execuções agendadas de `.github/workflows/sync-siconfi.yml`.
- [ ] **Modularização opcional com empacotamento single-file:** avaliar desenvolvimento modular (`src/`) mantendo artefato final `index.html` único para distribuição `.zip`.
