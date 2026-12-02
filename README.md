# táBaratasso — site

Landing page do app táBaratasso, com foco na Nat Promo.

## Novidades (`/novidades/`)

Página pública do que mudou no app, versão por versão, a mais nova em cima. O conteúdo fica só em
`novidades/novidades.pt-BR.json`; o `novidades/index.html` é gerado.

- A cada versão que vai ao ar, ponha uma entrada no topo de `releases`: `date` no horário de Brasília, `version` = o
  commit no ar no fim do dia, `versions` = os deploys do dia, e os itens em `novo`, `melhorias` e `correcoes`, cada
  um com o texto (`t`) e o commit de onde veio (`src`). O que já está no main e ainda não foi ao ar fica em `next`.
- Escreva para quem usa o app, a partir do "Para quem usa" do CHANGELOG: sem nome de gente, de ferramenta interna ou
  de infraestrutura, e sem descrever falha de segurança.
- `node scripts/novidades.mjs` gera a página; `node scripts/novidades.mjs --check` falha se ela não estiver em dia.
- Outra língua: `novidades/novidades.<lang>.json` com os próprios `labels` vira `novidades/<lang>/index.html`.
