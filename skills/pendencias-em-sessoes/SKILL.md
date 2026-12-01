---
name: pendencias-em-sessoes
description: Transforma trabalho pendente em sessões do T3 que corrigem, abrem PR e mesclam, sempre com o ok do usuário antes de abrir. Dois pontos de partida, (a) fim de tarefa, com os erros e melhorias notados e deixados fora do escopo, e (b) mutirão, com a fila de issues e PRs abertos de um ou vários repos, tratada em lotes. Abrir issue é o plano B. Use ao terminar uma tarefa de código tendo notado bugs, inconsistências ou pontos "fora do escopo", quando o usuário pedir "abre sessões/PRs para corrigir isso", "em vez de issue, abre PR", "desdobra isso em sessões", e quando pedir um mutirão, limpar a fila de issues, gastar cota antes de um prazo ou retomar um mutirão.
---

# Pendências em sessões

O uso típico: o usuário pega uma issue ou um PR antigo para o dia, e o que a sessão nota ao trabalhar nele vira sessões novas, que por sua vez notam outras coisas. Essa cascata é bem-vinda: é como a biblioteca melhora aos poucos. Você propõe, o usuário escolhe o que abrir, e só então as sessões nascem.

O que esta skill cuida é de a cascata render: cada sessão deve deixar uma parte da biblioteca **acabada**, não um remendo que gera o próximo.

**Antes de concluir uma sessão, siga a regra global de conclusão no T3 em `~/.agents/AGENTS.md`.** Ela vale também quando o briefing que abriu a sessão manda concluir logo após o merge.

## O que deu errado no juscraper (26 a 29/11/2026)

Medido no banco do T3. As regras abaixo existem para que não volte.
- **Formiguinha.** Grande parte das sessões vinha da revisão e da simplificação do PR anterior ("isto se repete em 6 lugares, dá para um helper"). Cada helper gerava outra revisão, que achava outra repetição. A paginação passou por uns 20 PRs seguidos, cada um abrindo o próximo, mesmo depois de uma sessão "solução definitiva". Cada PR paga um custo fixo alto (worktree, ambiente, revisão com vários subagentes, CI, merge da main), e 135 PRs em 3 dias é muito custo fixo para pouco avanço por PR.
- **Sessões sobrepostas.** Várias sessões da mesma área rodavam ao mesmo tempo nos mesmos arquivos (ex.: três de paginação abertas no mesmo minuto em 29/11), com rebase e conflito entre elas.
- **Sumiço.** O roteiro mandava a sessão se **arquivar** depois do merge. Sessão arquivada some da lista e da busca do T3: 97 sumiram. O certo é **concluir** (`settle`).

## Pontos de partida

**A. Fim de tarefa.** No fim da tarefa principal, depois de entregá-la (merge feito ou PR pronto para revisão), levante o que você notou e não corrigiu (seção 1A). Não interrompa a tarefa principal: anote durante o trabalho e trate no fim. Se nada ficou pendente, não rode a skill nem comente sobre ela. Vale também para sessões abertas por esta skill.

**B. Mutirão.** Quando o usuário pedir para atacar a fila de um ou vários repos (seção 1B). É o mesmo fluxo, em lotes.

Daí em diante, os dois seguem as seções 2 a 6.

## 1A. Levantar as pendências da tarefa

Liste o que você notou e não corrigiu:
- bugs e comportamentos incorretos;
- inconsistências entre código, schema, documentação e testes;
- pontos que a issue ou o PR de origem marcaram como "fora do escopo";
- melhorias de qualidade do código ou da biblioteca com evidência concreta (amostra, teste, contagem, trecho de código).

Deixe de fora preferências de estilo e suspeitas sem evidência. Suspeita relevante entra como "a investigar", dito assim.

**Achados da revisão e da simplificação do seu PR não viram pendência.** O que o code-review e o simplify acharem sobre o diff se resolve no próprio PR, antes do merge. Só vira pendência o que estiver fora da área do PR.

Registre a evidência de cada pendência (arquivo:linha, número, amostra, link) enquanto ainda está no contexto: quem vai corrigir é uma sessão nova, que não viu esta conversa.

**Pensar por área, não por item.** Antes de propor, junte as pendências por área (um módulo, uma família de raspadores, um tipo de teste, um aspecto como paginação ou datas) e pergunte para cada área: o que falta para ela ficar acabada? A proposta é uma sessão por área que resolve a área inteira: todos os casos iguais no repositório, não só os pontos que você viu, a causa comum antes dos sintomas, e o teste ou a regra que impede a volta. Uma sessão maior que acaba a área vale mais que três pequenas, em sequência, que vão descobrindo o vizinho.

