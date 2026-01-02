import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { transcribeAudio } from "./_core/voiceTranscription";
import { invokeLLM } from "./_core/llm";
import { storagePut } from "./storage";
import { 
  createTranscription, 
  getUserTranscriptions, 
  getTranscriptionById, 
  deleteTranscription 
} from "./db";
import PDFDocument from "pdfkit";
import { Document, Packer, Paragraph, TextRun } from "docx";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  transcription: router({
    // Transcrever áudio usando Whisper API
    transcribe: protectedProcedure
      .input(z.object({
        audioUrl: z.string(),
        language: z.string().optional().default("pt"),
        templateType: z.enum(["academico", "juridico", "corporativo", "jornalistico", "geral"]).default("geral"),
      }))
      .mutation(async ({ input, ctx }) => {
        // Transcrever áudio
        const transcriptionResult = await transcribeAudio({
          audioUrl: input.audioUrl,
          language: input.language,
        });

        // Verificar se houve erro na transcrição
        if ('error' in transcriptionResult) {
          throw new Error(transcriptionResult.error);
        }

        const originalText = transcriptionResult.text;

        // Preparar prompt de correção baseado no template
        const templatePrompts = {
          academico: "Você é um revisor acadêmico especializado. Corrija o texto seguindo rigorosamente a norma culta da língua portuguesa brasileira, mantendo tom formal e acadêmico. Aplique todas as correções gramaticais, sintáticas e de pontuação necessárias.",
          juridico: "Você é um revisor jurídico especializado. Corrija o texto seguindo rigorosamente a norma culta da língua portuguesa brasileira, mantendo linguagem técnica e formal do direito. Aplique todas as correções gramaticais, sintáticas e de pontuação necessárias.",
          corporativo: "Você é um revisor corporativo especializado. Corrija o texto seguindo rigorosamente a norma culta da língua portuguesa brasileira, mantendo tom profissional e objetivo. Aplique todas as correções gramaticais, sintáticas e de pontuação necessárias.",
          jornalistico: "Você é um revisor jornalístico especializado. Corrija o texto seguindo rigorosamente a norma culta da língua portuguesa brasileira, mantendo clareza e objetividade jornalística. Aplique todas as correções gramaticais, sintáticas e de pontuação necessárias.",
          geral: "Você é um revisor especializado em língua portuguesa. Corrija o texto seguindo rigorosamente a norma culta da língua portuguesa brasileira. Aplique todas as correções gramaticais, sintáticas e de pontuação necessárias, mantendo o sentido original.",
        };

        // Corrigir texto usando LLM
        const correctionResponse = await invokeLLM({
          messages: [
            {
              role: "system",
              content: templatePrompts[input.templateType],
            },
            {
              role: "user",
              content: `Corrija o seguinte texto:\n\n${originalText}`,
            },
          ],
        });

        const messageContent = correctionResponse.choices[0]?.message?.content;
        const correctedText = typeof messageContent === 'string' ? messageContent : originalText;

        // Salvar no banco de dados
        await createTranscription({
          userId: ctx.user.id,
          audioUrl: input.audioUrl,
          audioFileKey: input.audioUrl,
          originalText,
          correctedText,
          templateType: input.templateType,
          language: input.language,
        });

        return {
          originalText,
          correctedText,
          language: transcriptionResult.language || input.language,
        };
      }),

    // Analisar texto com análise morfossintática completa
    analyze: protectedProcedure
      .input(z.object({
        text: z.string(),
        templateType: z.enum(["academico", "juridico", "corporativo", "jornalistico", "geral"]).default("geral"),
      }))
      .mutation(async ({ input, ctx }) => {
        const templatePrompts = {
          academico: "Você é um professor de português especializado em revisão acadêmica.",
          juridico: "Você é um professor de português especializado em linguagem jurídica.",
          corporativo: "Você é um professor de português especializado em comunicação empresarial.",
          jornalistico: "Você é um professor de português especializado em redação jornalística.",
          geral: "Você é um professor de português especializado em gramática e redação.",
        };

        const analysisResponse = await invokeLLM({
          messages: [
            {
              role: "system",
              content: `${templatePrompts[input.templateType]} Analise o texto seguinte e retorne um JSON com a seguinte estrutura:
{
  "correctedText": "texto corrigido com norma culta PT-BR",
  "errors": [
    {
      "original": "texto com erro",
      "corrected": "texto corrigido",
      "type": "ortografia|pontuação|gramática|concordância|regência",
      "explanation": "explicação didática do erro",
      "position": { "start": 0, "end": 10 }
    }
  ],
  "morphology": [
    {
      "word": "palavra",
      "class": "substantivo|verbo|artigo|preposição|advérbio|adjetivo|pronome|conjunção|numeral|interjeicão",
      "subclass": "detalhamento da classe",
      "position": { "start": 0, "end": 7 }
    }
  ],
  "syntax": [
    {
      "text": "parte da oração",
      "function": "sujeito|predicado|objeto-direto|objeto-indireto|complemento-nominal|adjunto-adverbial|adjunto-adnominal|predicativo|aposto|vocativo",
      "explanation": "explicação da função sintática",
      "position": { "start": 0, "end": 20 }
    }
  ],
  "statistics": {
    "totalErrors": 0,
    "errorsByType": { "ortografia": 0, "pontuação": 0, "gramática": 0 }
  }
}`,
            },
            {
              role: "user",
              content: `Analise este texto:\n\n${input.text}`,
            },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "grammar_analysis",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  correctedText: { type: "string" },
                  errors: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        original: { type: "string" },
                        corrected: { type: "string" },
                        type: { type: "string" },
                        explanation: { type: "string" },
                        position: {
                          type: "object",
                          properties: {
                            start: { type: "number" },
                            end: { type: "number" },
                          },
                          required: ["start", "end"],
                          additionalProperties: false,
                        },
                      },
                      required: ["original", "corrected", "type", "explanation", "position"],
                      additionalProperties: false,
                    },
                  },
                  morphology: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        word: { type: "string" },
                        class: { type: "string" },
                        subclass: { type: "string" },
                        position: {
                          type: "object",
                          properties: {
                            start: { type: "number" },
                            end: { type: "number" },
                          },
                          required: ["start", "end"],
                          additionalProperties: false,
                        },
                      },
                      required: ["word", "class", "subclass", "position"],
                      additionalProperties: false,
                    },
                  },
                  syntax: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        text: { type: "string" },
                        function: { type: "string" },
                        explanation: { type: "string" },
                        position: {
                          type: "object",
                          properties: {
                            start: { type: "number" },
                            end: { type: "number" },
                          },
                          required: ["start", "end"],
                          additionalProperties: false,
                        },
                      },
                      required: ["text", "function", "explanation", "position"],
                      additionalProperties: false,
                    },
                  },
                  statistics: {
                    type: "object",
                    properties: {
                      totalErrors: { type: "number" },
                      errorsByType: {
                        type: "object",
                        properties: {
                          ortografia: { type: "number" },
                          pontuacao: { type: "number" },
                          gramatica: { type: "number" },
                          concordancia: { type: "number" },
                          regencia: { type: "number" },
                        },
                        required: ["ortografia", "pontuacao", "gramatica", "concordancia", "regencia"],
                        additionalProperties: false,
                      },
                    },
                    required: ["totalErrors", "errorsByType"],
                    additionalProperties: false,
                  },
                },
                required: ["correctedText", "errors", "morphology", "syntax", "statistics"],
                additionalProperties: false,
              },
            },
          },
        });

        const messageContent = analysisResponse.choices[0]?.message?.content;
        const analysis = typeof messageContent === 'string' ? JSON.parse(messageContent) : null;

        if (!analysis) {
          throw new Error("Falha na análise do texto");
        }

        // Salvar no banco de dados
        await createTranscription({
          userId: ctx.user.id,
          originalText: input.text,
          correctedText: analysis.correctedText,
          templateType: input.templateType,
          language: "pt-BR",
        });

        return {
          originalText: input.text,
          ...analysis,
        };
      }),

    // Análise morfológica avançada com diagramas
    analyzeMorphology: protectedProcedure
      .input(z.object({
        text: z.string(),
      }))
      .mutation(async ({ input }) => {
        const morphologyResponse = await invokeLLM({
          messages: [
            {
              role: "system",
              content: `Você é um professor de português especializado em análise morfológica e sintática. Analise a seguinte frase e retorne um JSON com a estrutura completa, classificação de verbos e objetos.`,
            },
            {
              role: "user",
              content: `Analise esta frase morfologicamente:\n\n${input.text}\n\nRetorne um JSON com:\n1. Estrutura de palavras com suas classes e funções\n2. Classificação do verbo (transitivo direto, transitivo indireto, intransitivo)\n3. Identificação de objetos diretos e indiretos\n4. Regra D.E.C.A para preposições\n5. Diagrama em formato de árvore\n6. Exemplos de como identificar OD e OI\n7. Análise sintática: identifique o SUJEITO, o PREDICADO, o PREDICATIVO DO SUJEITO (se houver), e todos os complementos verbais e nominais.`,
            },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "morphological_analysis",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  sentence: { type: "string" },
                  words: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        word: { type: "string" },
                        class: { type: "string" },
                        function: { type: "string" },
                        position: { type: "number" },
                      },
                      required: ["word", "class", "function", "position"],
                      additionalProperties: false,
                    },
                  },
                  verbs: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        verb: { type: "string" },
                        classification: { type: "string" },
                        explanation: { type: "string" },
                      },
                      required: ["verb", "classification", "explanation"],
                      additionalProperties: false,
                    },
                  },
                  objects: {
                    type: "object",
                    properties: {
                      directObjects: {
                        type: "array",
                        items: {
                          type: "object",
                          properties: {
                            object: { type: "string" },
                            verb: { type: "string" },
                            explanation: { type: "string" },
                          },
                          required: ["object", "verb", "explanation"],
                          additionalProperties: false,
                        },
                      },
                      indirectObjects: {
                        type: "array",
                        items: {
                          type: "object",
                          properties: {
                            object: { type: "string" },
                            preposition: { type: "string" },
                            verb: { type: "string" },
                            explanation: { type: "string" },
                          },
                          required: ["object", "preposition", "verb", "explanation"],
                          additionalProperties: false,
                        },
                      },
                    },
                    required: ["directObjects", "indirectObjects"],
                    additionalProperties: false,
                  },
                  decaRule: {
                    type: "object",
                    properties: {
                      explanation: { type: "string" },
                      prepositions: {
                        type: "array",
                        items: {
                          type: "object",
                          properties: {
                            preposition: { type: "string" },
                            category: { type: "string" },
                            example: { type: "string" },
                          },
                          required: ["preposition", "category", "example"],
                          additionalProperties: false,
                        },
                      },
                    },
                    required: ["explanation", "prepositions"],
                    additionalProperties: false,
                  },
                  diagram: {
                    type: "object",
                    properties: {
                      structure: { type: "string" },
                      connections: {
                        type: "array",
                        items: {
                          type: "object",
                          properties: {
                            from: { type: "string" },
                            to: { type: "string" },
                            relationship: { type: "string" },
                          },
                          required: ["from", "to", "relationship"],
                          additionalProperties: false,
                        },
                      },
                    },
                    required: ["structure", "connections"],
                    additionalProperties: false,
                  },
                  examples: {
                    type: "object",
                    properties: {
                      odExamples: {
                        type: "array",
                        items: { type: "string" },
                      },
                      oiExamples: {
                        type: "array",
                        items: { type: "string" },
                      },
                    },
                    required: ["odExamples", "oiExamples"],
                    additionalProperties: false,
                  },
                  syntax: {
                    type: "object",
                    properties: {
                      subject: { type: "string" },
                      predicate: { type: "string" },
                      predicativeOfSubject: { type: "string" },
                    },
                    required: ["subject", "predicate"],
                    additionalProperties: false,
                  },
                },
                required: ["sentence", "words", "verbs", "objects", "decaRule", "diagram", "examples", "syntax"],
                additionalProperties: false,
              },
            },
          },
        });

        const messageContent = morphologyResponse.choices[0]?.message?.content;
        const analysis = typeof messageContent === 'string' ? JSON.parse(messageContent) : null;

        if (!analysis) {
          throw new Error("Falha na análise morfológica");
        }

        return analysis;
      }),

    // Corrigir texto diretamente (sem áudio) - versão simples
    correct: protectedProcedure
      .input(z.object({
        text: z.string(),
        templateType: z.enum(["academico", "juridico", "corporativo", "jornalistico", "geral"]).default("geral"),
      }))
      .mutation(async ({ input, ctx }) => {
        const templatePrompts = {
          academico: "Você é um revisor acadêmico especializado. Corrija o texto seguindo rigorosamente a norma culta da língua portuguesa brasileira, mantendo tom formal e acadêmico. Aplique todas as correções gramaticais, sintáticas e de pontuação necessárias.",
          juridico: "Você é um revisor jurídico especializado. Corrija o texto seguindo rigorosamente a norma culta da língua portuguesa brasileira, mantendo linguagem técnica e formal do direito. Aplique todas as correções gramaticais, sintáticas e de pontuação necessárias.",
          corporativo: "Você é um revisor corporativo especializado. Corrija o texto seguindo rigorosamente a norma culta da língua portuguesa brasileira, mantendo tom profissional e objetivo. Aplique todas as correções gramaticais, sintáticas e de pontuação necessárias.",
          jornalistico: "Você é um revisor jornalístico especializado. Corrija o texto seguindo rigorosamente a norma culta da língua portuguesa brasileira, mantendo clareza e objetividade jornalística. Aplique todas as correções gramaticais, sintáticas e de pontuação necessárias.",
          geral: "Você é um revisor especializado em língua portuguesa. Corrija o texto seguindo rigorosamente a norma culta da língua portuguesa brasileira. Aplique todas as correções gramaticais, sintáticas e de pontuação necessárias, mantendo o sentido original.",
        };

        const correctionResponse = await invokeLLM({
          messages: [
            {
              role: "system",
              content: templatePrompts[input.templateType],
            },
            {
              role: "user",
              content: `Corrija o seguinte texto:\n\n${input.text}`,
            },
          ],
        });

        const messageContent = correctionResponse.choices[0]?.message?.content;
        const correctedText = typeof messageContent === 'string' ? messageContent : input.text;

        // Salvar no banco de dados
        await createTranscription({
          userId: ctx.user.id,
          originalText: input.text,
          correctedText,
          templateType: input.templateType,
          language: "pt-BR",
        });

        return {
          originalText: input.text,
          correctedText,
        };
      }),

    // Listar histórico de transcrições
    list: protectedProcedure.query(async ({ ctx }) => {
      return await getUserTranscriptions(ctx.user.id);
    }),

    // Obter uma transcrição específica
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input, ctx }) => {
        const transcription = await getTranscriptionById(input.id);
        if (!transcription || transcription.userId !== ctx.user.id) {
          throw new Error("Transcrição não encontrada");
        }
        return transcription;
      }),

    // Deletar transcrição
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        return await deleteTranscription(input.id, ctx.user.id);
      }),

    // Exportar como TXT
    exportTxt: protectedProcedure
      .input(z.object({ 
        text: z.string(),
        filename: z.string().optional().default("texto_corrigido.txt"),
      }))
      .mutation(async ({ input }) => {
        const buffer = Buffer.from(input.text, "utf-8");
        const { url } = await storagePut(
          `exports/${Date.now()}-${input.filename}`,
          buffer,
          "text/plain"
        );
        return { url };
      }),

    // Exportar como PDF
    exportPdf: protectedProcedure
      .input(z.object({ 
        text: z.string(),
        filename: z.string().optional().default("texto_corrigido.pdf"),
      }))
      .mutation(async ({ input }) => {
        return new Promise<{ url: string }>((resolve, reject) => {
          const doc = new PDFDocument();
          const chunks: Buffer[] = [];

          doc.on("data", (chunk) => chunks.push(chunk));
          doc.on("end", async () => {
            const pdfBuffer = Buffer.concat(chunks);
            const { url } = await storagePut(
              `exports/${Date.now()}-${input.filename}`,
              pdfBuffer,
              "application/pdf"
            );
            resolve({ url });
          });
          doc.on("error", reject);

          // Configurar fonte que suporta português
          doc.fontSize(12);
          doc.text(input.text, {
            align: "left",
            lineGap: 5,
          });

          doc.end();
        });
      }),

    // Exportar como DOCX
    exportDocx: protectedProcedure
      .input(z.object({ 
        text: z.string(),
        filename: z.string().optional().default("texto_corrigido.docx"),
      }))
      .mutation(async ({ input }) => {
        const doc = new Document({
          sections: [
            {
              properties: {},
              children: input.text.split("\n").map(
                (line) =>
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: line,
                        size: 24, // 12pt
                      }),
                    ],
                  })
              ),
            },
          ],
        });

        const buffer = await Packer.toBuffer(doc);
        const { url } = await storagePut(
          `exports/${Date.now()}-${input.filename}`,
          buffer,
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        );
        return { url };
      }),
  }),

  // Text-to-Speech usando navegador (não precisa de API backend)
  // A síntese será feita no frontend usando Web Speech API
});

export type AppRouter = typeof appRouter;
