import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BookOpen, GitBranch, Lightbulb } from "lucide-react";
import { InteractiveMorphologyDisplay } from "./InteractiveMorphologyDisplay";
import { MorphologyVisualization } from "./MorphologyVisualization";

interface Word {
  word: string;
  class: string;
  function: string;
  position: number;
}

interface Verb {
  verb: string;
  classification: string;
  explanation: string;
}

interface GrammaticalObject {
  object: string;
  verb: string;
  explanation: string;
}

interface IndirectObject extends GrammaticalObject {
  preposition: string;
}

interface Preposition {
  preposition: string;
  category: string;
  example: string;
}

interface Diagram {
  structure: string;
  connections: Array<{
    from: string;
    to: string;
    relationship: string;
  }>;
}

interface MorphologicalAnalysisData {
  sentence: string;
  words: Word[];
  verbs: Verb[];
  objects: {
    directObjects: GrammaticalObject[];
    indirectObjects: IndirectObject[];
  };
  decaRule: {
    explanation: string;
    prepositions: Preposition[];
  };
  diagram: Diagram;
  examples: {
    odExamples: string[];
    oiExamples: string[];
  };
  syntax?: {
    subject?: string;
    predicate?: string;
    predicativeOfSubject?: string;
  };
}

interface MorphologicalDiagramProps {
  data: MorphologicalAnalysisData;
}

const verbClassificationColors: Record<string, string> = {
  "transitivo direto": "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300",
  "transitivo indireto": "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300",
  intransitivo: "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300",
};

