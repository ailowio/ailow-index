# Pendências para o Pedro (regra 4: onde faltou dado, nada foi inventado)

Cada `{{PREENCHER: …}}` do site e do CV aparece renderizado como o selo "pendente". A lista consolidada dos selos está ao final (gerada na QA).

## Dados que só você tem

| # | O que falta | Onde aparece | Como resolver |
|---|---|---|---|
| PD01 | Descrições das vagas da família C (PM ERP Platform no Jooble; Arco Educação, que saiu do Greenhouse) e da Tractian (System Integrations), que bloqueiam leitura automatizada | matriz `02-matriz-vagas.md`, `/para/produto` | abrir no navegador e colar os requisitos em `docs/pedro/vagas/` |
| PD03 | Números do eval do Agente SGI (a sessão de 26/11 relatou acerto de 80,4% → 98,1% em 107 perguntas e de 46% → 100% fora do roteiro) | entrada #091 do feed e case "Agentes de IA" | conferir o eval no repositório do SGI; se bater, entra na #091 por PR |
| PD02 | E-mail de contato com caixa funcionando (em 2026-11-20 o domínio não tinha MX) | CTA "e-mail" da home e do CV | confirmar o endereço; trocar o `{{PREENCHER}}` |
