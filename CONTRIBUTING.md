# Contribuindo com o Cidadão BR

Obrigado pelo interesse em melhorar o **Cidadão BR**. Este projeto existe para ser simples, leve, auditável e acessível a qualquer pessoa — inclusive rodando offline ou direto do celular.

## 1. Pré-requisitos e Setup Local
Não há etapa de build obrigatória. Para rodar localmente:

```bash
git clone [https://github.com/willehelm213/cidadao-br.git](https://github.com/willehelm213/cidadao-br.git)
cd cidadao-br

# Opção 1: Python
python3 -m http.server 8080

# Opção 2: Node.js
npx serve .

Acesse http://localhost:8080. Também teste abrindo index.html diretamente pelo explorador de arquivos (file://) para validar o fallback de data/.
