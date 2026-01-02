import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Word {
  word: string;
  class: string;
  function: string;
  position: number;
}

interface MorphologyVisualizationProps {
  sentence: string;
  words: Word[];
  syntax?: {
    subject?: string;
    predicate?: string;
    predicativeOfSubject?: string;
    directObject?: string;
    indirectObject?: string;
    adverbialAdjunct?: string;
    complement?: string;
  };
}

// Cores para cada classe gramatical
const classColors: Record<string, { bg: string; text: string; border: string }> = {
  substantivo: {
    bg: "bg-blue-200 dark:bg-blue-900",
    text: "text-blue-900 dark:text-blue-100",
    border: "border-blue-400 dark:border-blue-600",
  },
  verbo: {
    bg: "bg-red-200 dark:bg-red-900",
    text: "text-red-900 dark:text-red-100",
    border: "border-red-400 dark:border-red-600",
  },
  artigo: {
    bg: "bg-green-200 dark:bg-green-900",
    text: "text-green-900 dark:text-green-100",
    border: "border-green-400 dark:border-green-600",
  },
  preposicao: {
    bg: "bg-yellow-200 dark:bg-yellow-900",
    text: "text-yellow-900 dark:text-yellow-100",
    border: "border-yellow-400 dark:border-yellow-600",
  },
  adverbio: {
    bg: "bg-purple-200 dark:bg-purple-900",
    text: "text-purple-900 dark:text-purple-100",
    border: "border-purple-400 dark:border-purple-600",
  },
  adjetivo: {
    bg: "bg-pink-200 dark:bg-pink-900",
    text: "text-pink-900 dark:text-pink-100",
    border: "border-pink-400 dark:border-pink-600",
  },
  pronome: {
    bg: "bg-indigo-200 dark:bg-indigo-900",
    text: "text-indigo-900 dark:text-indigo-100",
    border: "border-indigo-400 dark:border-indigo-600",
  },
  conjuncao: {
    bg: "bg-orange-200 dark:bg-orange-900",
    text: "text-orange-900 dark:text-orange-100",
    border: "border-orange-400 dark:border-orange-600",
  },
};

const getColorForClass = (wordClass: string) => {
  const normalized = wordClass.toLowerCase().replace(/\s+/g, "");
  for (const [key, colors] of Object.entries(classColors)) {
    if (normalized.includes(key.toLowerCase())) {
      return colors;
    }
  }
  return {
    bg: "bg-gray-200 dark:bg-gray-800",
    text: "text-gray-900 dark:text-gray-100",
    border: "border-gray-400 dark:border-gray-600",
  };
};

