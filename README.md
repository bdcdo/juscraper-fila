# juscraper: fila de PRs

Quadro da fila de PRs e issues do [jtrecenti/juscraper](https://github.com/jtrecenti/juscraper), com o plano de trabalho, o cronograma e o saldo de issues abertas.

Endereço: https://brunodcdo.com.br/juscraper-fila/

## Como funciona

- `plano.json`: o plano. Fases, itens na ordem de trabalho (`ordem: null` = sai junto com o item de cima), cronograma por dia útil e o saldo previsto. É o arquivo que se edita no dia a dia.
- `coleta.js`: busca na API REST do GitHub tudo o que está aberto e tudo o que fechou desde `desde`. Roda no navegador e no Actions.
- `app.js`, `index.html`, `estilo.css`: a página.
- `scripts/retrato.mjs`: gera `dados/retrato.json`, o último retrato, que a página mostra se a API falhar.
- `.github/workflows/publicar.yml`: a cada push na `main` e uma vez por dia, às 6h, gera o retrato e publica no GitHub Pages.
- `skills/pendencias-em-sessoes/`: cópia da skill que transforma pendências e a fila de issues em sessões do T3, usada para tocar esta fila. A versão em uso fica em `~/.claude/skills/pendencias-em-sessoes`; esta cópia não se atualiza sozinha.

A página sincroniza sozinha ao abrir, ao voltar à janela depois de dez minutos e no botão Sincronizar. Sem login, a API do GitHub aceita 60 consultas por hora por IP; cada sincronização gasta umas três.

## Rodar localmente

```sh
npm run dev   # gera o retrato e serve em http://localhost:8000
```

Com `GH_TOKEN=$(gh auth token)` na frente, o retrato usa o limite autenticado da API.

## Regras da contagem

- Item do plano que fecha (PR mergeado ou fechado, issue concluída ou não planejada) conta para o plano.
- PR mergeado ou issue concluída fora do plano, depois de `corte`, conta como extra.
- O saldo é o número de issues abertas no fim de cada dia, em horário de Brasília.
- O responsável de cada item aparece na Fila, com filtro por pessoa. Vem de `responsavel` no item, se houver; senão, é o responsável do primeiro dia do cronograma que lista o item. Os nomes mostrados ficam em `pessoas` (login do GitHub para nome).
- O responsável do dia vem de `revezamento` no `plano.json`: antes de `inicio`, é `antes`; a partir dele, alterna a cada dia útil na ordem de `ordem`. Um dia do cronograma pode fixar outro com `responsavel`. Itens ligados (PR e a issue que ele fecha, PRs da mesma pilha, frente que dura vários dias) ficam com a mesma pessoa.
- A meta do dia vem de `saldo_previsto` no cronograma; depois do último dia, cai uma issue por dia útil até zerar. Dia útil é de segunda a sexta, fora os feriados listados em `feriados` no `plano.json`.
