# Roadmap — Cidadão BR

Planejamento evolutivo priorizando confiabilidade, segurança *client-side*, acesso offline e utilidade prática para o cidadão brasileiro.

## Curto Prazo (v14.x — Hardening & Confiabilidade)
- [ ] **Eliminar `onclick` inline com JSON serializado:** migrar chamadas como `openLocalEleito(...)` para delegação de eventos com `data-*` / índices em memória, eliminando risco de quebra com aspas e reforçando proteção contra XSS.
- [ ] **Service Worker offline real (PWA):** cachear `index.html` e o `data/eleitos/<UF>.json` da UF escolhida para uso completo sem internet (inclusive emergências e calculadoras).
- [ ] **Script automatizado de auditoria de links (`scripts/check-links.mjs`):** workflow agendado mensal no GitHub Actions para detectar URLs quebradas em `data/orgaos-uf.json` e `data/ies-uf.json`.
- [ ] **Limpeza do `README.md`:** remover o histórico duplicado do `README.md` apontando diretamente para `CHANGELOG.md` e `ROADMAP.md`.

## Médio Prazo (v15 — Modularização Sustentável & Dados)
- [ ] **Separar CSS/JS mantendo modo zero-build (opcional):** avaliar divisão em `styles.css` e módulos ES nativos (`js/*.js`) ou script simples de empacotamento para `index.html` único de distribuição `.zip`.
- [ ] **Testes automatizados das Calculadoras e utilitários (`node:test`):** cobrir `calcClt`, `calcParc`, `particionarLotes`, `esc`, `safeUrl` e `normMunKey` sem dependências externas.
- [ ] **Acessibilidade (WCAG AA):** adicionar `role="dialog"`, `aria-modal="true"`, gerenciamento de foco no modal universal e contraste validado em ambos os temas.
- [ ] **Indicadores de Folha de Pessoal (LRF — 54% RCL):** integrar consulta ao SICONFI (RGF) no Diagnóstico da Cidade.

## Longo Prazo (v16+ — Inteligência Cívica Local)
- [ ] **Comparador de Votações por Parlamentar:** permitir comparar dois deputados ou ver alinhamento de um deputado com a bancada do estado.
- [ ] **Exportação de Dossiê Cidadão (PDF via `window.print()`):** folha de estilo `@media print` limpa para imprimir abaixo-assinados, pedidos LAI e o Raio-X da Cidade.
- [ ] **Scripts reprodutíveis de atualização TSE/SICONFI:** documentar e versionar em `scripts/` os scripts que geram `data/*.json` a partir dos CSVs oficiais.
