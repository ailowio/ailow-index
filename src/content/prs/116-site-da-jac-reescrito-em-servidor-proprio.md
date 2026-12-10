---
numero: 116
titulo: "feat(side): site da JAC reescrito em Next.js 16, Mantine e Postgres, em servidor próprio"
data: "2026-12"
estado: merged
ferramentas: [nextjs, react, typescript, mantine, drizzle, postgres, rls, docker-swarm, traefik, pwa, vitest, zod]
soft_skills: [decisao-documentada, honestidade-de-resultado, priorizacao]
prova: { privada: "repositório privado do site da JAC, branch de desenvolvimento, conferido em 10/12/2026: package.json, README, CHANGELOG até a versão 0.37.1, documentos de deploy, arquitetura e SEO e 48 commits de 17/09 a 03/10/2026; o endereço de produção do README respondeu HTTP 200 na mesma data" }
verificacao: confirmado
visibilidade: [pedro]
canonical: pedro
---

Entre 17 de setembro e 3 de outubro de 2026 reescrevi o site da JAC Planos de Saúde para rodar na infraestrutura que eu mesmo opero, em vez da hospedagem de front-end da primeira versão (#111). São 48 commits no branch de desenvolvimento e um CHANGELOG em SemVer que chega à versão 0.37.1, de 02/10/2026.

A stack, lida no repositório: Next.js 16 com App Router, React 19, TypeScript, Mantine 9, PostgreSQL 17 com Drizzle ORM e RLS, login com Better Auth sem cadastro público (o administrador nasce por script), notificação por Web Push com chaves VAPID e PWA. O deploy é em Docker Swarm atrás do Traefik, numa VPS compartilhada, e a validação dos leads usa Zod. Os testes são em Vitest, com os de banco separados dos demais.

O produto é captar, qualificar, registrar, notificar e entregar o lead para o atendimento no WhatsApp; a venda fecha fora do site. Nas últimas versões entraram páginas de cotação em Fortaleza por operadora e tipo de plano, sitemap, JSON-LD, Meta Pixel e a medição de conversão do Google.

Em 10/12/2026 o endereço de produção declarado no README respondeu HTTP 200 com a página "Planos de Saúde em Fortaleza". Não conferi tráfego, número de leads captados nem resultado das campanhas, e o repositório não prova que o que está no ar é exatamente a versão 0.37.1.
