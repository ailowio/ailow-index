---
numero: 85
titulo: "feat(sgi): conferência do extrato C6 ao marcar um recebimento"
data: "2026-11"
estado: merged
ferramentas: [c6-developers, react, supabase, vitest, claude-code]
soft_skills: [decisao-documentada, honestidade-de-resultado, julgamento-de-negocio]
prova: { privada: "commits do repositório do SGI de 26/11/2026 (branch de desenvolvimento): conferência do extrato ao receber a parcela, correção da conciliação e do texto do aviso; testes do leitor do extrato com fixture anonimizada" }
verificacao: confirmado
visibilidade: [ailow, pedro]
canonical: ailow
---

Em 26 de novembro de 2026 o financeiro do SGI passou a conferir o extrato do banco quando alguém marca uma parcela como recebida pela conta C6. A ideia veio do que o Asaas já faz, receber, dar baixa e conciliar sozinho, mas sem robô rodando em segundo plano: a consulta ao banco acontece uma vez, no momento em que a pessoa registra o recebimento. O sistema busca o extrato do dia, acha o crédito de mesmo valor e data e concilia a baixa com a linha real do banco.

O nome de quem pagou não entra na conta, porque muitas vezes quem paga é um terceiro. O que decide é valor e data, com tolerância de um dia. Se aparecer mais de uma candidata, a pessoa escolhe. Se o banco não responder, a baixa segue do jeito de antes.

O ponto que mais pesou foi não confiar no formato que eu tinha suposto para a resposta do banco. Antes de ligar a tela, li o extrato real de produção, só leitura, e o formato era outro: o valor vem sem sinal e a direção está num campo à parte, o que faria recarga de celular e boleto pago entrarem como dinheiro recebido. Corrigi o leitor com base nesse extrato, anonimizado, e fixei o caso em teste. Depois do primeiro uso real, o aviso de conciliação passou a citar o banco da parcela.

A parte de código foi feita por subagentes, uma tarefa por vez, cada uma com revisão antes da seguinte. A revisão pegou uma corrida de estado na tela que o plano original trazia.
