---
numero: 43
titulo: "feat(side): Mindpit, app de notas de voz"
data: "2026-04"
estado: open
ferramentas: [expo, supabase, n8n, typescript]
prova: { privada: "repositório local do app, primeiro commit em 27/04/2026, e documento de requisitos v2.1; package.json do app, README, lista de pendências e pastas de migrações e funções lidos em 10/12/2026" }
verificacao: confirmado
---

App mobile de notas de voz e de texto, iniciado em 27 de abril de 2026 e ainda em desenvolvimento. O repositório é um monorepo com o app em Expo SDK 55 e React Native 0.83 (roteamento por Expo Router), o banco no Supabase com RLS, migrações versionadas e duas Edge Functions: uma recebe o áudio, valida o login e repassa a transcrição a um fluxo do n8n com assinatura HMAC; outra expira os áudios com o tempo. O fluxo do n8n e o envio de notificação push depois da transcrição constam como pendentes na lista do próprio repositório.

Há documento de requisitos (v2.1) e critérios de uma fase alfa com 10 a 15 testadores, sem lançamento. O registro não afirma usuários nem transcrições em produção.
