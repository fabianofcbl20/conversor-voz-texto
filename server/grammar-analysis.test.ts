import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx };
}

describe("transcription.analyze", () => {
  it("should perform complete grammar analysis with morphology and syntax", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const mockAnalysis = {
      correctedText: "Este é um texto corrigido com pontuação adequada.",
      errors: [
        {
          original: "este e",
          corrected: "Este é",
          type: "ortografia",
          explanation: "A primeira palavra da frase deve começar com letra maiúscula, e o verbo 'ser' é escrito com acento: 'é'.",
          position: { start: 0, end: 6 },
        },
      ],
      morphology: [
        {
          word: "Este",
          class: "pronome",
          subclass: "pronome demonstrativo",
          position: { start: 0, end: 4 },
        },
        {
          word: "é",
          class: "verbo",
          subclass: "verbo de ligação - presente do indicativo",
          position: { start: 5, end: 6 },
        },
        {
          word: "um",
          class: "artigo",
          subclass: "artigo indefinido masculino singular",
          position: { start: 7, end: 9 },
        },
        {
          word: "texto",
          class: "substantivo",
          subclass: "substantivo comum masculino singular",
          position: { start: 10, end: 15 },
        },
      ],
      syntax: [
        {
          text: "Este",
          function: "sujeito",
          explanation: "Sujeito simples da oração, representado por um pronome demonstrativo.",
          position: { start: 0, end: 4 },
        },
        {
          text: "é um texto corrigido",
          function: "predicado",
          explanation: "Predicado nominal, formado por verbo de ligação + predicativo do sujeito.",
          position: { start: 5, end: 25 },
        },
      ],
      statistics: {
        totalErrors: 1,
        errorsByType: {
          ortografia: 1,
          pontuacao: 0,
          gramatica: 0,
          concordancia: 0,
          regencia: 0,
        },
      },
    };

    const mockLLM = vi.fn().mockResolvedValue({
      choices: [
        {
          message: {
            content: JSON.stringify(mockAnalysis),
          },
        },
      ],
    });

    const originalModule = await import("./_core/llm");
    vi.spyOn(originalModule, "invokeLLM").mockImplementation(mockLLM);

    const result = await caller.transcription.analyze({
      text: "este e um texto",
      templateType: "geral",
    });

    expect(result.correctedText).toBe("Este é um texto corrigido com pontuação adequada.");
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].type).toBe("ortografia");
    expect(result.morphology).toBeDefined();
    expect(result.morphology.length).toBeGreaterThan(0);
    expect(result.syntax).toBeDefined();
    expect(result.syntax.length).toBeGreaterThan(0);
    expect(result.statistics.totalErrors).toBe(1);
  });

  it("should handle academic template with appropriate terminology", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const mockAnalysis = {
      correctedText: "O presente estudo visa analisar os aspectos fundamentais.",
      errors: [],
      morphology: [],
      syntax: [],
      statistics: {
        totalErrors: 0,
        errorsByType: {
          ortografia: 0,
          pontuacao: 0,
          gramatica: 0,
          concordancia: 0,
          regencia: 0,
        },
      },
    };

    const mockLLM = vi.fn().mockResolvedValue({
      choices: [
        {
          message: {
            content: JSON.stringify(mockAnalysis),
          },
        },
      ],
    });

    const originalModule = await import("./_core/llm");
    vi.spyOn(originalModule, "invokeLLM").mockImplementation(mockLLM);

    const result = await caller.transcription.analyze({
      text: "esse estudo quer analisar",
      templateType: "academico",
    });

    expect(result.correctedText).toContain("presente estudo");
    expect(mockLLM).toHaveBeenCalledWith(
      expect.objectContaining({
        messages: expect.arrayContaining([
          expect.objectContaining({
            role: "system",
            content: expect.stringContaining("acadêmica"),
          }),
        ]),
      })
    );
  });

  it("should identify multiple error types", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const mockAnalysis = {
      correctedText: "Os alunos estudaram muito para a prova.",
      errors: [
        {
          original: "Os aluno",
          corrected: "Os alunos",
          type: "concordancia",
          explanation: "O artigo 'Os' está no plural, portanto o substantivo também deve estar: 'alunos'.",
          position: { start: 0, end: 8 },
        },
        {
          original: "estudaro",
          corrected: "estudaram",
          type: "ortografia",
          explanation: "A forma correta do verbo estudar na 3ª pessoa do plural do pretérito perfeito é 'estudaram'.",
          position: { start: 9, end: 17 },
        },
      ],
      morphology: [],
      syntax: [],
      statistics: {
        totalErrors: 2,
        errorsByType: {
          ortografia: 1,
          pontuacao: 0,
          gramatica: 0,
          concordancia: 1,
          regencia: 0,
        },
      },
    };

    const mockLLM = vi.fn().mockResolvedValue({
      choices: [
        {
          message: {
            content: JSON.stringify(mockAnalysis),
          },
        },
      ],
    });

    const originalModule = await import("./_core/llm");
    vi.spyOn(originalModule, "invokeLLM").mockImplementation(mockLLM);

    const result = await caller.transcription.analyze({
      text: "Os aluno estudaro muito pra prova",
      templateType: "geral",
    });

    expect(result.statistics.totalErrors).toBe(2);
    expect(result.statistics.errorsByType.concordancia).toBe(1);
    expect(result.statistics.errorsByType.ortografia).toBe(1);
  });
});