export function MorphologyVisualization({
  sentence,
  words,
  syntax,
}: MorphologyVisualizationProps) {
  return (
    <div className="space-y-6">
      <Tabs defaultValue="palavras" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="palavras">Palavras Classificadas</TabsTrigger>
          <TabsTrigger value="sintaxe">Análise Sintática</TabsTrigger>
        </TabsList>

        {/* Aba: Palavras Classificadas */}
        <TabsContent value="palavras" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Classificação Morfológica das Palavras</CardTitle>
              <CardDescription>Cada palavra destacada com sua classe gramatical</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Legenda de Cores */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-4 bg-muted/30 rounded-lg border">
                {Object.entries(classColors).map(([className, colors]) => (
                  <div key={className} className="flex items-center gap-2">
                    <div className={`w-6 h-6 rounded border-2 ${colors.bg} ${colors.border}`}></div>
                    <span className="text-xs font-semibold capitalize">{className}</span>
                  </div>
                ))}
              </div>

              {/* Frase com Palavras Coloridas */}
              <div className="space-y-4">
                <div className="p-6 bg-white dark:bg-slate-950 rounded-lg border-2 border-primary/20">
                  <div className="flex flex-wrap gap-2 justify-start">
                    {words.map((word, idx) => {
                      const colors = getColorForClass(word.class);
                      return (
                        <div
                          key={idx}
                          className={`px-3 py-2 rounded-lg border-2 font-semibold ${colors.bg} ${colors.text} ${colors.border}`}
                        >
                          {word.word}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Tabela de Análise */}
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-muted">
                        <th className="border p-2 text-left font-semibold">Palavra</th>
                        <th className="border p-2 text-left font-semibold">Classe Gramatical</th>
                        <th className="border p-2 text-left font-semibold">Função na Frase</th>
                      </tr>
                    </thead>
                    <tbody>
                      {words.map((word, idx) => {
                        const colors = getColorForClass(word.class);
                        return (
                          <tr key={idx} className="hover:bg-muted/50">
                            <td className="border p-2 font-semibold">{word.word}</td>
                            <td className="border p-2">
                              <Badge className={`${colors.bg} ${colors.text} border-2 ${colors.border}`}>
                                {word.class}
                              </Badge>
                            </td>
                            <td className="border p-2 text-muted-foreground">{word.function}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Aba: Análise Sintática */}
        <TabsContent value="sintaxe" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Análise Sintática Completa</CardTitle>
              <CardDescription>Estrutura gramatical da frase</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Frase Original */}
              <div className="p-4 bg-muted/30 rounded-lg border">
                <p className="text-sm font-semibold text-muted-foreground mb-2">Frase:</p>
                <p className="text-lg font-mono">{sentence}</p>
              </div>

              {/* Elementos Sintáticos */}
              <div className="grid md:grid-cols-2 gap-4">
                {syntax?.subject && (
                  <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 rounded">
                    <h4 className="font-bold text-blue-700 dark:text-blue-300 mb-2">Sujeito</h4>
                    <p className="text-sm text-muted-foreground">{syntax.subject}</p>
                  </div>
                )}

                {syntax?.predicate && (
                  <div className="p-4 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded">
                    <h4 className="font-bold text-red-700 dark:text-red-300 mb-2">Predicado</h4>
                    <p className="text-sm text-muted-foreground">{syntax.predicate}</p>
                  </div>
                )}

                {syntax?.predicativeOfSubject && (
                  <div className="p-4 bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500 rounded">
                    <h4 className="font-bold text-green-700 dark:text-green-300 mb-2">
                      Predicativo do Sujeito
                    </h4>
                    <p className="text-sm text-muted-foreground">{syntax.predicativeOfSubject}</p>
                  </div>
                )}

                {syntax?.directObject && (
                  <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-500 rounded">
                    <h4 className="font-bold text-yellow-700 dark:text-yellow-300 mb-2">
                      Objeto Direto
                    </h4>
                    <p className="text-sm text-muted-foreground">{syntax.directObject}</p>
                  </div>
                )}

                {syntax?.indirectObject && (
                  <div className="p-4 bg-purple-50 dark:bg-purple-900/20 border-l-4 border-purple-500 rounded">
                    <h4 className="font-bold text-purple-700 dark:text-purple-300 mb-2">
                      Objeto Indireto
                    </h4>
                    <p className="text-sm text-muted-foreground">{syntax.indirectObject}</p>
                  </div>
                )}

                {syntax?.adverbialAdjunct && (
                  <div className="p-4 bg-pink-50 dark:bg-pink-900/20 border-l-4 border-pink-500 rounded">
                    <h4 className="font-bold text-pink-700 dark:text-pink-300 mb-2">
                      Adjunto Adverbial
                    </h4>
                    <p className="text-sm text-muted-foreground">{syntax.adverbialAdjunct}</p>
                  </div>
                )}

                {syntax?.complement && (
                  <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 border-l-4 border-indigo-500 rounded">
                    <h4 className="font-bold text-indigo-700 dark:text-indigo-300 mb-2">
                      Complemento
                    </h4>
                    <p className="text-sm text-muted-foreground">{syntax.complement}</p>
                  </div>
                )}
              </div>

              {!syntax ||
              (!syntax.subject &&
                !syntax.predicate &&
                !syntax.directObject &&
                !syntax.indirectObject) ? (
                <p className="text-center text-muted-foreground py-8">
                  Nenhuma análise sintática disponível para esta frase.
                </p>
              ) : null}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
