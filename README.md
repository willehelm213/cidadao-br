# 📦 Cidadão BR

App em um único arquivo HTML (`index.html`) para consultar representantes, dados e metas, e entrar em contato com agentes políticos.

> **Objetivo:** fornecer insights políticos e canais diretos de cobrança para auxiliar no exercício político civil da população.

---

## Como usar

Basta abrir o arquivo [`index.html`](./index.html) diretamente no navegador (computador ou celular).  
Não precisa de servidor, instalação ou chave de API.

---

## Funcionalidades

- **Representantes:** informações e links dos agentes políticos e partidos.
- **Diagnóstico:** dados e links de cidades, estados e União.
- **Contato:** e-mail individual ou em lote, além de modelos de texto para LAI, Ouvidoria e Ministério Público (MP).
- **Temas:** guia de direitos, competências e metas.

---

## Fontes de dados

- **IBGE** (Instituto Brasileiro de Geografia e Estatística)
- **Câmara dos Deputados**
- **Senado Federal**
- **Banco Central do Brasil**

---

## Testes e limitações atuais

- Testes automáticos feitos com APIs simuladas.
- A carga da Câmara dos Deputados foi confirmada em uso real.
- Links novos, respostas ao vivo de IBGE, Senado e Banco Central e o envio de e-mail no celular ainda precisam de conferência em uso real (acompanhe na aba **Issues**).

---

## Roadmap (Próximas expansões)

- Incluir prefeitos e vereadores com dados do TSE.
- Expandir além da política tradicional: fiscalização de **universidades e escolas**, convivência, cobranças regionais, direitos, cuidados e educação.
- Sistema para publicar críticas e torná-las públicas.

---

## Changelog

### v6
- Metas movidas de **Diagnóstico** para **Temas**.
- **Diagnóstico** com cidade, estado e União.
- Links para governo estadual, Assembleia Legislativa, prefeitura, Câmara Municipal, TSE e STF.
- **Correção:** o e-mail em lote abria sem destinatários (falha da v5).
- Testado com APIs simuladas.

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
