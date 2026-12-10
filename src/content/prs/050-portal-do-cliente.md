---
numero: 50
titulo: "feat(sgi): portal do cliente"
data: "2026-06"
estado: merged
ferramentas: [react, vite, typescript, tailwind, supabase, netlify]
prova: { privada: "repositório privado do portal, primeiro commit em 03/06/2026 e v1.0.0 em 23/06/2026; package.json, configuração de deploy, pastas de documentação e de funções lidos em 10/12/2026" }
verificacao: confirmado
---

Portal do cliente iniciado em 3 de junho de 2026, com a versão 1.0.0 marcada em 23 de junho (seis commits). O documento de requisitos v2.0 define o login por CNPJ, o acesso de leitura ao banco do SGI só por views seguras com RLS e a consulta de pedidos com status simplificados para o cliente.

A stack, lida no repositório: React 18 e Vite com TypeScript, Tailwind e componentes Radix no estilo shadcn/ui, React Router, TanStack Query, React Hook Form com Zod e Supabase. A cotação passa por uma função serverless da Netlify, e há configuração de deploy na Netlify. As pastas de testes (E2E e integração) existem, mas estavam vazias na leitura; o registro não afirma testes automatizados nem uso por clientes.
