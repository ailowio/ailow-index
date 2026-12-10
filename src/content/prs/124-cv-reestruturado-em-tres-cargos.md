---
numero: 124
titulo: "feat(site): CV reestruturado em 3 cargos, com números, capacitações, foto nova e PDF"
data: "2026-12"
estado: merged
ferramentas: [astro, playwright, vitest]
soft_skills: [comunicacao-executiva, traducao-entre-areas, honestidade-de-resultado]
prova: { publica: "https://github.com/ailowio/ailow-index/pull/58" }
verificacao: confirmado
visibilidade: [pedro]
canonical: pedro
---

O CV do site foi reescrito a partir dos cases. A experiência ficou em 3 cargos (fundador da Ailow; automação e IA aplicada, na Copel e na Ailow; sócio-gestor da Copel), com 11 itens em problema, o que fiz e resultado, e o contexto de cada cargo. O do fundador conta que a Ailow nasceu de uma necessidade da Copel. Cada item aponta para o case e para as entradas deste diário que o provam; uma prova que não existe derruba o build.

No topo entraram 6 números, cada um ligado à evidência cuja métrica contém aquele número (o teste confere). A parte de formação passou a juntar formação, cursos e certificados: 3, 5 e 10, nos dois idiomas. A foto é nova, um quadro da entrevista da UFC, recortada sem rosto de terceiros (480 por 480 px, 22 KB).

O PDF foi regerado do mesmo conteúdo, com a foto pequena no cabeçalho e o texto em coluna única: 3 páginas no CV completo e 2 nas versões por tipo de vaga. Cada PDF carrega o hash das fontes do CV, e um PDF desatualizado reprova no teste.
