---
numero: 92
titulo: "feat(sgi): Produção Têxtil 2.0 com paridade do PCP"
data: "2026-11"
estado: merged
ferramentas: [ant-design, react, supabase, vitest, claude-code]
soft_skills: [traducao-entre-areas, gestao-de-mudanca, discovery]
prova: { privada: "commits do repositório do SGI de 25/11/2026 (branch de desenvolvimento): paridade com a v1 do PCP na Produção Têxtil 2.0 e correção do Voltar do tablet; guia de uso escrito na sessão de 26/11" }
verificacao: confirmado
visibilidade: [ailow, pedro]
canonical: ailow
---

A Produção Têxtil 2.0 existia, mas quem planeja a produção continuava no módulo antigo. Em 25 de novembro de 2026 analisei tudo o que ele fazia no mês anterior e levei para a v2 o que faltava: busca, painel do pedido e demandas de estoque, com alocar e fracionar. Junto saiu uma correção do Voltar no tablet, em que fechar um modal logo depois de abri-lo não funcionava por uma corrida no histórico do navegador.

Como a pessoa que usa o módulo não ia ler documentação técnica, escrevi um guia de uso comparando, tarefa por tarefa, o que ela faz hoje com onde está na versão nova, com o desenho do caminho de um item e os nomes dos botões tirados das telas. O guia aponta o que não existe na v2 e o que fazer no lugar, e termina propondo que ela use só a v2 durante uma manhã e me diga o que faltou. Duas equivalências ali foram suposição minha e ficaram marcadas para conferência.
