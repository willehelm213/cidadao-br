# AGENTS.md — Guia de Repositório para Agentes de Código

Este arquivo define a arquitetura, regras de modificação, comandos de verificação e limites obrigatórios para agentes de IA e contribuidores atuando no repositório **Cidadão BR**.

## 1. Visão Geral da Arquitetura
- **Tipo:** Aplicação Web estática 100% *client-side* (Single-File SPA + PWA leve), sem backend e sem segredos em runtime.
- **Hospedagem:** GitHub Pages (`https://willehelm213.github.io/cidadao-br/`).
- **Entrada principal:** `index.html` (contém marcação HTML, CSS em `<style>` e lógica JS em `<script>`).
- **Dados estáticos (`data/`):**
  - `data/eleitos/<UF>.json` — Prefeitos, Vices, Vereadores (TSE 2024) e Governadores/Vices/Dep. Estaduais (2022 e 2026).
  - `data/siconfi-entes.json` — CNPJs oficiais de Prefeituras e Estados (Tesouro Nacional).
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

## 2. Convenções de Código e Padrões do Projeto
- **Zero dependências obrigatórias em runtime:** não introduzir frameworks (React, Vue, Tailwind, etc.) nem etapas de build obrigatórias que impeçam abrir `index.html` diretamente no navegador ou via `file://`.
- **Fallback `file://`:** qualquer novo arquivo em `data/` deve ser carregado via `fetchLocalOrGhJson()`.
- **Persistência local:** usar exclusivamente `lsGet`, `lsSet`, `lsGetJSON` e `lsSetJSON` com chaves prefixadas por `cid_`. Nunca enviar dados pessoais do usuário para servidores externos.
- **Segurança (XSS e URLs):**
  - Todo dado vindo de API externa, JSON estático ou input do usuário inserido em HTML **deve** passar por `esc()`.
  - Toda URL externa renderizada em `href`/`src` **deve** passar por `safeUrl()` ou `toHttps()`, usando `target="_blank" rel="noopener noreferrer"`.
  - Evitar `eval()`, `new Function()` e novos handlers `onclick` inline com interpolação de JSON complexo (preferir `data-*` ou event listeners).
- **Controle de concorrência:** requisições assíncronas dependentes de seleção (UF, Município, Modal) devem respeitar contadores de sequência (`ufSeq`, `diagSeq`, `modalSeq`, `cmpSeq`) para descartar respostas obsoletas.
- **Navegação mobile:** novos módulos devem ser registrados em `MOD_TITLES`, possuir `<div id="mod-<nome>" class="module-view">` e preservar o fluxo de `history.pushState` / `popstate`.

## 3. Comandos de Validação Local
```bash
# Servir localmente (escolha um)
python3 -m http.server 8080
# ou
npx serve .

# Validar sintaxe do JavaScript embutido no index.html
node -e "
const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const m = html.match(/<script>([\s\S]*?)<\/script>/);
if (!m) process.exit(1);
new Function(m[1]);
console.log('JS OK');
"

# Validar todos os arquivos JSON em data/
node -e "
const fs = require('fs'), path = require('path');
function walk(d) {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) walk(p);
    else if (p.endsWith('.json')) JSON.parse(fs.readFileSync(p, 'utf8'));
  }
}
if (fs.existsSync('data')) walk('data');
console.log('JSONs OK');
"
```
4. Limites e Restrições para Agentes
Não alterar manualmente os JSONs massivos em data/eleitos/ sem script reprodutível ou fonte oficial do TSE.

Não remover módulos existentes, quebrar chaves de localStorage (cid_*) ou quebrar a compatibilidade de importação de backups .json existentes.

Não adicionar rastreadores, analytics de terceiros, cookies de marketing ou chaves de API privadas.

Sempre atualizar CHANGELOG.md na seção [Unreleased] ao concluir uma mudança relevante.
