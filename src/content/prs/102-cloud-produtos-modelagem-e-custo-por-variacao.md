---
numero: 102
titulo: "feat(cloud): produtos com modelagem como eixo e custo por variação (v1.10.0)"
data: "2026-12"
estado: merged
ferramentas: [mantine, fastify, postgres, zod, adr, playwright, claude-code]
soft_skills: [decisao-documentada, traducao-entre-areas, discovery]
prova: { publica: "https://github.com/ailowio/ailow-cloud/releases/tag/v1.10.0" }
verificacao: confirmado
visibilidade: [ailow, pedro]
canonical: ailow
---

Em 1º de dezembro de 2026 transformei um áudio com 16 pedidos sobre Produtos em plano orquestrado e entreguei todos na v1.10.0. A mudança estrutural foi decidida em ADR: modelagem, como Slim e Plus, virou um eixo da grade ligado só às categorias que a usam, e o custo passou a poder ser por variação. Na API entraram também a tabela de medidas por tamanho da empresa e um código curto para valores de eixo de nome longo, que sai na etiqueta.

No app: filtros de categoria e cor em listas próprias em vez do seletor do celular; botão Gerenciar produtos com Categorias, Tamanhos, Cores, Eixos e Medidas; ações do detalhe no topo e um seletor de variação com busca, porque o aviso de toque na variação aparecia fora da tela em produtos com 128 variações; assistente de novo produto com rascunho salvo no aparelho a cada linha, markup padrão e passo de estoque explicado.

Houve um desvio no caminho: o catálogo da venda carregava só as primeiras 200 peças, o que faria uma loja maior perder categorias. Os testes da outra frente expuseram isso e as duas sessões corrigiram o mesmo problema.
