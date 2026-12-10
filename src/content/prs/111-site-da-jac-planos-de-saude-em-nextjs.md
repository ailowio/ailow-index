---
numero: 111
titulo: "feat(side): site de captação e painel da JAC Planos de Saúde em Next.js"
data: "2026-12"
estado: merged
ferramentas: [nextjs, react, typescript, tailwind, shadcn, supabase, vercel, vitest]
soft_skills: [decisao-documentada, honestidade-de-resultado]
prova: { privada: "repositório privado do site da JAC conferido em 10/12/2026: package.json, README, vercel.json e documentos de performance e de integração do CMS; seis commits cujas datas divergem entre o autor e o último push do GitHub, por isso o registro usa só o ano" }
verificacao: confirmado
visibilidade: [pedro]
canonical: pedro
---

O site da JAC Planos de Saúde é uma plataforma de captação de leads com painel administrativo, entregue em 2026. A stack, lida no repositório: Next.js 15 com App Router, React 19, TypeScript, Tailwind 4 e componentes shadcn/ui, Supabase para autenticação e banco, Sanity como CMS, Sentry para erros e Vitest nos testes. O arquivo de deploy aponta para a Vercel.

O repositório traz também um diagnóstico de performance escrito por mim, com gargalos de LCP e CLS (imagem do topo sem dimensões, páginas dinâmicas sem cache, fontes demais) e o que já estava certo (fonte com swap, pré-carga da imagem principal, modal carregado sob demanda).

O registro cobre a construção; não traz tráfego nem resultado de captação, e não conferi o endereço publicado.
