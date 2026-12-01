# Princípios de decisão para as sessões

Vieram do mutirão de 14 a 18/11/2026 (`~/plano-issues`). Servem para as decisões de rotina, que a sessão toma sozinha e registra no PR citando o princípio (ex.: "Decisão: aviso em vez de erro, por P3"). Decisão fora destes princípios, ou cara de desfazer, é do Bruno: a sessão para antes do merge e pergunta.

## Decidir

- **P1. Resolver a classe inteira, sem enfeite.** Corrija o caso relatado e todos os casos iguais no repositório (procure antes de corrigir), com o teste ou a regra que impede a volta: não deixe o vizinho para outra sessão. Não refatore o que não tem relação com o defeito, não adicione opção "para o futuro" e não crie abstração sem 2 ou mais usos concretos. Na dúvida entre duas soluções completas, a mais simples. Em sessão de fechamento de área (seção 1A da SKILL), o caso é a área inteira.
- **P2. Decisão estrutural só quando servir a vários casos.** Se a mesma escolha aparece em várias issues (política de retry, formato de erro), resolva uma vez, documente no CLAUDE.md do repo e aplique igual nas outras.
- **P3. Falhar alto, não em silêncio.** Comportamento que hoje esconde erro (coluna vazia, linha sumida, sucesso falso) passa a avisar ou falhar. Aviso quando o resultado ainda é usável, erro quando não é.
- **P4. API pública de pacote publicado** (dataframeit, raspe, juscraper): quebra só quando se justifica (corrige comportamento errado, remove armadilha, simplifica de verdade), e é decisão do Bruno: a sessão propõe, registra no CHANGELOG em "Mudanças incompatíveis", mantém alias com `DeprecationWarning` quando custa pouco e para antes do merge.
- **P5. Limites têm default seguro e parâmetro.** Timeout, teto de retry, `Retry-After` máximo, tamanho de lote: default conservador (ex.: timeout de 60 s, `Retry-After` até 5 min) exposto como parâmetro.
- **P6. Consistência interna vence preferência.** Se dois modos ou backends fazem a mesma coisa de jeitos diferentes, alinhe ao majoritário ou ao documentado.
- **P7. Fonte única de verdade é o código.** Regras do CLAUDE.md do repo valem. No dataframeitGUI, o modelo Pydantic manda, não o JSON derivado.
- **P8. Fidelidade ao dado da fonte.** Em raspadores, só "corrija" um dado se comprovar a causa sistemática ao vivo. Senão, documente a peculiaridade.
- **P9. UI segue o padrão existente do app.** Anexe captura de tela no PR quando mudar algo visível.
- **P10. Não trocar de stack**, salvo se a issue for exatamente isso.
- **P11. Repo público sem licença recebe MIT** (com o titular do repo).
- **P12. Docs e instruções:** corrija o que está factualmente errado e verifique rodando. Não mude política nem escolha editorial.
- **P13. Épico ou guarda-chuva não vira PR.** Ataque as sub-issues; sem sub-issues, escreva um plano curto e pare.
- **P14. Dependência entre itens:** respeite a ordem; se depende de algo ainda aberto, pare e diga.
- **P15. Trabalho alheio primeiro, e sempre com crédito.** Antes de escrever código, procure PR ou branch de outra pessoa para o mesmo ponto. Se houver, aproveite (`modernize` ou `takeover`) preservando a autoria: commits originais mantidos, ou `Co-authored-by:` do autor original, e citação no PR e no CHANGELOG ("com base no #N de @autor").

## Provar

- **T1.** Todo bug ganha teste que falha antes e passa depois.
- **T2.** Rode localmente o que o CI roda (lint, typecheck, testes). Em repo privado, CI custa minutos pagos: a prova principal é local.
- **T3.** Mock verde não prova UI nem raspador: rode o app e capture a tela; em raspador, faça requisição real quando possível (o juscraper roda no Mac por causa do IP residencial).
- **T4.** Em máquina compartilhada com outras sessões, limite ferramentas de teste e build a 2 workers (`pytest -n 2`, `vitest run --maxWorkers=2`, `make -j2`) e rode a suíte completa uma vez antes do PR.

## Parar antes do merge (risco alto)

Migração de banco, RLS, triggers, auth, deploy ou infra de produção, quebra de API pública, deleção de dados, segredos, qualquer coisa com custo. A sessão deixa o PR pronto para revisão e explica o que falta decidir.

## Nunca

- Push direto na branch padrão, `--force` fora da própria branch, `--admin` ou outro bypass de proteção.
- Tocar produção: Supabase remoto, Fly, Clerk, segredos do GitHub, `supabase db push`, `fly deploy`.
- Publicar pacote (PyPI, npm), criar tag ou release.
- Ler `.env` com credenciais de produção ou gastar API paga além de chamadas de teste triviais.
- Mexer no `bdcdo/fermat`.
- Fechar issue ou PR sem evidência. Nos repos do Bruno, a sessão pode fechar issue obsoleta ou duplicada com evidência, com comentário curto. Em `jtrecenti/juscraper`, só fecha sozinha issue já resolvida na `main` por PR mergeado, com prova observada na sessão; o resto ela propõe na resposta final.
- Refazer do zero trabalho que outra pessoa já abriu, ou apagar o crédito dela (P15).
