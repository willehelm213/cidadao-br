# 🇧🇷 Cidadão BR — Portal de Cidadania Ativa

App em um único arquivo HTML (`index.html`), 100% client-side (sem servidor e sem chave de API), criado para facilitar o exercício prático da cidadania no Brasil — da política ao dia a dia.

> **Objetivo:** reunir em um só lugar informações confiáveis, leis diretas ao ponto, canais que realmente respondem e geradores de cobrança/crítica pública para que qualquer cidadão consiga exercer seus direitos sem depender de favor.

---

## Como usar

Basta abrir o arquivo [`index.html`](./index.html) diretamente no navegador (computador ou celular) ou ativar o GitHub Pages do repositório.  
Não precisa de servidor, instalação ou cadastro.

---

## Módulos do Portal (v7)

- **🏠 Menu Inicial (Hub) + Busca Rápida:** guia *"Por que exercer a cidadania na prática?"*, busca instantânea por problema (*internet/SVA, barulho, escola, SUS, banco, prefeito...*) e atalho direto para **Meus Protocolos e Prazos**.
- **🏛️ Política & Poder:** representantes federais ao vivo (Câmara e Senado), canais locais (TSE/CGU), diagnóstico da cidade (IBGE + Banco Central), e-mail em lote para parlamentares e gerador de pedidos oficiais (LAI, Ouvidoria e MP/TC) com controle de prazos e lembretes `.ics`.
- **⚖️ Direitos do Dia a Dia:** guias rápidos e gerador de reclamações fundamentadas em lei para **Consumidor & Internet (SVA/Anatel/Procon)**, **Trabalho (CLT/MPT)**, **Saúde (SUS/ANS)** e **Moradia/Serviços (Banco Central/ANEEL)**.
- **🤝 Convivência & Comunidade:** Escada da Resolução de conflitos, regras reais sobre barulho (art. 42 LCP), lixo/terreno baldio, trânsito/pedestre e gerador de avisos/mediação educada para WhatsApp, síndico ou prefeitura.
- **🎓 Educação & Universidades:** fiscalização de escolas públicas (PDDE/PNAE/Conselho Escolar), Institutos Federais e Universidades (Fala.BR/MEC/e-MEC/QEdu) e direitos em instituições privadas (Lei 9.870/99), com gerador de cobrança educacional.
- **🏥 Cuidados & Emergência:** discagem em 1 toque (190, 192, 193, 199, 188, 180, 100, 136, 1331, 151), checklist preventivo salvo no aparelho (Registrato, 2FA, Gov.br, revisão de faturas) e guia de ação rápida contra golpes do Pix (MED).
- **📢 Mural de Críticas Públicas:** estruturador de críticas regionais baseadas em fatos, com exportação em texto pronto, compartilhamento no WhatsApp e **gerador de Card PNG (1080×1080)** direto no navegador.

---

## Fontes de dados ao vivo

- **IBGE** (Localidades, Censo e Indicadores Municipais)
- **Câmara dos Deputados** (Deputados, Despesas CEAP e Proposições)
- **Senado Federal** (Senadores em exercício)
- **Banco Central do Brasil — SGS** (Selic, IPCA, Dólar PTAX, Desocupação e Dívida Bruta)

---

## Changelog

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
