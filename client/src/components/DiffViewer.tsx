import { diffWords } from "diff";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface DiffViewerProps {
  originalText: string;
  correctedText: string;
}

export function DiffViewer({ originalText, correctedText }: DiffViewerProps) {
  if (!originalText || !correctedText) {
    return null;
  }

  const diff = diffWords(originalText, correctedText);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Comparação Visual de Diferenças</CardTitle>
        <CardDescription>
          Texto removido em <span className="text-red-500 font-semibold">vermelho</span>, texto adicionado em <span className="text-green-500 font-semibold">verde</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="p-4 bg-muted/30 rounded-lg font-mono text-sm leading-relaxed whitespace-pre-wrap">
          {diff.map((part, index) => {
            if (part.removed) {
              return (
                <span
                  key={index}
                  className="bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 line-through"
                >
                  {part.value}
                </span>
              );
            }
            if (part.added) {
              return (
                <span
                  key={index}
                  className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 font-semibold"
                >
                  {part.value}
                </span>
              );
            }
            return <span key={index}>{part.value}</span>;
          })}
        </div>
      </CardContent>
    </Card>
  );
}
