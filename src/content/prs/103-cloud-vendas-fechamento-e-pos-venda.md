---
numero: 103
titulo: "feat(cloud): vendas com fechamento em seções e pós-venda no WhatsApp (v1.10.0)"
data: "2026-12"
estado: merged
ferramentas: [mantine, fastify, postgres, playwright, claude-code]
soft_skills: [traducao-entre-areas, honestidade-de-resultado, priorizacao]
prova: { publica: "https://github.com/ailowio/ailow-cloud/releases/tag/v1.10.0" }
verificacao: confirmado
visibilidade: [ailow, pedro]
canonical: ailow
---

Em 1º de dezembro de 2026, em paralelo à frente de Produtos, outra sessão entregou 13 melhorias de Vendas na mesma v1.10.0: um subagente por melhoria e eu revisando cada diff. A Nova venda ganhou o teclado de PIN no padrão do Pulse, cartão com tamanho e cor no lugar do SKU, ações em uma linha com alternância entre Lista e Catálogo e aviso de falta de estoque em 5 segundos. O fechamento passou a ter seções Cliente, Desconto e Pagamento, com máscara de celular, desconto em uma linha e pagamento por forma única com divisão opcional.

No pós-venda, o comprovante de WhatsApp saiu formatado com tamanho e cor por item, pode ser reenviado pelo detalhe da venda e impresso em A4 ou térmica de 80 mm. Um teste de API prova que cancelar e refazer uma venda deixa o financeiro do dia certo: a cancelada ganha lançamento e estorno, e a nova, um lançamento.

Dois bugs foram achados no caminho. Um elemento oculto no cartão fazia a página inteira rolar, e o CI pegou antes do merge; e uma venda depois das 21h mostrava no comprovante a data do dia seguinte, corrigido para o fuso de São Paulo. Duas frentes em paralelo exigiram um acordo explícito de ordem de merge e um deploy único no fim.
