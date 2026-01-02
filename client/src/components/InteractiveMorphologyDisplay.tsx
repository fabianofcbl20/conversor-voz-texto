import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, Lightbulb } from "lucide-react";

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

interface InteractiveMorphologyDisplayProps {
  sentence: string;
  words: Word[];
  directObjects: DirectObject[];
  indirectObjects: IndirectObject[];
  decaRule?: {
    explanation: string;
    prepositions: Array<{
      preposition: string;
      category: string;
      example: string;
    }>;
  };
  examples?: {
    odExamples: string[];
    oiExamples: string[];
  };
}

// Mapa de cores para classes gramaticais
const classColorMap: Record<string, { bg: string; text: string; label: string }> = {
  substantivo: {
    bg: "bg-blue-500",
    text: "text-blue-700 dark:text-blue-300",
    label: "Substantivo",
  },
  verbo: {
    bg: "bg-red-500",
    text: "text-red-700 dark:text-red-300",
    label: "Verbo",
  },
  artigo: {
    bg: "bg-green-500",
    text: "text-green-700 dark:text-green-300",
    label: "Artigo",
  },
  preposicao: {
    bg: "bg-yellow-500",
    text: "text-yellow-700 dark:text-yellow-300",
    label: "Preposição",
  },
  adverbio: {
    bg: "bg-purple-500",
    text: "text-purple-700 dark:text-purple-300",
    label: "Advérbio",
  },
  adjetivo: {
    bg: "bg-pink-500",
    text: "text-pink-700 dark:text-pink-300",
    label: "Adjetivo",
  },
  pronome: {
    bg: "bg-indigo-500",
    text: "text-indigo-700 dark:text-indigo-300",
    label: "Pronome",
  },
  conjuncao: {
    bg: "bg-orange-500",
    text: "text-orange-700 dark:text-orange-300",
    label: "Conjunção",
  },
};

const getColorForClass = (wordClass: string) => {
  const normalized = wordClass.toLowerCase().replace(/\s+/g, "");
  for (const [key, colors] of Object.entries(classColorMap)) {
    if (normalized.includes(key.toLowerCase())) {
      return colors;
    }
  }
  return {
    bg: "bg-gray-500",
    text: "text-gray-700 dark:text-gray-300",
    label: "Outro",
  };
};

