---
titulo: "SGI: financeiro, NF-e própria e conciliação bancária"
cliente: "Copel (indústria gráfica e têxtil)"
periodo: "dez/2025 a nov/2026"
status: "producao"
stack: ["React", "TypeScript", "Ant Design", "Supabase", "Postgres", "Deno", "Edge Functions", "NF-e", "Brasil NFe", "Asaas", "Base ERP", "OAuth 2.0", "Vitest", "GitHub Actions"]
evidencias: ["sgi-v1-0-0", "sgi-modulos-v2-antd", "sgi-financeiro-v2", "sgi-nfe-brasil-nfe", "sgi-cobranca-asaas-base-erp", "sgi-conta-azul-oauth-outbox", "sgi-conciliacao-c6", "sgi-integracao-bancaria-homologada", "sgi-estoque-ledger", "sgi-ci-qualidade", "sgi-modo-tablet", "sgi-central-atendimento"]
familias: ["A", "C", "D"]
resumo: "ERP próprio de uma fábrica: v1.0.0 três semanas após o primeiro commit, NF-e própria com mais de 20 Edge Functions, conciliação do extrato C6 e estoque com ledger de porta única, em produção."
---

**Em uma linha:** construí e mantenho o SGI, o ERP da Copel: primeira versão marcada em 31/12/2025, três semanas depois do primeiro commit; NF-e emitida dentro do sistema, com mais de 20 Edge Functions de integração escritas em agosto de 2026; dez módulos na v2.

## Contexto

O SGI é o sistema de gestão da Copel (indústria gráfica e têxtil), o cliente zero da Ailow. O primeiro commit é de 11/12/2025, a partir de um template do Lovable com a navegação e um painel; a v1.0.0 foi marcada em 31/12/2025. A partir de julho de 2026 o sistema passou a ser migrado módulo a módulo para a v2, em Ant Design: sete módulos migrados entre 9 e 20/10/2026, que somados aos três anteriores dão dez. Sou o dono do produto; parte do código é feita por subagentes de IA, uma tarefa por vez, e eu reviso cada uma antes da seguinte.

## Problema

Três pontos concretos:

- Emitir NF-e e cobrar dentro do próprio sistema, e não em ferramentas separadas.
- Marcar um recebimento e conferir, na hora, se o crédito existe de fato no extrato do banco.
- Estoque desalinhado antes de um inventário físico: três estoques em paralelo, saídas manuais competindo com a baixa automática e sem transformação de matéria-prima em semiacabado.

## Restrições

- Sistema em produção, usado pela operação: uma migration errada falharia em produção (isso quase aconteceu, abaixo).
- Repositório privado; a prova pública é o relato e o histórico no diário, não código aberto.
- Dado financeiro real: o desenho evita um robô em segundo plano mexendo em dinheiro.
- API do banco: o formato real da resposta só se conhece lendo o extrato de produção, em modo só leitura.

## Decisões e trade-offs

- **NF-e dentro do SGI, pela API do Brasil NFe**, com Edge Functions em Deno sobre Supabase. Troca de uma dependência de ferramenta externa por código meu para manter.
- **Conciliação no momento do recebimento, sem robô em segundo plano.** Ao marcar uma parcela como recebida pela conta C6, o sistema busca o extrato do dia e procura um crédito de mesmo valor e data, com tolerância de um dia. O nome de quem pagou fica de fora da conta, porque muitas vezes quem paga é um terceiro. Com mais de uma candidata, a pessoa escolhe; se o banco não responde, a baixa segue como antes. O custo: a conferência só acontece quando alguém registra o recebimento.
- **Ledger de porta única no estoque.** O diagnóstico mostrou que o ledger técnico estava íntegro (o saldo de cada produto batia com a soma das movimentações) e que o problema era de modelo operacional. A migration que fecha o lançamento direto na tabela só foi aplicada depois de eu conferir as 10 funções do banco que gravam no estoque. Custo declarado: quem usar o lançamento manual antigo recebe erro de permissão até o front novo ser publicado.
- **Cortar uma integração que não se pagava.** O Conta Azul foi integrado com OAuth 2.0 (03/07/2026) e fila outbox (setembro de 2026) e cortado na release 2.425.2, de 20/10/2026. Pelo meu relato, o SGI passou a andar sozinho, sem depender do sistema externo.
- **Cobrança pelo Asaas e emissão fiscal pelo Base ERP** (commits de 27/07/2026).

## Arquitetura

React com Ant Design no front, Postgres no Supabase com as regras de estoque no banco (funções que gravam no ledger), e Edge Functions em Deno para tudo que fala com o mundo: Brasil NFe, Asaas, Base ERP e a API do banco. A conciliação é uma consulta pontual disparada pela tela de recebimento, e o leitor do extrato é coberto por teste com fixture anonimizada. CI no GitHub Actions com trava que impede aumento dos erros de lint e de tipos (30/09/2026).

## O que quebrou e como corrigi

- **O extrato do banco não tinha o formato que eu supunha.** Antes de ligar a tela, li o extrato real de produção, só leitura: o valor vem sem sinal e a direção está em um campo à parte. Com o leitor como eu o tinha desenhado, recarga de celular e boleto pago entrariam como dinheiro recebido. Corrigi o leitor com base nesse extrato, anonimizado, e fixei o caso em teste.
- **Uma corrida de estado na tela de conciliação**, vinda do plano original, foi pega na revisão de cada tarefa do subagente, antes da seguinte.
- **A central de atendimento (WhatsApp e Instagram oficiais, via Chatwoot)**: o gate de segurança da última sessão achou e corrigiu um bloqueador, URLs de anexo sem checagem de esquema. O módulo segue em validação: falta o período em paralelo ao WhatsApp atual.
- **Uma migration que teria falhado em produção.** Ao aplicar o modo tablet em quatro módulos, uma migration que recria a lista de módulos permitidos não incluía um módulo que já tinha permissão. Peguei antes de aplicar e corrigi; antes do commit gravei também um backup do working tree numa ref local.
- **A integração do Conta Azul** foi construída e depois cortada (acima): o registro cobre o código, não um resultado medido.

## Resultado

- v1.0.0 em 31/12/2025, três semanas depois do primeiro commit.
- NF-e própria: mais de 20 Edge Functions de integração, em agosto de 2026; a emissão está em uso.
- Dez módulos na v2 (sete entre 9 e 20/10/2026).
- Estoque: 10 funções do banco que gravam no estoque conferidas antes de fechar o lançamento direto (24/11/2026).
- Integração direta com o banco: homologação concluída em 19/11/2026, segundo o meu relato; a conciliação automática ainda está em validação.
- Financeiro v2 em produção; indicador de uso: {{PREENCHER: indicador de uso do Financeiro v2 (o feed #61 registra o código, não o uso)}}

## Stack

React, TypeScript, Ant Design, Supabase, Postgres, Deno, Edge Functions, NF-e (Brasil NFe), Asaas, Base ERP, OAuth 2.0, Vitest, GitHub Actions.