export function MorphologicalDiagram({ data }: MorphologicalDiagramProps) {
  return (
    <div className="space-y-6">
      {/* Visualização Morfológica com Palavras Coloridas */}
      {data.words && data.words.length > 0 && (
        <MorphologyVisualization
          sentence={data.sentence}
          words={data.words}
          syntax={{
            subject: data.syntax?.subject,
            predicate: data.syntax?.predicate,
            predicativeOfSubject: data.syntax?.predicativeOfSubject,
            directObject: data.objects?.directObjects?.[0]?.object,
            indirectObject: data.objects?.indirectObjects?.[0]?.object,
          }}
        />
      )}

      {/* Visualização Interativa Completa */}
      {data.words && data.words.length > 0 && (
        <InteractiveMorphologyDisplay
          sentence={data.sentence}
          words={data.words}
          directObjects={data.objects?.directObjects || []}
          indirectObjects={data.objects?.indirectObjects || []}
          decaRule={data.decaRule}
          examples={data.examples}
        />
      )}

      {/* Estrutura da Frase */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <GitBranch className="h-5 w-5 text-primary" />
            <CardTitle>Estrutura Morfológica da Frase</CardTitle>
          </div>
          <CardDescription>Análise completa da composição gramatical</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-muted/30 rounded-lg">
            <p className="text-sm font-semibold text-muted-foreground mb-3">Frase:</p>
            <p className="text-lg font-mono">{data.sentence}</p>
          </div>

          {/* Diagrama ASCII */}
          <div className="p-4 bg-muted/50 rounded-lg overflow-x-auto">
            <pre className="text-xs font-mono whitespace-pre-wrap break-words">
              {data.diagram.structure}
            </pre>
          </div>

          {/* Palavras com Classificação */}
          <div className="space-y-2">
            <p className="text-sm font-semibold">Palavras e Funções:</p>
            <div className="flex flex-wrap gap-2">
              {data.words.map((word, idx) => (
                <div key={idx} className="flex flex-col items-center gap-1">
                  <Badge variant="outline" className="text-xs">
                    {word.word}
                  </Badge>
                  <span className="text-xs text-muted-foreground text-center max-w-[80px]">
                    {word.class}
                  </span>
                  <span className="text-xs font-semibold text-center max-w-[80px] text-primary">
                    {word.function}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Análise Detalhada */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            <CardTitle>Análise Detalhada</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="verbs" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="verbs" className="text-xs">
                Verbos
              </TabsTrigger>
              <TabsTrigger value="objects" className="text-xs">
                Objetos
              </TabsTrigger>
              <TabsTrigger value="deca" className="text-xs">
                Regra D.E.C.A
              </TabsTrigger>
              <TabsTrigger value="examples" className="text-xs">
                Exemplos
              </TabsTrigger>
            </TabsList>

            {/* Verbos */}
            <TabsContent value="verbs" className="mt-4">
              <ScrollArea className="h-96">
                <div className="space-y-3 pr-4">
                  {data.verbs.map((verb, idx) => (
                    <div key={idx} className="p-4 border rounded-lg bg-card">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className="font-semibold">{verb.verb}</span>
                        <Badge
                          className={
                            verbClassificationColors[verb.classification.toLowerCase()] ||
                            "bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-300"
                          }
                        >
                          {verb.classification}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{verb.explanation}</p>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>

            {/* Objetos Diretos e Indiretos */}
            <TabsContent value="objects" className="mt-4">
              <div className="space-y-4">
                {/* Objetos Diretos */}
                <div>
                  <h4 className="font-semibold mb-3 text-red-600 dark:text-red-400">
                    🔴 Objetos Diretos (OD)
                  </h4>
                  {data.objects.directObjects.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Nenhum objeto direto encontrado.</p>
                  ) : (
                    <ScrollArea className="h-48">
                      <div className="space-y-2 pr-4">
                        {data.objects.directObjects.map((obj, idx) => (
                          <div key={idx} className="p-3 border border-red-200 dark:border-red-900/30 rounded-lg bg-red-50 dark:bg-red-900/10">
                            <p className="font-semibold text-sm">{obj.object}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              <span className="font-semibold">Verbo:</span> {obj.verb}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">{obj.explanation}</p>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  )}
                </div>

                {/* Objetos Indiretos */}
                <div>
                  <h4 className="font-semibold mb-3 text-blue-600 dark:text-blue-400">
                    🔵 Objetos Indiretos (OI)
                  </h4>
                  {data.objects.indirectObjects.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Nenhum objeto indireto encontrado.</p>
                  ) : (
                    <ScrollArea className="h-48">
                      <div className="space-y-2 pr-4">
                        {data.objects.indirectObjects.map((obj, idx) => (
                          <div key={idx} className="p-3 border border-blue-200 dark:border-blue-900/30 rounded-lg bg-blue-50 dark:bg-blue-900/10">
                            <p className="font-semibold text-sm">
                              {obj.preposition} {obj.object}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              <span className="font-semibold">Verbo:</span> {obj.verb}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">{obj.explanation}</p>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  )}
                </div>
              </div>
            </TabsContent>

            {/* Regra D.E.C.A */}
            <TabsContent value="deca" className="mt-4">
              <div className="space-y-4">
                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-900/30 rounded-lg">
                  <h4 className="font-semibold mb-2 text-yellow-700 dark:text-yellow-300">
                    📋 Regra D.E.C.A
                  </h4>
                  <p className="text-sm text-muted-foreground">{data.decaRule.explanation}</p>
                </div>

                <ScrollArea className="h-64">
                  <div className="space-y-2 pr-4">
                    {data.decaRule.prepositions.map((prep, idx) => (
                      <div key={idx} className="p-3 border rounded-lg bg-card">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline">{prep.preposition}</Badge>
                          <span className="text-xs font-semibold text-primary">{prep.category}</span>
                        </div>
                        <p className="text-xs text-muted-foreground italic">Exemplo: {prep.example}</p>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </TabsContent>

            {/* Exemplos */}
            <TabsContent value="examples" className="mt-4">
              <div className="space-y-4">
                {/* Exemplos de OD */}
                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <Lightbulb className="h-4 w-4 text-red-600" />
                    <span className="text-red-600 dark:text-red-400">Exemplos de Objetos Diretos</span>
                  </h4>
                  <ScrollArea className="h-32">
                    <div className="space-y-2 pr-4">
                      {data.examples.odExamples.map((example, idx) => (
                        <div key={idx} className="p-2 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/30 rounded text-sm">
                          {example}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </div>

                {/* Exemplos de OI */}
                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <Lightbulb className="h-4 w-4 text-blue-600" />
                    <span className="text-blue-600 dark:text-blue-400">Exemplos de Objetos Indiretos</span>
                  </h4>
                  <ScrollArea className="h-32">
                    <div className="space-y-2 pr-4">
                      {data.examples.oiExamples.map((example, idx) => (
                        <div key={idx} className="p-2 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-900/30 rounded text-sm">
                          {example}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
