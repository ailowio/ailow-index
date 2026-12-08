---
numero: 104
titulo: "feat(cloud): rodada geral de 48 melhorias com compras, clientes e horário comercial (v1.13.0)"
data: "2026-12"
estado: merged
ferramentas: [mantine, fastify, postgres, openapi, playwright, github-actions, gitleaks, claude-code]
soft_skills: [priorizacao, decisao-documentada, honestidade-de-resultado]
prova: { publica: "https://github.com/ailowio/ailow-cloud/releases/tag/v1.13.0" }
verificacao: confirmado
visibilidade: [ailow, pedro]
canonical: ailow
---

Em 2 de dezembro de 2026 organizei, numa conversa só, os pedidos de áudio misturados de todos os módulos do Cloud num prompt único e executei por módulo, com no máximo dois subagentes de cada vez, para não misturar código. Foram 48 itens, publicados nas versões 1.11.0, 1.12.0, 1.12.1 e 1.13.0, cada fecho com CHANGELOG e diário.

Entraram: Compras com Catálogo e Lista, rascunho do pedido, mensagem descritiva ao fornecedor, Confira e salve editável e recebimento que redivide parcelas; Clientes com CPF, aniversário e endereço num bloco colapsado, CPF mascarado e botão Buscar CEP pelo ViaCEP; horário comercial da empresa por dia da semana (ADR 022) e aviso de ponto em Pessoas; barra Catálogo, Lista e Filtros igual em Nova venda e Produtos.

Na entrega apareceram três problemas. A migration de Clientes tinha data anterior à do horário comercial que já estava em produção, então o deploy falharia: renomeei. O scan de segredos acusou um valor fictício de teste; registrei a exceção, com data de revisão. E uma queda de cerca de uma hora do GitHub Actions impediu que o PR do CHANGELOG disparasse o CI, que substituí por outro que passou inteiro antes do deploy.
