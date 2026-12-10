---
numero: 115
titulo: "feat(cloud): front-end do Cloud e do Pulse em React 19, Mantine 9 e Vite 8, como PWA"
data: "2026-12"
estado: merged
ferramentas: [react, typescript, vite, mantine, pwa, vitest, playwright]
soft_skills: [decisao-documentada, traducao-entre-areas]
prova: { publica: "https://github.com/ailowio/ailow-cloud/blob/v1.14.0/apps/web/package.json" }
verificacao: confirmado
visibilidade: [ailow, pedro]
canonical: ailow
---

O front do Ailow Cloud, lido no repositório aberto na v1.14.0, é React 19 e TypeScript com Vite 8, React Router 8, Mantine 9 com a tabela do mantine-datatable, ícones Tabler, dnd-kit para arrastar os módulos da tela inicial e Vitest nos testes. O Pulse usa a mesma base.

É um PWA instalável: manifesto em modo standalone e um service worker mínimo que só guarda a casca do app (a página inicial e os arquivos estáticos). Por regra de segurança, nada da API, como sessão, usuários ou empresa, passa por ele nem entra no cache. Os testes de navegador rodam com Playwright, e o ADR 013 do Cloud registra a convivência das rotas do app com as da API no mesmo proxy.
