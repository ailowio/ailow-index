// Colheita do portfólio (skill atualizar-portfolio): as funções puras que leem as conversas do Cursor e do
// Claude Code e mascaram o texto antes de ele ir para `.private/colheita/`. O digest é a única coisa que o agente
// lê; se a máscara falhar, telefone, segredo ou id vazam para o contexto da IA e, de lá, para uma proposta.
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  caminhosDasFerramentas,
  dataCursor,
  lerClaude,
  lerCursor,
  linhasDoDiarioDePosts,
  mascarar,
  raizGit,
} from "../scripts/colheita-lib.mjs";

const DESDE = new Date("2026-12-10T18:13:37Z");

// Segredos fictícios montados em tempo de execução: um literal com cara de token reprova o gitleaks do CI (SEC-05).
const SK = ["sk", "proj", "AbCdEf0123456789XyZ"].join("-");
const GHP = `${"gh"}p_${"0123456789abcdef".repeat(2)}abcd`;

describe("mascarar", () => {
  it.each([
    ["e-mail", "fale com joao.silva@empresa.com.br amanhã", "joao.silva@empresa.com.br"],
    ["celular com DDD", "liga no (85) 98765-4321", "98765-4321"],
    ["celular internacional", "número +55 85 98765 4321 no chatwoot", "98765 4321"],
    ["sequência longa de dígitos", "id do app 1234567890123456", "1234567890123456"],
    ["IPv4", "a VPS 203.0.113.45 respondeu", "203.0.113.45"],
    ["JWT", "token eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.abcDEF123_-x", "eyJhbGciOiJIUzI1NiJ9"],
    ["chave sk-", `OPENAI ${SK}`, SK],
    ["token do GitHub", GHP, GHP.slice(0, 20)],
    ["projeto Supabase", "https://abcdefghijklmnopqrst.supabase.co/rest/v1", "abcdefghijklmnopqrst"],
    ["senha atribuída", "POSTGRES_PASSWORD=Sup3rS3cr3t!", "Sup3rS3cr3t!"],
    ["senha em texto", "a senha: minhaSenha123 do painel", "minhaSenha123"],
    ["Bearer", "Authorization: Bearer abc.DEF-123_xyz", "abc.DEF-123_xyz"],
  ])("tira %s", (_nome, texto, segredo) => {
    expect(mascarar(texto)).not.toContain(segredo);
  });

  it("preserva datas, versões e números curtos (o que vira fato no site)", () => {
    const texto = "Em 10/12/2026 saiu a v1.22.1 com p95 de 155 ms e 48 melhorias; vídeo de 2:41.";
    expect(mascarar(texto)).toBe(texto);
  });

  it("é idempotente", () => {
    const uma = mascarar("ligue (85) 98765-4321 ou x@y.com");
    expect(mascarar(uma)).toBe(uma);
  });
});

describe("dataCursor", () => {
  it("lê o carimbo que o Cursor põe na pergunta, com o fuso", () => {
    const d = dataCursor("<timestamp>Thursday, Dec 10, 2026, 3:09 PM (UTC-3)</timestamp>\n<user_query>oi</user_query>");
    expect(d?.toISOString()).toBe("2026-12-10T18:09:00.000Z");
  });

  it("meia-noite e meio-dia em 12 h", () => {
    expect(dataCursor("<timestamp>Friday, Dec 11, 2026, 12:05 AM (UTC-3)</timestamp>")?.toISOString()).toBe(
      "2026-12-11T03:05:00.000Z",
    );
    expect(dataCursor("<timestamp>Friday, Dec 11, 2026, 12:05 PM (UTC-3)</timestamp>")?.toISOString()).toBe(
      "2026-12-11T15:05:00.000Z",
    );
  });

  it("sem carimbo devolve null", () => {
    expect(dataCursor("<user_query>sem data</user_query>")).toBeNull();
  });
});

const linhaCursorUser = (quando: string, texto: string) =>
  JSON.stringify({
    role: "user",
    message: { content: [{ type: "text", text: `<timestamp>${quando}</timestamp>\n<user_query>\n${texto}\n</user_query>` }] },
  });
const linhaCursorAssistant = (texto: string, path?: string) =>
  JSON.stringify({
    role: "assistant",
    message: {
      content: [
        { type: "text", text: texto },
        ...(path ? [{ type: "tool_use", name: "Read", input: { path } }] : []),
      ],
    },
  });

