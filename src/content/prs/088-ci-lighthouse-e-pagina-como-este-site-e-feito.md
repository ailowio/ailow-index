---
numero: 88
titulo: "ci(infra): Lighthouse no CI com orçamento de celular e página Como este site é feito"
data: "2026-11"
estado: merged
ferramentas: [astro, github-actions, playwright, vitest, claude-code]
soft_skills: [honestidade-de-resultado, decisao-documentada, comunicacao-executiva]
prova: { publica: "https://github.com/ailowio/ailow-index/pull/45" }
verificacao: confirmado
visibilidade: [ailow, pedro]
canonical: ailow
---

Em 24 de novembro de 2026 o CI deste site passou a medir o Lighthouse de 6 rotas em perfil de celular, com metas que reprovam o job: desempenho de pelo menos 0,90, acessibilidade 1, boas práticas e SEO de pelo menos 0,95, zero recurso de terceiros e o teto de peso de cada rota. Tudo roda no próprio runner, sem servidor externo nem segredo. A decisão, com as alternativas, está no ADR 009.

Na mesma versão entrou a página Como este site é feito, com os 9 portões de qualidade, cada um ligado ao job e ao arquivo que o prova, e com números lidos do repositório no build, não digitados.

Antes de confiar nos portões, provoquei falhas de propósito: um link focável escondido e um script de 180 KiB numa rota reprovaram o Lighthouse e o orçamento de peso, e foram revertidos. A rota do diário oscilou de 0,89 a 0,99 no mesmo build, por ruído de CPU. Por isso a meta vale para a melhor de 3 execuções: uma regressão real derruba as três.
