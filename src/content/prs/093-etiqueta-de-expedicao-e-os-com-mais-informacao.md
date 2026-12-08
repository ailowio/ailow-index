---
numero: 93
titulo: "feat(sgi): etiqueta de expedição e O.S. com mais informação"
data: "2026-11"
estado: merged
ferramentas: [react, supabase, nfe, vitest, claude-code]
soft_skills: [traducao-entre-areas, honestidade-de-resultado]
prova: { privada: "commits do repositório do SGI de 27/11/2026 (branch de desenvolvimento): etiqueta de expedição, endereço e telefone na O.S. e observação do pedido na NF-e" }
verificacao: confirmado
visibilidade: [ailow, pedro]
canonical: ailow
---

Em 27 de novembro de 2026 fechei uma lista de pendências vinda da operação de expedição. A etiqueta passou a trazer o número da NF-e em destaque, o nome do cliente maior (de 12,5 para 16 pt), uma linha por item com a quantidade e a observação do pedido, até 3 linhas. Para tudo caber nos 10 por 15 cm no pior caso, com nome longo, 5 itens e observação longa, o QR code diminuiu de 28 para 18 mm. A O.S. do pedido ganhou endereço e telefone do cliente para facilitar a logística, e a observação do pedido passou a sair nas informações complementares da NF-e.

Dois itens ficaram de fora do que dá para afirmar. O deploy da função da NF-e travou porque o Docker não respondia, e deixei um parâmetro opcional no script de deploy para empacotar pela API; a mudança na NF-e só vale depois desse deploy. E a falha ao criar uma venda de saco continuou sem correção, porque sem a mensagem de erro não achei a causa.
