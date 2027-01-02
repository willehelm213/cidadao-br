# Mapa de Arquitetura de Informação & UX — Cidadão BR

Regra central (**Anti-Frankenstein**): **toda nova funcionalidade deve entrar no card que já responde à mesma pergunta do usuário** (como pill/aba ou `<details>`), em vez de empilhar cards novos no final da tela. Limite máximo recomendado: **3 a 4 cards primários por aba**.

---

## Árvore Viva de Telas e Perguntas

### 0. Menu Inicial (`#mod-home`)
- **Topo:** Hero + Busca Global (problemas, leis ou nome de político) + `⚡ Consulta Rápida` da cidade + Grid de 10 módulos + `✍️ Assinatura Rápida`.

### 1. 🏛️ Política & Poder (`#mod-politica`)
- **Aba `Representantes` (4 cards):**
  1. `Quem te representa` — *Quem são meus políticos (Prefeito, Vereadores, Governador, Dep. Estaduais, 3 Senadores e Dep. Federais)?*
  2. `🗳️ Decisões & Votações do Congresso` (`🏛️ Câmara` | `🏛️ Senado` | `🚨 Fora do Plenário`) — *O que o Congresso decidiu agora (no painel e na canetada)?*
  3. `⚖️ Comparador de Votos & Alinhamento` — *Como dois parlamentares (ou a bancada) votam em comparação?*
  4. `Presidência e Governo Federal` — *Atalhos institucionais e distribuição de bancadas.*
- **Aba `Diagnóstico` (4 cards — ordenados por utilidade imediata):**
  1. `Diagnóstico da sua Cidade` — *Como está minha cidade hoje (Saúde, Educação, Saneamento, Caixa e LRF)?*
  2. `🏛️ Raio-X da Câmara Municipal (TSE 2024)` — *Quem controla a Câmara local?*
  3. `Metas de qualidade` — *O que a lei obriga atingir (referência legal)?*
  4. `Termômetro Econômico Real (BCB)` — *Impacto de Selic, IPCA e Dólar no dia a dia.*
- **Aba `Contato / Cobrar` (3 cards):**
  1. `E-mail a parlamentares` — *Cobrança em lote ou individual.*
  2. `Pedido oficial (LAI, Ouvidoria, MP)` — *Despacho direto em 1 toque.*
  3. `Meus Protocolos e Prazos` — *Atalho para gestão de prazos.*
- **Aba `Temas` (2 cards):**
  1. `🎮 Entenda o Jogo Político` (`Municipal` | `Estadual` | `União` | `Tradutor`).
  2. `📘 Leis Essenciais e Referências`.

### 2. 🔎 Radar de Inconsistências (`#mod-auditoria` — 4 cards)
1. `🔎 Cruzamento Oficial da Cidade` (IBGE × SIOPS × SIOPE × SICONFI × Emendas Pix).
2. `🕵️ Auditoria de Campo` (6 setores presenciais + despacho 1 toque).
3. `🧮 Verificador de Contratos, Aditivos e Dispensas` (Lei 14.133/2021).
4. `🚫 Lista Negra da CGU (CNEP & CEIS)` (busca instantânea por CNPJ/empresa).

### 3. 📈 Economia (`#mod-economia` — 1 card com 4 pills)
- `🏙️ Cidade` | `🏛️ Estado` | `🇧🇷 País` | `🧠 Como o dinheiro circula`.

### 4. Demais Módulos (1 a 4 cards cada)
- **⚖️ Direitos (`#mod-direitos`):** 1) Guias (6 pills) · 2) Gerador + Envio Direto.
- **🤝 Convivência (`#mod-convivencia`):** 1) Escada & Regras · 2) Gerador de Aviso / Abaixo-Assinado.
- **🎓 Educação (`#mod-educacao`):** 1) Escolas & IES da UF · 2) Checklist · 3) Gerador de Cobrança.
- **🏥 Cuidados (`#mod-cuidados`):** 1) Emergência 1 toque · 2) Checklist · 3) Primeiros Socorros · 4) SUS / Anti-Golpes.
- **📢 Mural (`#mod-mural`):** 1) Criar Crítica · 2) Críticas Salvas & Card PNG.
- **🧮 Calculadoras (`#mod-calc`):** 1 card com 6 pills offline.
- **📋 Protocolos (`#mod-protocolos`):** 1 card unificado com prazos, `.ics`, recurso LAI e backup.
