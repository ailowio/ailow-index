---
numero: 122
titulo: "feat(site): vídeos longos hospedados no próprio site, conferidos por checksum e servidos com Range"
data: "2026-12"
estado: merged
ferramentas: [docker, nginx, ffmpeg, assemblyai, github-actions, adr]
soft_skills: [decisao-documentada, julgamento-de-negocio]
prova: { publica: "https://github.com/ailowio/ailow-index/pull/58" }
verificacao: confirmado
visibilidade: [pedro]
canonical: pedro
---

Oito vídeos longos (a apresentação, o filme do Projeto Final, os três episódios da série de entrevistas e as entrevistas completas da UFC, da TV Cidade Record e da TV Verdes Mares, cerca de 68 minutos e 381,5 MB) passaram a ser servidos pelo próprio site, sem YouTube. A decisão está no ADR 011, com as alternativas descartadas: YouTube com fachada, Git LFS, o vídeo direto no git e um volume no servidor.

Os vídeos foram convertidos para 720p (H.264, com o índice no começo do arquivo para tocar antes de baixar tudo) e não entram no git: o repositório é público e o GitHub recusa arquivo acima de 100 MB. Eles ficam como anexos de uma release do próprio repositório e entram na imagem do site por uma linha com o hash SHA-256 de cada um; um arquivo trocado derruba o build da imagem. Pôster e legendas, estes sim, ficam no git. A apresentação já veio da bancada com legendas em português e inglês; as dos outros sete saíram da transcrição pela API da AssemblyAI, com uma lista de correções de nomes.

O servidor web responde a pedidos de faixa (Range), que o player usa para pular no tempo. O teste da imagem pede os 2 primeiros bytes de um dos vídeos e exige a resposta 206 com o cabeçalho Content-Range; esse job passou no CI do PR da rodada 3.