**Área em espiral: fechamento.** Conte os PRs da mesma área mesclados nos últimos 7 dias (`gh pr list --state merged --search "<área> merged:>=<data>"`). Com 2 ou mais, a área está em espiral. Proponha uma sessão de fechamento da área, que:
1. levanta todos os casos da área no repositório;
2. escreve o estado-alvo e a definição de pronto da área, em lista conferível, num lugar que as próximas sessões leiam (a seção da área no CONTRIBUTING ou na documentação de desenvolvimento do repositório);
3. implementa tudo num PR, ou numa série curta declarada no início e tocada pela mesma sessão;
4. entrega a guarda (teste, gate AST, regra no CONTRIBUTING) que impede a volta;
5. registra o que sobrou e não vale a pena como limite conhecido na mesma seção;
6. para antes de implementar e mostra o estado-alvo se ele mudar API pública ou exigir decisão do usuário.

Área com definição de pronto já escrita e cumprida está fechada: só proponha sessão nela para bug, ou para mudar a definição de pronto (decisão do usuário). É isso que faz a cascata terminar.

## 1B. Montar a fila do mutirão

1. **Escopo.** Pergunte (ou use o que o usuário disse) quais repos entram. Liste issues e PRs abertos de cada um (`gh issue list`, `gh pr list`, incluindo orgs). Repos sempre fora: `bdcdo/fermat`.
2. **Triagem.** Leia cada item (com os comentários) o suficiente para dar um destino:
   - **sessão**: um agente resolve (bug, teste, doc, config, feature pequena e bem definida, PR existente a revisar e mesclar com `modernize`);
   - **fechamento de área**: vários itens da mesma área (seção 1A);
   - **sessão que para antes do merge**: risco alto ou decisão do usuário prevista (ver [PRINCIPIOS.md](PRINCIPIOS.md), "Parar antes do merge");
   - **fechar**: obsoleta ou duplicada, com a evidência. Feche sem esperar o ok só quando o objetivo do item já entrou por outro PR mesclado e houver evidência observada (o PR que resolveu, mais o código na `main` ou um teste ou integração passando); nos demais casos (obsoleto por julgamento, valor que só ele tem, direção em disputa), só proponha. Regra de fechamento abaixo, em **Fechar item superado**;
   - **precisa de você**: depende de credencial, escopo `workflow` do token, política ou decisão que nenhum agente toma (dê o comando pronto quando houver);
   - **fora**: épico sem sub-issues, ideia vaga, coisa que o usuário não quer agora.
3. **Ordem.** Fundação do repo primeiro, se faltar (CLAUDE.md com comandos verificados, pre-commit, CI enxuto), depois PRs existentes, depois issues, das mais simples às que pedem decisão. Respeite dependências entre itens.
4. **Lote.** Proponha só o primeiro lote, de tamanho que caiba na máquina e na atenção do usuário (padrão: até 6 sessões; no Mac de 8 GB, no máximo 4 rodando ao mesmo tempo). Mostre também, em tabela curta, o resto da fila já triada.

**Fechar item superado.** Issue ou PR cujo objetivo já entrou por outro PR mesclado se fecha sem esperar o ok do usuário, desde que haja evidência observada na sessão: o número do PR que resolveu e o código na `main`, ou um teste ou integração passando. Feche com um comentário curto que cite o PR e a evidência, registre em `~/plano-issues/FECHADAS.md` e siga. Com dúvida real (algo que só o item tem, direção em disputa, trabalho de outra pessoa sem nada mesclado), só proponha o fechamento. Motivo: em 14/11/2026 o usuário disse que a sessão do PR #474 do juscraper, superado pelo #476, "não tinha nem por que ter parado pra me esperar".

Títulos das sessões do mutirão começam com `[mutirão]` (ex.: `[mutirão] raspe#42 timeout CNJ`), para achá-las depois com `t3_thread_list` (`titleContains: "[mutirão]"`).

O primeiro mutirão (14 a 18/11/2026, autônomo, com orquestrador agendado) está em `~/plano-issues`, branch `estado`, e versões antigas desta skill em `~/.claude/skills-arquivadas/`. Use como consulta, não como modelo de fluxo.

## 2. Evitar duplicata e sobreposição

