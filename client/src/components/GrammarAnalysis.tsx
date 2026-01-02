import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertCircle, BookOpen, FileText, TrendingUp } from "lucide-react";

interface GrammarError {
  original: string;
  corrected: string;
  type: string;
  explanation: string;
  position: { start: number; end: number };
}

interface MorphologyItem {
  word: string;
  class: string;
  subclass: string;
  position: { start: number; end: number };
}

interface SyntaxItem {
  text: string;
  function: string;
  explanation: string;
  position: { start: number; end: number };
}

interface Statistics {
  totalErrors: number;
  errorsByType: {
    ortografia: number;
    pontuacao: number;
    gramatica: number;
    concordancia: number;
    regencia: number;
  };
}

interface GrammarAnalysisProps {
  originalText: string;
  correctedText: string;
  errors: GrammarError[];
  morphology: MorphologyItem[];
  syntax: SyntaxItem[];
  statistics: Statistics;
}

const errorTypeColors: Record<string, string> = {
  ortografia: "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300",
  pontuacao: "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300",
  gramatica: "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300",
  concordancia: "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300",
  regencia: "bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300",
};

const errorTypeLabels: Record<string, string> = {
  ortografia: "Ortografia",
  pontuacao: "Pontuação",
  gramatica: "Gramática",
  concordancia: "Concordância",
  regencia: "Regência",
};

const morphologyColors: Record<string, string> = {
  substantivo: "bg-blue-500",
  verbo: "bg-red-500",
  artigo: "bg-green-500",
  preposicao: "bg-yellow-500",
  adverbio: "bg-purple-500",
  adjetivo: "bg-pink-500",
  pronome: "bg-indigo-500",
  conjuncao: "bg-orange-500",
  numeral: "bg-teal-500",
  interjeicao: "bg-cyan-500",
};

const syntaxColors: Record<string, string> = {
  sujeito: "bg-blue-600",
  predicado: "bg-green-600",
  "objeto-direto": "bg-red-600",
  "objeto-indireto": "bg-yellow-600",
  "complemento-nominal": "bg-purple-600",
  "adjunto-adverbial": "bg-pink-600",
  "adjunto-adnominal": "bg-indigo-600",
  predicativo: "bg-orange-600",
  aposto: "bg-teal-600",
  vocativo: "bg-cyan-600",
};

