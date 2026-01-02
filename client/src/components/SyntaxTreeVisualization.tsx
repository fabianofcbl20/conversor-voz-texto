import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { TreesIcon } from "lucide-react";

interface Word {
  word: string;
  class: string;
  function: string;
  position: number;
}

interface DirectObject {
  object: string;
  verb: string;
  explanation: string;
}

interface IndirectObject extends DirectObject {
  preposition: string;
}

interface SyntaxTreeVisualizationProps {
  sentence: string;
  words: Word[];
  directObjects: DirectObject[];
  indirectObjects: IndirectObject[];
  diagram: {
    structure: string;
    connections: Array<{
      from: string;
      to: string;
      relationship: string;
    }>;
  };
}

const wordClassColors: Record<string, { bg: string; text: string; border: string }> = {
  substantivo: {
    bg: "bg-blue-100 dark:bg-blue-900/30",
    text: "text-blue-700 dark:text-blue-300",
    border: "border-blue-300 dark:border-blue-700",
  },
  verbo: {
    bg: "bg-red-100 dark:bg-red-900/30",
    text: "text-red-700 dark:text-red-300",
    border: "border-red-300 dark:border-red-700",
  },
  artigo: {
    bg: "bg-green-100 dark:bg-green-900/30",
    text: "text-green-700 dark:text-green-300",
    border: "border-green-300 dark:border-green-700",
  },
  preposicao: {
    bg: "bg-yellow-100 dark:bg-yellow-900/30",
    text: "text-yellow-700 dark:text-yellow-300",
    border: "border-yellow-300 dark:border-yellow-700",
  },
  adverbio: {
    bg: "bg-purple-100 dark:bg-purple-900/30",
    text: "text-purple-700 dark:text-purple-300",
    border: "border-purple-300 dark:border-purple-700",
  },
  adjetivo: {
    bg: "bg-pink-100 dark:bg-pink-900/30",
    text: "text-pink-700 dark:text-pink-300",
    border: "border-pink-300 dark:border-pink-700",
  },
  pronome: {
    bg: "bg-indigo-100 dark:bg-indigo-900/30",
    text: "text-indigo-700 dark:text-indigo-300",
    border: "border-indigo-300 dark:border-indigo-700",
  },
  conjuncao: {
    bg: "bg-orange-100 dark:bg-orange-900/30",
    text: "text-orange-700 dark:text-orange-300",
    border: "border-orange-300 dark:border-orange-700",
  },
};

const getColorForClass = (wordClass: string) => {
  const normalizedClass = wordClass.toLowerCase().replace(/\s+/g, "");
  for (const [key, colors] of Object.entries(wordClassColors)) {
    if (normalizedClass.includes(key.toLowerCase())) {
      return colors;
    }
  }
  return {
    bg: "bg-gray-100 dark:bg-gray-900/30",
    text: "text-gray-700 dark:text-gray-300",
    border: "border-gray-300 dark:border-gray-700",
  };
};

export function SyntaxTreeVisualization({
  sentence,
  words,
  directObjects,
  indirectObjects,
  diagram,
}: SyntaxTreeVisualizationProps) {
  return (
    <div className="space-y-6">
      {/* Árvore Sintática */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <TreesIcon className="h-5 w-5 text-primary" />
            <CardTitle>Estrutura em Árvore Sintática</CardTitle>
          </div>
          <CardDescription>Visualização da hierarquia gramatical da frase</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Diagrama ASCII */}
          <div className="p-4 bg-muted/50 rounded-lg border-2 border-primary/20 overflow-x-auto">
            <pre className="text-xs font-mono whitespace-pre-wrap break-words leading-relaxed">
              {diagram.structure}
            </pre>
          </div>
        </CardContent>
      </Card>

      {/* Palavras Coloridas por Classe */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Análise Palavra por Palavra</CardTitle>
          <CardDescription>Cada palavra destacada com sua classe gramatical</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Legenda de Cores */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 p-3 bg-muted/30 rounded-lg">
            {Object.entries(wordClassColors).map(([className, colors]) => (
              <div key={className} className="flex items-center gap-2">
                <div className={`w-4 h-4 rounded ${colors.bg} border ${colors.border}`}></div>
                <span className="text-xs capitalize font-medium">{className}</span>
              </div>
            ))}
          </div>

          {/* Frase com Palavras Coloridas */}
          <div className="p-4 bg-white dark:bg-slate-950 rounded-lg border-2 border-muted">
            <div className="flex flex-wrap gap-2 justify-center">
              {words.map((word, idx) => {
                const colors = getColorForClass(word.class);
                return (
                  <Tooltip key={idx}>
                    <TooltipTrigger asChild>
                      <div
                        className={`px-3 py-2 rounded-lg border-2 cursor-help transition-all hover:shadow-lg ${colors.bg} ${colors.text} ${colors.border}`}
                      >
                        <div className="font-bold text-sm">{word.word}</div>
                        <div className="text-xs opacity-75">{word.function}</div>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <div className="text-sm">
                        <p className="font-semibold">{word.word}</p>
                        <p className="text-xs">Classe: {word.class}</p>
                        <p className="text-xs">Função: {word.function}</p>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Objetos Diretos e Indiretos com Visualização */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Objetos Diretos e Indiretos</CardTitle>
          <CardDescription>Visualização das relações entre verbos e complementos</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Objetos Diretos */}
          {directObjects.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-red-500 flex items-center justify-center text-white text-xs font-bold">
                  OD
                </div>
                <h4 className="font-semibold text-red-600 dark:text-red-400">Objetos Diretos</h4>
              </div>
              <div className="space-y-2">
                {directObjects.map((obj, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-red-50 dark:bg-red-900/10 border-l-4 border-red-500 rounded"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Badge className="bg-red-600 text-white">{obj.verb}</Badge>
                      <span className="font-semibold text-red-700 dark:text-red-300">
                        → {obj.object}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{obj.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Objetos Indiretos */}
          {indirectObjects.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-blue-500 flex items-center justify-center text-white text-xs font-bold">
                  OI
                </div>
                <h4 className="font-semibold text-blue-600 dark:text-blue-400">Objetos Indiretos</h4>
              </div>
              <div className="space-y-2">
                {indirectObjects.map((obj, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-blue-50 dark:bg-blue-900/10 border-l-4 border-blue-500 rounded"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Badge className="bg-blue-600 text-white">{obj.verb}</Badge>
                      <span className="font-semibold text-blue-700 dark:text-blue-300">
                        → {obj.preposition} {obj.object}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{obj.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {directObjects.length === 0 && indirectObjects.length === 0 && (
            <p className="text-center text-muted-foreground py-4">
              Nenhum objeto direto ou indireto encontrado nesta frase.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
