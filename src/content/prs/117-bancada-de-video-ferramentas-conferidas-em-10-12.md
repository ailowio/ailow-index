---
numero: 117
titulo: "docs(video): bancada de vídeo com ferramentas, conexões e bloqueios conferidos"
data: "2026-12"
estado: merged
ferramentas: [ffmpeg, remotion, assemblyai, heygen, runway, davinci-resolve, metricool, mcp, claude-code, cursor]
soft_skills: [honestidade-de-resultado, decisao-documentada, priorizacao]
prova: { privada: "documento de ferramentas da bancada de vídeo (checklist de pré-requisitos, lista de servidores MCP e tabela de testes de funcionamento), atualizado em 27/10/2026 e lido em 10/12/2026, com a conexão do Metricool testada em 18/11/2026; a pasta de ferramentas e os documentos de cada integração conferidos por listagem" }
verificacao: confirmado
visibilidade: [pedro]
canonical: pedro
---

A bancada local que uso para produzir os vídeos tem o estado de cada ferramenta registrado num documento próprio, com o que funciona, o que está pendente e o que falhou. Li esse documento em 10/12/2026, sem rodar as ferramentas de novo.

Funcionando segundo o registro: ffmpeg 8.1 para cortar e converter; Remotion, em projeto local de composição vertical 1080 por 1920, com um quadro de teste renderizado; AssemblyAI para transcrever, com um teste de áudio aprovado; yt-dlp para baixar referências, com o teste do YouTube aprovado; e um servidor MCP que deixa a IA ver o vídeo por quadros e transcrição. As contas de HeyGen (clone e avatar) e de Runway (geração e edição) estão ligadas por MCP com OAuth, com regra de conferir o crédito antes de gerar. O Metricool, para agendar publicações e medir, passou num teste com um story em 18/11/2026.

Com ressalva: o DaVinci Resolve está instalado, mas o controle por script a partir de fora não respondeu no teste (a edição por MCP ficou pendente), e o download de referências do Instagram falhou por falta de cookies. Outros servidores (Apify e Firecrawl) aguardam a autorização na conta. O Higgsfield saiu da configuração por ora. A voz clonada no ElevenLabs está em treino e não conta como pronta (#99).

O que isso diz sobre o meu jeito de trabalhar: cada ferramenta entra depois de um teste pequeno e um registro, e a bancada tem regras de que a IA confirme antes de gastar crédito ou publicar.
