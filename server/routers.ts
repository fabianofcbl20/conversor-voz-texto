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

    // Corrigir texto diretamente (sem áudio)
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