export function GrammarAnalysis({
  originalText,
  correctedText,
  errors,
  morphology,
  syntax,
  statistics,
}: GrammarAnalysisProps) {
  const highlightText = (text: string, items: any[], colorMap: Record<string, string>, keyField: string) => {
    if (!items || items.length === 0) return <span>{text}</span>;

    const sortedItems = [...items].sort((a, b) => a.position.start - b.position.start);
    const segments: React.ReactNode[] = [];
    let lastIndex = 0;

    sortedItems.forEach((item, idx) => {
      if (item.position.start > lastIndex) {
        segments.push(
          <span key={`text-${idx}`}>{text.slice(lastIndex, item.position.start)}</span>
        );
      }

      const color = colorMap[item[keyField]] || "bg-gray-500";
      segments.push(
        <span
          key={`highlight-${idx}`}
          className={`${color} text-white px-1 rounded cursor-pointer hover:opacity-80 transition-opacity`}
          title={item.explanation || `${item[keyField]}: ${item.subclass || ""}`}
        >
          {text.slice(item.position.start, item.position.end)}
        </span>
      );

      lastIndex = item.position.end;
    });

    if (lastIndex < text.length) {
      segments.push(<span key="text-end">{text.slice(lastIndex)}</span>);
    }

    return <>{segments}</>;
  };

  return (
    <div className="space-y-6">
      {/* Estatísticas */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            <CardTitle>Estatísticas da Análise</CardTitle>
          </div>
          <CardDescription>Resumo dos erros encontrados</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <div className="text-2xl font-bold text-primary">{statistics.totalErrors}</div>
              <div className="text-xs text-muted-foreground mt-1">Total de Erros</div>
            </div>
            {Object.entries(statistics.errorsByType).map(([type, count]) => (
              <div key={type} className="text-center p-4 bg-muted/30 rounded-lg">
                <div className="text-2xl font-bold">{count}</div>
                <div className="text-xs text-muted-foreground mt-1">{errorTypeLabels[type]}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Análise Detalhada */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            <CardTitle>Análise Gramatical Interativa</CardTitle>
          </div>
          <CardDescription>
            Passe o mouse sobre as palavras destacadas para ver as classificações
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="errors">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="errors">
                <AlertCircle className="h-4 w-4 mr-2" />
                Correções ({errors.length})
              </TabsTrigger>
              <TabsTrigger value="morphology">
                <FileText className="h-4 w-4 mr-2" />
                Morfologia
              </TabsTrigger>
              <TabsTrigger value="syntax">
                <BookOpen className="h-4 w-4 mr-2" />
                Sintaxe
              </TabsTrigger>
            </TabsList>

            <TabsContent value="errors" className="space-y-4 mt-4">
              {errors.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  🎉 Parabéns! Nenhum erro encontrado.
                </div>
              ) : (
                <ScrollArea className="h-96">
                  <div className="space-y-3">
                    {errors.map((error, idx) => (
                      <div
                        key={idx}
                        className={`p-4 rounded-lg border-l-4 ${errorTypeColors[error.type]}`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <Badge variant="outline" className="text-xs">
                            {errorTypeLabels[error.type]}
                          </Badge>
                        </div>
                        <div className="space-y-2">
                          <div>
                            <span className="text-xs font-semibold text-muted-foreground">
                              Erro:
                            </span>
                            <div className="text-sm line-through text-red-600 dark:text-red-400">
                              {error.original}
                            </div>
                          </div>
                          <div>
                            <span className="text-xs font-semibold text-muted-foreground">
                              Correção:
                            </span>
                            <div className="text-sm font-semibold text-green-600 dark:text-green-400">
                              {error.corrected}
                            </div>
                          </div>
                          <div className="text-sm text-foreground bg-muted/50 p-2 rounded">
                            💡 {error.explanation}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </TabsContent>

            <TabsContent value="morphology" className="mt-4">
              <div className="space-y-4">
                {/* Legenda */}
                <div className="flex flex-wrap gap-2 p-4 bg-muted/30 rounded-lg">
                  {Object.entries(morphologyColors).map(([cls, color]) => (
                    <div key={cls} className="flex items-center gap-1">
                      <div className={`w-3 h-3 ${color} rounded`}></div>
                      <span className="text-xs capitalize">{cls}</span>
                    </div>
                  ))}
                </div>

                {/* Texto com destaque morfológico */}
                <div className="p-4 bg-muted/30 rounded-lg text-sm leading-relaxed">
                  {highlightText(correctedText, morphology, morphologyColors, "class")}
                </div>

                {/* Lista de palavras */}
                <ScrollArea className="h-64">
                  <div className="space-y-2">
                    {morphology.map((item, idx) => (
                      <div key={idx} className="p-3 bg-card border rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold">{item.word}</span>
                          <Badge className={morphologyColors[item.class]}>
                            {item.class}
                          </Badge>
                        </div>
                        <div className="text-xs text-muted-foreground">{item.subclass}</div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </TabsContent>

            <TabsContent value="syntax" className="mt-4">
              <div className="space-y-4">
                {/* Legenda */}
                <div className="flex flex-wrap gap-2 p-4 bg-muted/30 rounded-lg">
                  {Object.entries(syntaxColors).map(([func, color]) => (
                    <div key={func} className="flex items-center gap-1">
                      <div className={`w-3 h-3 ${color} rounded`}></div>
                      <span className="text-xs capitalize">{func.replace("-", " ")}</span>
                    </div>
                  ))}
                </div>

                {/* Texto com destaque sintático */}
                <div className="p-4 bg-muted/30 rounded-lg text-sm leading-relaxed">
                  {highlightText(correctedText, syntax, syntaxColors, "function")}
                </div>

                {/* Lista de funções sintáticas */}
                <ScrollArea className="h-64">
                  <div className="space-y-2">
                    {syntax.map((item, idx) => (
                      <div key={idx} className="p-3 bg-card border rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-sm">{item.text}</span>
                          <Badge className={syntaxColors[item.function]}>
                            {item.function.replace("-", " ")}
                          </Badge>
                        </div>
                        <div className="text-xs text-muted-foreground mt-2">
                          💡 {item.explanation}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
