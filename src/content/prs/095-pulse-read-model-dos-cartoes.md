---
numero: 95
titulo: "perf(pulse): read model dos cartões com p95 de 400 a 480 ms para 155 a 222 ms"
data: "2026-11"
estado: merged
ferramentas: [postgres, k6, playwright, claude-code]
soft_skills: [diagnostico-campo, honestidade-de-resultado]
prova: { privada: "histórico do repositório do Ailow Pulse de 26/11/2026: PRs de desempenho S12b e S12c, com os p95 medidos no título dos commits, e o estudo de capacidade com k6" }
verificacao: confirmado
visibilidade: [ailow, pedro]
canonical: ailow
---

O critério de aceite do Ailow Pulse para a leitura dos cartões das máquinas tinha meta numérica de p95. A primeira medição, em 26 de novembro de 2026, ficou entre 400 e 480 ms. Em vez de mexer na meta, fiz duas mudanças e medi de novo, cada uma num PR.

Na primeira, o worker passou a manter um read model dos cartões, lido pela API, e o p95 caiu para 191, 191 e 222 ms nos três cenários medidos. Na segunda, os dados de saída passaram a vir prontos no cartão da máquina, e o p95 ficou em 155, 142 e 159 ms. As medições estão nos títulos dos commits, e o estudo de capacidade com k6 e a projeção de disco acompanham no repositório, com uma decisão de retenção registrada em ADR.
