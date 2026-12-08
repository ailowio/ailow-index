---
numero: 100
titulo: "feat(pulse): rodadas v1.1 a v1.2.2 com PIN de admin, paradas reais e abertura de marca"
data: "2026-12"
estado: merged
ferramentas: [postgres, rls, playwright, github-actions, nginx, pwa, claude-code]
soft_skills: [traducao-entre-areas, aprendizado-continuo, decisao-documentada]
prova: { privada: "histórico do repositório do Ailow Pulse de 26/11 a 01/12/2026: tags v1.1.0, v1.2.0, v1.2.1 e v1.2.2, PRs de ajuste do onboarding e ADRs 011 a 013" }
verificacao: confirmado
visibilidade: [ailow, pedro]
canonical: ailow
---

Depois da v1.0.0 vieram duas rodadas guiadas por uso em fábrica. Em 26 de novembro de 2026, a v1.1.0 trouxe o PIN do administrador master por empresa (ADR 011) e um passo do onboarding que oferece os identificadores que o broker realmente viu nas últimas 24 horas, para evitar cadastrar um gateway com identificador que nunca chega. Um teste E2E passou a rodar com o navegador no fuso da empresa, como os tablets reais, depois de uma falha causada por fuso.

Em 1º de dezembro, a v1.2.0 reuniu o que eu pedi em áudio depois de ter dados reais na tela: paradas reais com folga de chegada e retomada estável (ADR 012), uma parada por bloco, PIN do administrador e do gestor (ADR 013), abas na tela da máquina, horários em modal, resumo e filtro da planta, cartões compactos e uma abertura de marca. Fechei também uma vulnerabilidade crítica de dependência. A v1.2.1 e a v1.2.2 ajustaram a abertura e a legenda da planta, que passou a ter 4 colunas sem buraco. No meio das duas, a imagem do site parou de construir quando o Alpine publicou uma revisão nova do pacote do nginx; a correção, em PR separado, fixa a versão do pacote sem fixar a revisão.
