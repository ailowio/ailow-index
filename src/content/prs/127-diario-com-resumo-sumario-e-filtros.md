---
numero: 127
titulo: "feat(site): diário com resumo executivo, sumário por tema e por mês e filtros"
data: "2026-12"
estado: merged
ferramentas: [astro, playwright, vitest, adr]
soft_skills: [decisao-documentada, comunicacao-executiva]
prova: { publica: "https://github.com/ailowio/ailow-index/pull/58" }
verificacao: confirmado
visibilidade: [pedro]
canonical: pedro
---

Este diário ficou longo demais para ler de cima a baixo. Ele passou a abrir com um resumo executivo (quantas entregas, em quantos temas, de quando a quando e quantas no mês mais recente), com os números contados do próprio diário no build, e um sumário por tema e por mês. As entradas ficam em seções por mês, cada uma com o tema e a prova, e no fim há um índice de todas as entradas por tema.

Com JavaScript, filtros por tema e por período (o ano inteiro ou um mês) escondem o resto e anunciam quantas entradas ficaram; funcionam pelo teclado. Sem JavaScript os filtros não aparecem e tudo fica visível.

Eu tinha liberdade para renumerar as entradas, e decidi não fazer: o número de cada uma é o link permanente usado no CV, na stack e nos cases, e a parte do endereço que aponta a entrada (depois do #) nem chega ao servidor, então nenhum redirecionamento salvaria os links que já circularam. A organização por tema e por data resolve a leitura sem mexer neles. Na mesma mudança, os links de prova das páginas em inglês passaram a abrir o diário em inglês.