Antes de propor, procure issues e PRs abertos sobre o mesmo ponto (`gh issue list --search`, `gh pr list --search`) e sessões abertas no projeto (`t3_thread_list`, status `running`, `waiting`, `idle` não concluídas).
- Já há PR aberto: não proponha sessão nova para o ponto; proponha, se fizer sentido, uma sessão que revise esse PR (`modernize`) com crédito ao autor.
- Já há issue aberta: a sessão a corrige e fecha (`Closes #n` no PR).
- Issue relacionada que não será fechada: cite-a no briefing.
- **Já há sessão aberta na mesma área**, ainda sem merge: não abra outra em paralelo. Proponha mandar o ponto para ela (`t3_thread_send`, com a evidência, pedindo que entre no mesmo PR se couber no escopo) ou abrir a nova só depois do merge dela, com `baseRef` atualizado. Duas sessões nos mesmos arquivos ao mesmo tempo custam rebase, conflito e revisão em dobro.

## 3. Agrupar em sessões

Uma sessão gera um PR (ou a série curta de um fechamento de área), e cada PR deve ser revisável sozinho. Prefira menos sessões, maiores e completas.
- **Mesma sessão:** pontos na mesma área ou com causa comum. O briefing pede que a sessão resolva a área inteira, não só os pontos listados.
- **PRs separados:** só quando um ponto exige evidência nova (captura ao vivo, amostra real), uma decisão de design ou mudança de API pública. Assim a decisão difícil não trava o resto.
- Sessões em áreas vizinhas que tocam o mesmo arquivo: avise as duas no briefing para atualizarem a branch com a principal antes de concluir.

## 4. Propor e pedir o ok

Se o usuário ainda precisa decidir, coloque na **resposta final do turno** o resultado da tarefa principal, se houver, seguido da proposta completa e do pedido de autorização. Assim ele pode ler tudo e responder na mesma conversa. Numere as sessões para que ele possa escolher pelo número. Para cada sessão, inclua:
- título;
- a área e o que fica acabado nela quando o PR mesclar, com a evidência dos pontos;
- decisões em aberto, com a sua recomendação;
- risco ou dependência (sessão aberta na mesma área, quebra de API, teste ao vivo);
- se para antes do merge para o usuário decidir algo (senão, segue o fluxo padrão até mesclar e concluir).

No mutirão, inclua também os itens triados como **fechar** (com a evidência) e **precisa de você**.

Feche a resposta com as opções de abrir todas, abrir só as escolhidas (pelos números), abrir issues ou deixar para depois. Termine o turno com a sessão atual **ativa, aguardando a decisão**. Nesse turno, não chame `t3_thread_organize` com `settle` ou `archive`. O T3 aplica `settle` ao fim do turno, mesmo que a resposta final ainda esteja pedindo o ok.

Na próxima mensagem do usuário, retome a proposta já registrada. Siga a seção 5 para as sessões autorizadas ou a seção 7 se o usuário escolher issues. Se ele adiar a decisão, mantenha a sessão ativa para retomar a proposta na mesma conversa. Uma autorização explícita já dada ("abre já as sessões") permite seguir direto e vale apenas para o lote em questão.

## 5. Abrir as sessões (com o ok)

No T3, `t3_thread_launch`, uma chamada por sessão (carregue a ferramenta se estiver adiada).
- `projectId`: o projeto do repositório (`t3_project_list`, pelo `repositoryIdentity`; sem projeto, pergunte ao usuário).
- `workspaceStrategy`: `{type: "worktree", baseRef: "origin/<branch padrão>", startFromOrigin: true}`. Se a sessão depender de commits ainda não publicados, base local. Sessão de PR existente: `type: "root"`, e o `modernize` cuida da worktree.
- `title`: curto, com a área no início (ex.: `eSAJ cjsg: ementa N/A`; no mutirão, com `[mutirão]`; fechamento: `<área>: fechamento`).
- Modelo e modos: herde os seus, salvo pedido do usuário.

O `message` é o único contexto da sessão. Roteiro:

```
## Contexto
De onde veio o ponto (issue/PR de origem com link e o que foi feito lá, ou "mutirão de <data>").

## Problema
O que está errado ou o que melhora, com a evidência: arquivo:linha, amostras, números, links.

## Escopo
A área e o que fica acabado nela: os pontos listados e todos os casos iguais no repositório
(procure antes de corrigir), com o teste ou a regra que impede a volta. O que fica de fora, e
com qual outra sessão fica, se houver. Se a área tiver definição de pronto escrita, siga-a.
[Fechamento de área: levantar todos os casos, escrever o estado-alvo e a definição de pronto
na seção da área no CONTRIBUTING, implementar tudo, entregar a guarda e registrar o que sobrar
como limite conhecido.]

## Decisões
Decisões já tomadas pelo usuário. Decisões em aberto, com a recomendação e as alternativas.
Decisões de rotina: siga ~/.claude/skills/pendencias-em-sessoes/PRINCIPIOS.md e cite no PR o
princípio usado. Decisão fora deles, ou cara de desfazer, é do usuário.

## Como verificar
Testes que precisam passar ou ser criados (bug ganha teste que falha antes e passa depois),
amostras reais, gates do repositório (siga o CLAUDE.md/AGENTS.md do repositório).

## Entrega
Fluxo: implementar, revisar (code-review), simplificar (simplify) e mesclar. Abrir PR que fecha a
issue relacionada, se houver; corrigir no próprio PR o que a revisão e a simplificação acharem
sobre o diff (isso não vira pendência nem sessão nova); esperar o CI no mesmo turno e mesclar
com o comando do CLAUDE.md/AGENTS.md do repositório.
Parar antes do merge, com o PR pronto para revisão, se: o risco for alto (ver PRINCIPIOS.md),
encontrar um problema grande (regressão, teste ao vivo que falha, conflito que muda o que foi
feito, escopo muito maior que o previsto) ou precisar de uma decisão do usuário. Nesse caso,
explicar o bloqueio e a decisão que falta, e não concluir a sessão.
Ao terminar, se tiver notado outros problemas fora da área deste PR, use a skill
pendencias-em-sessoes (ponto de partida A). Para concluir a sessão, siga a seção
"Conclusão de sessões no T3" do ~/.agents/AGENTS.md. Se a entrega pedir uma decisão,
coloque a proposta completa na resposta final e mantenha a sessão ativa para o usuário
responder. Quando a entrega estiver completa e as decisões resolvidas, use `settle`
para concluir a sessão e preservá-la na lista.
```

Para PR existente, troque Problema/Escopo por: "Rode `modernize` no PR #n de <repo>. CLOSE porque o objetivo já entrou por outro PR mesclado, com evidência observada: feche com um comentário curto que cite o PR e a evidência, registre em `~/plano-issues/FECHADAS.md` e siga, sem esperar o ok. CLOSE por outro motivo, ou com dúvida real: proponha o fechamento na resposta final, sem fechar. MODERNIZE: rebase, testes, code-review, simplify, merge pelo fluxo acima. REWORK: `takeover` num PR novo, preservando a autoria."

Depois de abrir, responda com o `link` de cada sessão (exatamente como a ferramenta devolveu) e uma linha sobre o que cada uma faz.

Fora do T3 (sem `t3_thread_launch`), diga que não dá para abrir sessões aqui e ofereça o plano B ou a correção nesta mesma sessão, um ponto por PR.

## 6. Acompanhar o mutirão e propor o próximo lote

Só no ponto de partida B, e só quando o usuário voltar a pedir ("como está o mutirão?", "próximo lote"); não agende rodadas sozinho.
1. Leia as sessões `[mutirão]` (`t3_thread_list` com `titleContains`, inclusive `settled: true`; `t3_thread_read` nas terminadas) e os PRs delas.
2. Relate em poucas linhas: mescladas, paradas esperando decisão do usuário (com a decisão que falta, numa linha cada), ainda rodando, e canceladas ou com falha (reinício do servidor do T3 também cancela sessões; diga quais retomar).
3. Recolha o que as sessões deixaram como pendência nas respostas finais e junte à fila restante, agrupando por área.
4. Proponha o próximo lote pela seção 4.

Quando a fila acabar ou o usuário encerrar, entregue a lista final: o que foi mesclado e fechado, o que espera por ele (pronta para o Todoist, se ele quiser) e a fila restante já triada.

## 7. Plano B: issues

Se o usuário escolher issues, abra uma issue por sessão proposta, no idioma e formato do repositório, reaproveitando o roteiro (contexto, problema com evidência, escopo, decisões em aberto, como verificar). Confira duplicatas antes e, se `link_issue` existir, vincule cada issue à conversa.

Se o usuário dispensar sessões e issues, registre a decisão na resposta final. Se ele preferir decidir depois, mantenha a proposta na conversa e a sessão ativa, conforme a seção 4.
