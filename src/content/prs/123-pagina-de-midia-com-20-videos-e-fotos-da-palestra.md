---
numero: 123
titulo: "feat(site): página de mídia com 20 vídeos, sumário por categoria e fotos da palestra no Sindigráfica"
data: "2026-12"
estado: merged
ferramentas: [astro, ffmpeg, playwright, vitest]
soft_skills: [comunicacao-executiva, priorizacao]
prova: { publica: "https://github.com/ailowio/ailow-index/pull/58" }
verificacao: confirmado
visibilidade: [pedro]
canonical: pedro
---

A página de mídia do site pessoal passou a mostrar todas as peças prontas da bancada de vídeo: 20 vídeos, os 8 longos e 12 curtos, em 7 categorias (Apresentação, Na TV, Série Entrevistas, Ailow Cloud, O que eu faço?, Chão de fábrica e Palestra). No topo, um sumário com âncoras leva a cada categoria, com a contagem e a duração, e funciona sem JavaScript. Na TV, cada registro traz agora a entrevista completa: UFC (32 min 9 s), TV Cidade Record (2 min 45 s) e TV Verdes Mares (3 min 19 s).

Cada peça aparece uma vez só. O build falha se uma peça da lista de vídeos longos ou uma pasta de vídeo curto ficar fora da página, aparecer duas vezes ou se o texto citar uma peça que não existe. Vídeo vertical fica numa grade própria, nunca dentro de um quadro largo, e nenhum vídeo baixa antes do toque.

O registro da palestra no Sindigráfica ganhou 4 fotos: quadros dos vídeos gravados no evento, recortados e reduzidos (de 10 a 12 KB cada), escolhidos com a plateia só de costas e sem slide com dado. Quadros com rosto de frente ficaram de fora.
