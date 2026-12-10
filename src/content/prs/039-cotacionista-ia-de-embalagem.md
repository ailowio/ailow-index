---
numero: 39
titulo: "feat(ia): cotacionista de embalagem com modelo de ML"
data: "2026-03"
estado: merged
ferramentas: [python, xgboost, supabase, deno, vite]
prova: { privada: "repositório privado do cotacionista, primeiro commit em 12/03/2026; README, plano de implementação e pastas de scripts, migrações e função lidos em 10/12/2026" }
verificacao: confirmado
---

Protótipo de cotação de embalagem (sacolas) com histórico de cerca de 120 mil linhas extraídas de planilha, em março de 2026. O repositório traz um parser em Python que normaliza as cotações antigas, um esquema no Supabase, uma Edge Function em Deno com o cálculo para várias quantidades, um front mínimo em Vite e um script de análise com XGBoost com relatório de benchmark. O registro não afirma uso em produção.