export function InteractiveMorphologyDisplay({
  sentence,
  words,
  directObjects,
  indirectObjects,
  decaRule,
  examples,
}: InteractiveMorphologyDisplayProps) {
  const [selectedWord, setSelectedWord] = useState<Word | null>(null);
  const [highlightedObjects, setHighlightedObjects] = useState<string[]>([]);

  return (
    <div className="space-y-6">
      <Tabs defaultValue="visual" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="visual">Visualização</TabsTrigger>
          <TabsTrigger value="objetos">Objetos</TabsTrigger>
          <TabsTrigger value="regras">Regra D.E.C.A</TabsTrigger>
        </TabsList>

        {/* Aba Visualização */}
        <TabsContent value="visual" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Análise Morfológica Interativa
              </CardTitle>
              <CardDescription>Clique em cada palavra para ver sua análise completa</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Legenda de Cores */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-4 bg-muted/30 rounded-lg">
                {Object.entries(classColorMap).map(([key, color]) => (
                  <div key={key} className="flex items-center gap-2">
                    <div className={`w-4 h-4 rounded-full ${color.bg}`}></div>
                    <span className="text-xs font-medium">{color.label}</span>
                  </div>
                ))}
              </div>

              {/* Frase com Palavras Interativas */}
              <div className="p-6 bg-white dark:bg-slate-950 rounded-lg border-2 border-primary/20">
                <div className="flex flex-wrap gap-3 justify-center">
                  {words.map((word, idx) => {
                    const colors = getColorForClass(word.class);
                    const isSelected = selectedWord?.word === word.word && selectedWord?.position === word.position;

                    return (
                      <button
                        key={idx}
                        onClick={() => setSelectedWord(isSelected ? null : word)}
                        className={`px-4 py-3 rounded-lg font-semibold transition-all transform hover:scale-110 cursor-pointer ${
                          isSelected
                            ? `${colors.bg} text-white shadow-lg scale-110 ring-2 ring-offset-2 ring-primary`
                            : `${colors.bg} text-white opacity-70 hover:opacity-100`
                        }`}
                      >
                        {word.word}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Informações da Palavra Selecionada */}
              {selectedWord && (
                <div className="p-4 bg-primary/10 border-l-4 border-primary rounded-lg space-y-3">
                  <div>
                    <h4 className="font-bold text-lg">{selectedWord.word}</h4>
                    <div className="flex gap-2 mt-2 flex-wrap">
                      <Badge className={`${getColorForClass(selectedWord.class).bg} text-white`}>
                        {selectedWord.class}
                      </Badge>
                      <Badge variant="outline">{selectedWord.function}</Badge>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    <strong>Função na frase:</strong> {selectedWord.function}
                  </p>
                </div>
              )}

              {/* Estrutura da Frase */}
              <div className="p-4 bg-muted/30 rounded-lg">
                <h4 className="font-semibold mb-2">Frase Completa:</h4>
                <p className="text-sm font-mono text-muted-foreground">{sentence}</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Aba Objetos Diretos e Indiretos */}
        <TabsContent value="objetos" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5" />
                Objetos Diretos e Indiretos
              </CardTitle>
              <CardDescription>Visualização das relações entre verbos e complementos</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Objetos Diretos */}
              {directObjects.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center text-white font-bold text-sm">
                      OD
                    </div>
                    <h4 className="font-bold text-red-600 dark:text-red-400 text-lg">
                      Objetos Diretos
                    </h4>
                  </div>
                  <div className="space-y-3">
                    {directObjects.map((obj, idx) => (
                      <div
                        key={idx}
                        className="p-4 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-lg"
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <Badge className="bg-red-600 text-white font-semibold">{obj.verb}</Badge>
                          <span className="text-lg font-bold text-red-700 dark:text-red-300">→</span>
                          <span className="text-lg font-bold text-red-700 dark:text-red-300">
                            {obj.object}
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
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-sm">
                      OI
                    </div>
                    <h4 className="font-bold text-blue-600 dark:text-blue-400 text-lg">
                      Objetos Indiretos
                    </h4>
                  </div>
                  <div className="space-y-3">
                    {indirectObjects.map((obj, idx) => (
                      <div
                        key={idx}
                        className="p-4 bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 rounded-lg"
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <Badge className="bg-blue-600 text-white font-semibold">{obj.verb}</Badge>
                          <span className="text-lg font-bold text-blue-700 dark:text-blue-300">→</span>
                          <Badge variant="outline" className="text-blue-700 dark:text-blue-300">
                            {obj.preposition}
                          </Badge>
                          <span className="text-lg font-bold text-blue-700 dark:text-blue-300">
                            {obj.object}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">{obj.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {directObjects.length === 0 && indirectObjects.length === 0 && (
                <p className="text-center text-muted-foreground py-8">
                  Nenhum objeto direto ou indireto encontrado nesta frase.
                </p>
              )}

              {/* Exemplos */}
              {examples && (
                <div className="grid md:grid-cols-2 gap-4 mt-6 pt-6 border-t">
                  <div className="space-y-2">
                    <h5 className="font-semibold text-red-600 dark:text-red-400">
                      Exemplos de Objetos Diretos:
                    </h5>
                    <ul className="space-y-1">
                      {examples.odExamples.map((ex, idx) => (
                        <li key={idx} className="text-sm text-muted-foreground">
                          • {ex}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <h5 className="font-semibold text-blue-600 dark:text-blue-400">
                      Exemplos de Objetos Indiretos:
                    </h5>
                    <ul className="space-y-1">
                      {examples.oiExamples.map((ex, idx) => (
                        <li key={idx} className="text-sm text-muted-foreground">
                          • {ex}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Aba Regra D.E.C.A */}
        <TabsContent value="regras" className="space-y-4">
          {decaRule && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5" />
                  Regra D.E.C.A
                </CardTitle>
                <CardDescription>Identificação de preposições para objetos indiretos</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="p-4 bg-primary/10 rounded-lg border-l-4 border-primary">
                  <p className="text-sm font-semibold">{decaRule.explanation}</p>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {decaRule.prepositions.map((prep, idx) => (
                    <div
                      key={idx}
                      className="p-4 bg-muted/30 rounded-lg border-2 border-primary/20 hover:border-primary/50 transition-colors"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className="bg-primary text-white text-lg font-bold px-3 py-1">
                          {prep.preposition.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">{prep.category}</p>
                      <p className="text-sm font-mono italic text-muted-foreground">
                        Exemplo: {prep.example}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border-l-4 border-yellow-500">
                  <h5 className="font-semibold text-yellow-700 dark:text-yellow-300 mb-2">
                    💡 Dica Importante
                  </h5>
                  <p className="text-sm text-yellow-700 dark:text-yellow-300">
                    A regra D.E.C.A ajuda a identificar preposições essenciais que indicam objetos
                    indiretos. Quando um verbo transitivo indireto é seguido por uma dessas
                    preposições, o termo que vem depois é um objeto indireto.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
