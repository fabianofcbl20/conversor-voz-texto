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

describe("transcription.analyzeMorphology", () => {
  it("should perform complete morphological analysis with verb classification", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const mockAnalysis = {
      sentence: "Fui ao mercado, mas esqueci de comprar pão.",
      words: [
        {
          word: "Fui",
          class: "verbo",
          function: "predicado",
          position: 0,
        },
        {
          word: "ao",
          class: "preposição + artigo",
          function: "adjunto adverbial",
          position: 4,
        },
        {
          word: "mercado",
          class: "substantivo",
          function: "objeto de preposição",
          position: 7,
        },
        {
          word: "mas",
          class: "conjunção",
          function: "conectivo",
          position: 15,
        },
        {
          word: "esqueci",
          class: "verbo",
          function: "predicado",
          position: 19,
        },
        {
          word: "de",
          class: "preposição",
          function: "regência verbal",
          position: 27,
        },
        {
          word: "comprar",
          class: "verbo",
          function: "objeto indireto",
          position: 30,
        },
        {
          word: "pão",
          class: "substantivo",
          function: "objeto direto",
          position: 38,
        },
      ],
      verbs: [
        {
          verb: "Fui",
          classification: "verbo transitivo indireto",
          explanation: "Verbo que exige complemento com preposição (fui AO mercado)",
        },
        {
          verb: "esqueci",
          classification: "verbo transitivo indireto",
          explanation: "Verbo que exige complemento com preposição (esqueci DE comprar)",
        },
        {
          verb: "comprar",
          classification: "verbo transitivo direto",
          explanation: "Verbo que exige complemento sem preposição (comprar PÃO)",
        },
      ],
      objects: {
        directObjects: [
          {
            object: "pão",
            verb: "comprar",
            explanation: "Objeto direto do verbo 'comprar' - não é precedido por preposição",
          },
        ],
        indirectObjects: [
          {
            object: "mercado",
            preposition: "a",
            verb: "ir",
            explanation: "Objeto indireto do verbo 'ir' - precedido pela preposição 'a'",
          },
          {
            object: "comprar",
            preposition: "de",
            verb: "esquecer",
            explanation: "Objeto indireto do verbo 'esquecer' - precedido pela preposição 'de'",
          },
        ],
      },
      decaRule: {
        explanation:
          "A regra D.E.C.A identifica preposições que indicam objetos indiretos: De, Em, Com, A",
        prepositions: [
          {
            preposition: "de",
            category: "preposição essencial",
            example: "Gosto de música",
          },
          {
            preposition: "em",
            category: "preposição essencial",
            example: "Acreditei em você",
          },
          {
            preposition: "com",
            category: "preposição essencial",
            example: "Sonhei com você",
          },
          {
            preposition: "a",
            category: "preposição essencial",
            example: "Obedeço ao professor",
          },
        ],
      },
      diagram: {
        structure:
          "Fui ao mercado, mas esqueci de comprar pão.\n│\n├─ Fui (VTI) → ao mercado (OI)\n├─ esqueci (VTI) → de comprar (OI)\n└─ comprar (VTD) → pão (OD)",
        connections: [
          {
            from: "Fui",
            to: "mercado",
            relationship: "objeto indireto",
          },
          {
            from: "esqueci",
            to: "comprar",
            relationship: "objeto indireto",
          },
          {
            from: "comprar",
            to: "pão",
            relationship: "objeto direto",
          },
        ],
      },
      examples: {
        odExamples: [
          "José comeu brigadeiro. (OD: brigadeiro)",
          "Habia muitos alunos e poucos professores. (OD: alunos, professores)",
          "Eu comprei um livro. (OD: livro)",
        ],
        oiExamples: [
          "Eu entreguei o dinheiro para Maria. (OI: para Maria)",
          "Eu gosto de você. (OI: de você)",
          "Eu confio em você. (OI: em você)",
        ],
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

    const result = await caller.transcription.analyzeMorphology({
      text: "Fui ao mercado, mas esqueci de comprar pão.",
    });

    expect(result.sentence).toBe("Fui ao mercado, mas esqueci de comprar pão.");
    expect(result.words).toHaveLength(8);
    expect(result.verbs).toHaveLength(3);
    expect(result.objects.directObjects).toHaveLength(1);
    expect(result.objects.indirectObjects).toHaveLength(2);
    expect(result.decaRule.prepositions).toHaveLength(4);
    expect(result.diagram.connections).toHaveLength(3);
  });

  it("should identify direct and indirect objects correctly", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const mockAnalysis = {
      sentence: "Eu entreguei o livro para Maria.",
      words: [],
      verbs: [
        {
          verb: "entreguei",
          classification: "verbo bitransitivo",
          explanation: "Verbo que exige dois complementos: OD e OI",
        },
      ],
      objects: {
        directObjects: [
          {
            object: "livro",
            verb: "entreguei",
            explanation: "Objeto direto - não é precedido por preposição",
          },
        ],
        indirectObjects: [
          {
            object: "Maria",
            preposition: "para",
            verb: "entreguei",
            explanation: "Objeto indireto - precedido pela preposição 'para'",
          },
        ],
      },
      decaRule: {
        explanation: "Regra D.E.C.A para identificar preposições de OI",
        prepositions: [],
      },
      diagram: {
        structure: "entreguei (VTD+VTI) → livro (OD), para Maria (OI)",
        connections: [
          {
            from: "entreguei",
            to: "livro",
            relationship: "objeto direto",
          },
          {
            from: "entreguei",
            to: "Maria",
            relationship: "objeto indireto",
          },
        ],
      },
      examples: {
        odExamples: ["Entreguei o livro. (OD: livro)"],
        oiExamples: ["Entreguei para Maria. (OI: para Maria)"],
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

    const result = await caller.transcription.analyzeMorphology({
      text: "Eu entreguei o livro para Maria.",
    });

    expect(result.objects.directObjects[0].object).toBe("livro");
    expect(result.objects.indirectObjects[0].object).toBe("Maria");
    expect(result.objects.indirectObjects[0].preposition).toBe("para");
  });

  it("should classify intransitive verbs correctly", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const mockAnalysis = {
      sentence: "O menino correu rapidamente.",
      words: [],
      verbs: [
        {
          verb: "correu",
          classification: "verbo intransitivo",
          explanation: "Verbo que não exige complemento verbal (não tem OD nem OI)",
        },
      ],
      objects: {
        directObjects: [],
        indirectObjects: [],
      },
      decaRule: {
        explanation: "Verbos intransitivos não exigem objetos",
        prepositions: [],
      },
      diagram: {
        structure: "correu (VI) - sem complemento verbal",
        connections: [],
      },
      examples: {
        odExamples: [],
        oiExamples: [],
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

    const result = await caller.transcription.analyzeMorphology({
      text: "O menino correu rapidamente.",
    });

    expect(result.verbs[0].classification).toBe("verbo intransitivo");
    expect(result.objects.directObjects).toHaveLength(0);
    expect(result.objects.indirectObjects).toHaveLength(0);
  });
});
