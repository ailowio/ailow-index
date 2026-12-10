---
numero: 120
titulo: "feat(site): monograma PF no cabeçalho e no ícone do app, com idioma e tema no mesmo botão"
data: "2026-12"
estado: merged
ferramentas: [astro, playwright, vitest]
soft_skills: [comunicacao-executiva, decisao-documentada]
prova: { publica: "https://github.com/ailowio/ailow-index/pull/58" }
verificacao: confirmado
visibilidade: [pedro]
canonical: pedro
---

O nome no cabeçalho do site ganhou um monograma "PF", desenhado na mesma grade dos ícones do site (24 por 24, traço 2, ponta quadrada). O desenho mora num arquivo só: o cabeçalho usa ele e o script que gera o favicon, o ícone do iPhone e os três ícones do app também, então o ícone instalado é o mesmo que aparece no topo da página. O ícone maskable foi medido no PNG para caber inteiro na zona segura.

A bandeira do idioma passou a ficar no mesmo botão quadrado de 48 px do botão de tema, com a mesma borda, o mesmo raio e o mesmo foco, e tocar no nome leva para a home do idioma em que se está. No navegador, o teste mede os dois botões em 390 e 1440 px, nos dois temas, e exige a mesma largura, altura e topo, com tolerância de 1 px.