describe("lerCursor", () => {
  it("fica só com os turnos a partir de `desde` e mascara", () => {
    const linhas = [
      linhaCursorUser("Thursday, Dec 10, 2026, 2:00 PM (UTC-3)", "pergunta antiga"),
      linhaCursorAssistant("resposta antiga"),
      linhaCursorUser("Thursday, Dec 10, 2026, 4:00 PM (UTC-3)", "publiquei o vídeo, meu cel (85) 98765-4321"),
      linhaCursorAssistant("Feito: vídeo no ar.", "d:\\apps\\ailow-index\\README.md"),
    ];
    const s = lerCursor(linhas, DESDE);
    expect(s.turnos.map((t) => t.papel)).toEqual(["user", "assistant"]);
    expect(s.turnos[0].texto).toContain("publiquei o vídeo");
    expect(s.turnos[0].texto).not.toContain("98765-4321");
    expect(s.turnos[1].texto).toBe("Feito: vídeo no ar.");
    expect(s.caminhos).toContain("d:\\apps\\ailow-index\\README.md");
  });

  it("ignora linha quebrada sem derrubar a leitura", () => {
    const s = lerCursor(["{quebrada", linhaCursorUser("Thursday, Dec 10, 2026, 4:00 PM (UTC-3)", "ok")], DESDE);
    expect(s.turnos).toHaveLength(1);
  });
});

const linhaClaude = (o: Record<string, unknown>) => JSON.stringify(o);

describe("lerClaude", () => {
  it("filtra por timestamp, descarta ruído e resultado de ferramenta", () => {
    const linhas = [
      linhaClaude({ type: "user", timestamp: "2026-12-10T10:00:00Z", cwd: "D:\\apps", message: { content: "antiga" } }),
      linhaClaude({ type: "user", timestamp: "2026-12-10T19:00:00Z", cwd: "D:\\apps", message: { content: "nova tarefa" } }),
      linhaClaude({
        type: "user",
        timestamp: "2026-12-10T19:01:00Z",
        message: { content: "<system-reminder>ruído</system-reminder>" },
      }),
      linhaClaude({
        type: "user",
        timestamp: "2026-12-10T19:02:00Z",
        message: { content: [{ type: "tool_result", content: "saída de comando" }] },
      }),
      linhaClaude({
        type: "assistant",
        timestamp: "2026-12-10T19:03:00Z",
        message: {
          content: [
            { type: "text", text: "Pronto, PR aberto." },
            { type: "tool_use", name: "Edit", input: { file_path: "D:\\apps\\ailow-pulse\\src\\a.ts" } },
          ],
        },
      }),
    ];
    const s = lerClaude(linhas, DESDE);
    expect(s.turnos.map((t) => `${t.papel}:${t.texto}`)).toEqual(["user:nova tarefa", "assistant:Pronto, PR aberto."]);
    expect(s.caminhos).toEqual(expect.arrayContaining(["D:\\apps", "D:\\apps\\ailow-pulse\\src\\a.ts"]));
  });
});

describe("caminhosDasFerramentas", () => {
  it("junta path, file_path, target_directory e cwd", () => {
    expect(
      caminhosDasFerramentas({ path: "a", file_path: "b", target_directory: "c", cwd: "d", outro: "x" }).sort(),
    ).toEqual(["a", "b", "c", "d"]);
  });
});

describe("raizGit", () => {
  it("sobe até a pasta que tem .git (pasta ou arquivo de worktree)", () => {
    const base = mkdtempSync(join(tmpdir(), "colheita-"));
    mkdirSync(join(base, "repo", ".git"), { recursive: true });
    mkdirSync(join(base, "repo", "src", "x"), { recursive: true });
    mkdirSync(join(base, "wt", "src"), { recursive: true });
    writeFileSync(join(base, "wt", ".git"), "gitdir: ../repo/.git/worktrees/wt");
    expect(raizGit(join(base, "repo", "src", "x", "arquivo.ts"))).toBe(join(base, "repo"));
    expect(raizGit(join(base, "wt", "src"))).toBe(join(base, "wt"));
    expect(raizGit(join(base, "sem-repo"))).toBeNull();
  });
});

describe("linhasDoDiarioDePosts", () => {
  it("pega as linhas da tabela com data dd/mm a partir de `desde`", () => {
    const md = [
      "| Data | Peça | Duração |",
      "|---|---|---:|",
      "| 19/11 18:08 | P1 Entrevistas | 7:13 |",
      "| | | continuação |",
      "| 10/12 18:57 | Sebrae Comunica · De estagiário a gestor | 2:41 |",
    ].join("\n");
    const linhas = linhasDoDiarioDePosts(md, DESDE);
    expect(linhas).toHaveLength(1);
    expect(linhas[0]).toContain("Sebrae Comunica");
  });
});
