---
numero: 121
titulo: "feat(site): apresentação em vídeo de 8 min 27 s como vídeo principal da home, com legendas em português e inglês"
data: "2026-12"
estado: merged
ferramentas: [astro, playwright, vitest]
soft_skills: [comunicacao-executiva, priorizacao]
prova: { publica: "https://github.com/ailowio/ailow-index/pull/58" }
verificacao: confirmado
visibilidade: [pedro]
canonical: pedro
---

A home do site pessoal deixou de ter um quadro provisório e passou a tocar a minha apresentação em vídeo (8 min 27 s, produzida na bancada de vídeo), no quadro 16:9 do topo, em português e em inglês. O vídeo tem pôster próprio e não baixa nada antes do toque; as duas legendas vêm junto, e a que aparece ligada é a do idioma da página.

O título e a duração ficam numa tarja sobre o pôster, e não numa linha acima do quadro: com a linha, os botões de contato caíam para 952 px numa tela de 390 por 844; com a tarja, ficam em 825 px, dentro da primeira tela. Na mesma revisão a frase do topo passou a dizer "da ideia à produção na indústria e no comércio", e entrou a linha de formação (Administração, MBA e a formação em engenharia de software), com os fatos do CV.

O teste no navegador confere o quadro 16:9, as duas legendas, o vídeo acima do título e zero pedido de vídeo antes do toque.
