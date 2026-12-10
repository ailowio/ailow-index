---
numero: 111
titulo: "feat(side): site de captação da JAC Planos de Saúde em Next.js, no ar na Vercel"
data: "2026-12"
estado: merged
ferramentas: [nextjs, react, typescript, tailwind, shadcn, supabase, vercel, vitest]
soft_skills: [decisao-documentada, honestidade-de-resultado]
prova: { publica: "https://jac-planos-saude.vercel.app" }
verificacao: confirmado
visibilidade: [pedro]
canonical: pedro
---

A primeira versão do site da JAC Planos de Saúde é uma plataforma de captação de leads com painel administrativo, feita em 10 de março de 2026 (as datas dos seis commits do branch principal são todas desse dia). Em 10/12/2026 o endereço publicado na Vercel respondeu HTTP 200 com a página de cotação de planos de saúde de Fortaleza.

A stack, lida no repositório: Next.js 15 com App Router, React 19, TypeScript, Tailwind 4 e componentes shadcn/ui, Supabase para autenticação e banco, Sanity como CMS, Sentry para erros e Vitest nos testes. O arquivo de deploy aponta para a Vercel.

O repositório traz também um diagnóstico de performance escrito por mim, com gargalos de LCP e CLS (imagem do topo sem dimensões, páginas dinâmicas sem cache, fontes demais) e o que já estava certo (fonte com swap, pré-carga da imagem principal, modal carregado sob demanda).

Esta entrada cobre a primeira versão. A segunda, reescrita em setembro e outubro de 2026 para rodar em servidor próprio, está na entrada seguinte do mesmo assunto (#116). Não há aqui tráfego nem resultado de captação.
