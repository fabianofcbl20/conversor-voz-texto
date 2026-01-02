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

describe("transcription.correct", () => {
  it("should correct text with general template", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Mock do invokeLLM para não fazer chamada real
    const mockLLM = vi.fn().mockResolvedValue({
      choices: [
        {
          message: {
            content: "Este é um texto corrigido com pontuação adequada.",
          },
        },
      ],
    });

    // Substituir temporariamente a função
    const originalModule = await import("./_core/llm");
    vi.spyOn(originalModule, "invokeLLM").mockImplementation(mockLLM);

    const result = await caller.transcription.correct({
      text: "este e um texto sem pontuacao",
      templateType: "geral",
    });

    expect(result.originalText).toBe("este e um texto sem pontuacao");
    expect(result.correctedText).toBe("Este é um texto corrigido com pontuação adequada.");
    expect(mockLLM).toHaveBeenCalled();
  });

  it("should handle academic template", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const mockLLM = vi.fn().mockResolvedValue({
      choices: [
        {
          message: {
            content: "O presente estudo visa analisar os aspectos fundamentais da pesquisa científica.",
          },
        },
      ],
    });

    const originalModule = await import("./_core/llm");
    vi.spyOn(originalModule, "invokeLLM").mockImplementation(mockLLM);

    const result = await caller.transcription.correct({
      text: "esse estudo quer analisar a pesquisa",
      templateType: "academico",
    });

    expect(result.correctedText).toContain("presente estudo");
    expect(mockLLM).toHaveBeenCalledWith(
      expect.objectContaining({
        messages: expect.arrayContaining([
          expect.objectContaining({
            role: "system",
            content: expect.stringContaining("acadêmico"),
          }),
        ]),
      })
    );
  });

  it("should handle empty text gracefully", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const mockLLM = vi.fn().mockResolvedValue({
      choices: [
        {
          message: {
            content: "",
          },
        },
      ],
    });

    const originalModule = await import("./_core/llm");
    vi.spyOn(originalModule, "invokeLLM").mockImplementation(mockLLM);

    const result = await caller.transcription.correct({
      text: "",
      templateType: "geral",
    });

    expect(result.originalText).toBe("");
    expect(result.correctedText).toBe("");
  });
});

describe("transcription.list", () => {
  it("should return user transcriptions", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.transcription.list();

    expect(Array.isArray(result)).toBe(true);
    // O resultado pode estar vazio se não houver transcrições no banco de testes
  });
});

describe("transcription.exportTxt", () => {
  it("should export text as TXT file", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.transcription.exportTxt({
      text: "Texto de exemplo para exportação.",
      filename: "teste.txt",
    });

    expect(result.url).toBeDefined();
    expect(typeof result.url).toBe("string");
    expect(result.url).toContain("teste.txt");
  });
});

describe("transcription.exportPdf", () => {
  it("should export text as PDF file", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.transcription.exportPdf({
      text: "Texto de exemplo para exportação em PDF.",
      filename: "teste.pdf",
    });

    expect(result.url).toBeDefined();
    expect(typeof result.url).toBe("string");
    expect(result.url).toContain("teste.pdf");
  });
});

describe("transcription.exportDocx", () => {
  it("should export text as DOCX file", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.transcription.exportDocx({
      text: "Texto de exemplo para exportação em DOCX.",
      filename: "teste.docx",
    });

    expect(result.url).toBeDefined();
    expect(typeof result.url).toBe("string");
    expect(result.url).toContain("teste.docx");
  });
});
