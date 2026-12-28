## Resumo
Descreva de forma objetiva o que este PR altera e qual problema resolve.

## Tipo de mudança
- [ ] Correção de bug (`fix`)
- [ ] Nova funcionalidade (`feat`)
- [ ] Atualização de dados oficiais em `data/` (`data`)
- [ ] Melhoria de UX / acessibilidade / documentação (`docs` / `style`)
- [ ] Refatoração / CI / governança (`chore` / `refactor`)

## Módulos afetados
- [ ] Menu Inicial (`home`) / Busca Global
- [ ] Política & Poder (`politica`)
- [ ] Direitos do Dia a Dia (`direitos`)
- [ ] Convivência (`convivencia`)
- [ ] Educação (`educacao`)
- [ ] Cuidados & Emergência (`cuidados`)
- [ ] Mural de Críticas (`mural`)
- [ ] Calculadoras (`calc`)
- [ ] Meus Protocolos (`protocolos`)
- [ ] Base estática (`data/`) ou Infra/CI

## Checklist obrigatório antes do merge
- [ ] Testado em servidor local (`http://localhost`) **e** aberto diretamente via `file://`.
- [ ] Testado em modo claro e modo escuro (`🌓`).
- [ ] Testado em tela mobile (largura ~375px), incluindo botão/gesto Voltar.
- [ ] Nenhum dado externo foi inserido em HTML sem `esc()` e toda URL passa por `safeUrl()`.
- [ ] Nenhuma chave existente de `localStorage` (`cid_*`) ou formato de backup `.json` foi quebrado.
- [ ] `CHANGELOG.md` atualizado na seção `[Unreleased]`.

## Evidências / Prints (se houver mudança visual)
<!-- Cole capturas de tela (desktop/mobile) ou descreva os passos de validação -->
