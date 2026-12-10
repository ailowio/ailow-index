import { describe, expect, it } from "vitest";
import { trechosDoMarco } from "../../src-pedro/lib/numeros-marco";

/**
 * Rodada 3, S6 (Q26): na /trajetoria, a quantidade com prova ("27 máquinas", "111 minutos") ganha realce visual.
 * O realce só envolve o trecho num <span>: o texto do marco continua idêntico (outra sessão é dona do conteúdo).
 * Datas, versões, normas e anos nunca são realçados.
 */
const numeros = (texto: string) => trechosDoMarco(texto).filter((t) => t.num).map((t) => t.texto);
const juntar = (texto: string) => trechosDoMarco(texto).map((t) => t.texto).join("");

describe("realce de números nos marcos da trajetória", () => {
  it("realça a quantidade solta (PT e EN), só o número", () => {
    expect(numeros("O novo piloto de sensores na fábrica, com 27 máquinas cadastradas em 01/12/2026.")).toEqual(["27"]);
    expect(numeros("Com a loja piloto, de 26 a 29/10/2026: cerca de 111 minutos de conversa gravada e visita à loja.")).toEqual(["111"]);
    expect(numeros("From Oct 26 to 29, 2026: about 111 minutes of recorded conversation and a store visit.")).toEqual(["111"]);
    expect(numeros("48 itens publicados nas versões 1.11.0, 1.12.0, 1.12.1 e 1.13.0.")).toEqual(["48"]);
    expect(numeros("More than 20 integration Edge Functions written in Aug 2026.")).toEqual(["20"]);
    expect(numeros("Ailow Cloud: rodada de 48 melhorias")).toEqual(["48"]);
  });

  it("não realça data, versão, norma, ano nem número colado em ponto", () => {
    for (const t of [
      "A frente de produto e automação, fundada em 29/10/2025.",
      "Primeira versão marcada em 31/12/2025, três semanas depois do primeiro commit.",
      "Reorganizado em 25/05/2026 nos princípios das NR-10 e NR-12, sem laudo.",
      "Reorganized on May 25, 2026 in line with NR-10 and NR-12 principles, with no formal report.",
      "Projeto Final do FullCycle 4.0",
      "SGI v1.0.0",
      "Firmware v1.0 do gateway ESP32",
      "Taken from Feb 2024 to Apr 2025, according to LinkedIn.",
      "Formado em 2021 pela UFC",
    ]) {
      expect(numeros(t), t).toEqual([]);
    }
  });

  it("o texto juntado de volta é idêntico ao original", () => {
    for (const t of ["Mais de 20 Edge Functions de integração escritas em agosto de 2026.", "27 machines with a sensor in Pulse", "", "sem número"]) {
      expect(juntar(t)).toBe(t);
    }
  });

  it("canário: sem quantidade, nada é realçado; com quantidade, a lista não fica vazia", () => {
    expect(trechosDoMarco("sem número")).toEqual([{ texto: "sem número", num: false }]);
    expect(numeros("com 3 ")).toEqual([]);
    expect(numeros("com 300 itens")).toEqual(["300"]);
  });
});
