# Contribuindo com o Cidadão BR

Obrigado pelo interesse em melhorar o **Cidadão BR**. Este projeto existe para ser simples, leve, auditável e acessível a qualquer pessoa — inclusive rodando offline ou direto do celular.

## 1. Pré-requisitos e Setup Local

Não há etapa de build obrigatória nem dependências externas em runtime. Para rodar localmente:

```bash
git clone https://github.com/willehelm213/cidadao-br.git
cd cidadao-br

# Opção 1: Python
python3 -m http.server 8080

# Opção 2: Node.js
npx serve .
```

Acesse `http://localhost:8080`. Teste também abrindo `index.html` diretamente pelo explorador de arquivos (`file://`) para validar o fallback automático de `data/`.

## 2. Validação antes de abrir um Pull Request

Com Node.js 22+ instalado, rode os testes automatizados e o auditor de links:

```bash
# 0. Se editou qualquer arquivo em src/, gere o index.html único e verifique a paridade
node scripts/build.mjs
node scripts/build.mjs --check

# 1. Suíte de testes unitários, e-mail mobile RFC 6068, DOM e segurança (node:test nativo)
node --test tests/app.test.mjs

# Validar integridade estrutural da base TSE (27 UFs)
node scripts/sync-tse-eleitos.mjs --validate

# Auditoria opcional de links oficiais em data/orgaos-uf.json e data/ies-uf.json
node scripts/check-links.mjs
```

## 3. Regras Essenciais de Qualidade e Segurança

1. **100% Client-Side & Zero-Bloat:** não adicione frameworks pesados, bundlers obrigatórios, rastreadores ou chaves de API privadas.
2. **Proteção contra XSS:** todo texto dinâmico inserido em HTML deve passar por `esc()`, toda URL externa por `safeUrl()` / `toHttps()`, e ações com dados estruturados devem usar delegação via `regAction()` / `data-act` (nunca `JSON.stringify` dentro de `onclick` inline).
3. **Privacidade:** dados do usuário (protocolos, críticas, checklists e assinatura) vivem exclusivamente no `localStorage` do próprio aparelho (`cid_*`), preservando retrocompatibilidade de backup `.json`.
4. **Linguagem Cidadã:** todo indicador técnico deve vir acompanhado de explicação prática (*impacto no bolso/dia a dia*) e de uma ação concreta em 1 clique.
5. **Documentação:** atualize sempre o [`CHANGELOG.md`](./CHANGELOG.md) ao submeter novas funcionalidades ou correções.
