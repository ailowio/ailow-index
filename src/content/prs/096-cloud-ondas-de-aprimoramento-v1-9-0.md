---
numero: 96
titulo: "feat(cloud): ondas de aprimoramento de voz com financeiro visível (v1.9.0)"
data: "2026-11"
estado: merged
ferramentas: [mantine, postgres, playwright, github-actions, claude-code]
soft_skills: [priorizacao, gestao-de-mudanca, traducao-entre-areas]
prova: { publica: "https://github.com/ailowio/ailow-cloud/releases/tag/v1.9.0" }
verificacao: confirmado
visibilidade: [ailow, pedro]
canonical: ailow
---

Em 24 de novembro de 2026 fechei as ondas de aprimoramento que a loja piloto do Cloud pediu por áudio no dia 23. Uma sessão orquestradora disparou as ondas, uma por vez, com PR, merge e CI verde em cada. Entraram: fundo do tema igual ao do site e avatar em azul ciano; toque longo no bloco do início; preço com stepper e selo de estoque ok, baixo ou zerado; Novo produto sem sair da Nova venda; catálogo de produtos em Lista e Catálogo com filtros de categoria e cor; conversor das planilhas do cliente para o formato do seed; teclado menor, com Continuar e Finalizar à vista quando ele abre; e financeiro visível no fechamento da venda e em N parcelas no receber.

Cada onda terminou com a suíte E2E do CI, que registrou 135 e depois 138 cenários verdes. A v1.9.0 foi publicada com a aprovação do deploy parada em mim, como a regra do repositório manda.
