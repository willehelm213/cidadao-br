# Roadmap — Cidadão BR

Planejamento evolutivo priorizando confiabilidade, segurança *client-side*, acesso offline e utilidade prática para o cidadão brasileiro.

## Curto Prazo (v14.x → v15 — Hardening & Confiabilidade) ✅ Concluído na v15
- [x] **Eliminar `onclick` inline com JSON serializado:** migradas chamadas como `openLocalEleito(...)` para delegação segura de eventos com `regAction()` / `data-act`, eliminando risco de quebra com aspas e reforçando proteção contra XSS.
- [x] **Service Worker offline real (PWA):** adicionados `sw.js` e `manifest.webmanifest` para cachear o app, `data/` e últimas respostas de APIs oficiais sem quebrar o modo `file://`.
- [x] **Script automatizado de auditoria de links (`scripts/check-links.mjs`):** workflow agendado mensal no GitHub Actions (`.github/workflows/check-links.yml`) para monitorar `data/orgaos-uf.json` e `data/ies-uf.json`.
- [x] **Limpeza do `README.md`:** removido o histórico duplicado do `README.md`, adicionadas badges de CI/Licença e referências diretas para `CHANGELOG.md`, `ROADMAP.md`, `CONTRIBUTING.md` e `AGENTS.md`.

## Médio Prazo (v15 — Qualidade, Acessibilidade & Impressão)
- [x] **Testes automatizados das Calculadoras e utilitários (`node:test`):** suíte `tests/app.test.mjs` cobrindo `esc`, `safeUrl`, `toHttps`, `normMunKey`, `ibgeSlug`, `fmtCnpj`, `particionarLotes`, `calcClt`, `calcParc` e invariantes de DOM/XSS integrada ao CI.
- [x] **Acessibilidade (WCAG AA):** adicionados `role="dialog"`, `aria-modal="true"`, restauração automática de foco no modal universal e contorno `:focus-visible`.
- [x] **Exportação de Dossiê Cidadão (PDF via `window.print()`):** folha de estilo `@media print` limpa + botões `🖨️ PDF` para imprimir abaixo-assinados, pedidos LAI e o Diagnóstico da Cidade.
- [ ] **Indicadores de Folha de Pessoal (LRF — 54% RCL):** gerar resumo anual do SICONFI (RGF) em `data/` via script reprodutível (contornando ausência de cabeçalho CORS da API do Tesouro).

## Longo Prazo (v16+ — Inteligência Cívica Local)
- [ ] **Comparador de Votações por Parlamentar:** comparar dois deputados ou medir alinhamento de um parlamentar com a bancada do estado.
- [ ] **Pipeline automatizado de dados (`scripts/`):** scripts versionados no repositório para regenerar `data/eleitos/<UF>.json` e `data/siconfi-entes.json` a cada ciclo eleitoral/fiscal.
- [ ] **Modularização opcional com empacotamento single-file:** avaliar desenvolvimento modular (`src/`) mantendo artefato final `index.html` único para distribuição `.zip`.
