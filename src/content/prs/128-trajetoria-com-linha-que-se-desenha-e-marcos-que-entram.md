---
numero: 128
titulo: "feat(site): trajetória com linha que se desenha na rolagem, marcos que entram na tela e destaque do mais recente"
data: "2026-12"
estado: merged
ferramentas: [astro, playwright, vitest]
soft_skills: [decisao-documentada, honestidade-de-resultado]
prova: { publica: "https://github.com/ailowio/ailow-index/pull/58" }
verificacao: confirmado
visibilidade: [pedro]
canonical: pedro
---

A página da trajetória já tinha a linha do tempo, mas nada se mexia. Agora, enquanto a página rola, uma linha cheia se desenha por cima do trilho e a ponta dela acompanha a leitura; cada marco entra de baixo quando aparece na tela; o marco mais recente ganha o selo "Mais recente", borda e um halo que pulsa duas vezes e para; e os números com prova dentro dos marcos (27 máquinas, 48 commits) ganham destaque de dado.

Duas escolhas foram de acessibilidade. A entrada dos marcos usa um observador de visibilidade, e não a opacidade ligada à rolagem: com a rolagem, um marco parado na borda da tela ficaria meio transparente e o texto perderia contraste. E os números não contam de 0 até o valor, porque o leitor de tela leria os números intermediários. Com "reduzir movimento" ligado no sistema, nada se mexe; sem JavaScript, nenhum marco fica escondido; quem navega pelo teclado vê o marco na hora em que ele recebe o foco.

O teste no navegador confere esses três casos, a linha que vai de menos de 90% a mais de 99% da escala do topo ao fim da página e a ausência de rolagem lateral em 360 px nos dois temas. No Lighthouse de celular local, a página ficou com 1,00 em desempenho, acessibilidade e boas práticas, em português e em inglês.
