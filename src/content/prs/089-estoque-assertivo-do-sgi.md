---
numero: 89
titulo: "feat(sgi): estoque assertivo com ledger de porta única"
data: "2026-11"
estado: merged
ferramentas: [supabase, postgres, react, vitest, claude-code]
soft_skills: [diagnostico-campo, decisao-documentada, priorizacao]
prova: { privada: "commits do repositório do SGI de 24/11/2026 (branch de desenvolvimento): estoque assertivo com ledger, produção por reconciliação, inventário e saúde; migration que fecha o lançamento direto aplicada em produção na mesma noite" }
verificacao: confirmado
visibilidade: [ailow, pedro]
canonical: ailow
---

Em 24 de novembro de 2026 o módulo de estoque do SGI estava desalinhado e eu precisava dele redondo antes do inventário físico. Pedi um diagnóstico completo das fontes de entrada, saída e estorno. O veredito foi que o ledger técnico estava íntegro: o saldo de cada produto batia com a soma das movimentações. O problema era de modelo operacional, com três estoques rodando em paralelo, saídas manuais competindo com a baixa automática e sem transformação de matéria-prima em semiacabado.

O plano virou sessões encadeadas, executadas por subagentes. O resultado, no mesmo dia: o ledger passou a ter porta única de escrita, a produção passou a dar baixa por reconciliação, e entraram uma tela de inventário e um painel de saúde. A última migration, que fecha o lançamento direto na tabela, foi aplicada em produção depois de eu conferir que as 10 funções do banco que gravam no estoque continuam funcionando com a regra nova.

Há um custo declarado: quem usar o lançamento manual antigo recebe erro de permissão até o front novo ser publicado. Falta o aceite com quem vai responder pelo estoque, a contagem física e duas semanas de acompanhamento pelo painel de saúde.
