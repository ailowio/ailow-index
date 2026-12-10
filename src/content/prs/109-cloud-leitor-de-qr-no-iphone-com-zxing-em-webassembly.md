---
numero: 109
titulo: "feat(cloud): leitor de QR da venda no iPhone com ZXing em WebAssembly (v1.14.0)"
data: "2026-12"
estado: merged
ferramentas: [react, pwa, playwright, github-actions]
soft_skills: [decisao-documentada, honestidade-de-resultado]
prova: { publica: "https://github.com/ailowio/ailow-cloud/blob/main/docs/adr/023-leitor-qr-zxing-wasm.md" }
verificacao: confirmado
status_fato: construindo
visibilidade: [ailow, pedro]
canonical: ailow
---

Em 9 de dezembro de 2026 a Nova venda do Cloud passou a ler o QR da etiqueta no iPhone. A câmera usava só o leitor nativo do navegador, que o Safari do iOS não entrega, e a venda caía na busca manual. A decisão, com as alternativas, está no ADR 023: uma biblioteca que traz o ZXing em WebAssembly, carregada só quando o leitor nativo não lê QR, e servida do próprio domínio, nunca de CDN. A primeira leitura no iPhone baixa cerca de 946 kB e depois fica em cache; sem internet na primeira vez, a tela avisa e oferece a busca.

Descartei duas alternativas por manutenção: uma biblioteca em JavaScript puro sem versão nova desde 2021 e outra que impõe o próprio controle de câmera. Escrevi o teste primeiro: um teste confere que o ZXing lê o QR das etiquetas do próprio app, e os quatro fluxos críticos (nova venda, receber compra, ponto e cancelar venda) e o leitor passaram a rodar também no WebKit, o motor do Safari, no CI.

O ADR registra que o aceite final é no iPhone real; este registro cobre a construção e os testes, não a leitura no aparelho da loja.
