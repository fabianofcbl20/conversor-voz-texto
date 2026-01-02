import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Mic, Upload, Download, Volume2, History, Trash2 } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DiffViewer } from "@/components/DiffViewer";
import { GrammarAnalysis } from "@/components/GrammarAnalysis";
import { MorphologicalDiagram } from "@/components/MorphologicalDiagram";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [originalText, setOriginalText] = useState("");
  const [correctedText, setCorrectedText] = useState("");
  const [templateType, setTemplateType] = useState<"academico" | "juridico" | "corporativo" | "jornalistico" | "geral">("geral");
  const [grammarAnalysis, setGrammarAnalysis] = useState<any>(null);
  const [morphologicalAnalysis, setMorphologicalAnalysis] = useState<any>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const transcribeMutation = trpc.transcription.transcribe.useMutation();
  const correctMutation = trpc.transcription.correct.useMutation();
  const analyzeMutation = trpc.transcription.analyze.useMutation();
  const analyzeMorphologyMutation = trpc.transcription.analyzeMorphology.useMutation();
  const exportTxtMutation = trpc.transcription.exportTxt.useMutation();
  const exportPdfMutation = trpc.transcription.exportPdf.useMutation();
  const exportDocxMutation = trpc.transcription.exportDocx.useMutation();
  const { data: historyData, refetch: refetchHistory } = trpc.transcription.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const deleteMutation = trpc.transcription.delete.useMutation();

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      toast.success("Gravação iniciada");
    } catch (error) {
      toast.error("Erro ao acessar microfone");
      console.error(error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      toast.success("Gravação finalizada");
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Verificar tamanho (16MB)
      if (file.size > 16 * 1024 * 1024) {
        toast.error("Arquivo muito grande. Máximo: 16MB");
        return;
      }

      // Verificar formato
      const validFormats = ["audio/webm", "audio/mp3", "audio/mpeg", "audio/wav", "audio/ogg", "audio/m4a"];
      if (!validFormats.includes(file.type) && !file.name.match(/\.(webm|mp3|wav|ogg|m4a)$/i)) {
        toast.error("Formato inválido. Use: MP3, WAV, WEBM, OGG, M4A");
        return;
      }

      setUploadedFile(file);
      const url = URL.createObjectURL(file);
      setAudioUrl(url);
      setAudioBlob(file);
      toast.success("Arquivo carregado");
    }
  };

  const processAudio = async () => {
    if (!audioBlob) {
      toast.error("Nenhum áudio disponível");
      return;
    }

    setIsProcessing(true);
    try {
      // Upload para S3 primeiro
      const formData = new FormData();
      formData.append("file", audioBlob, uploadedFile?.name || "recording.webm");
      
      // Usar API de upload do Manus
      const uploadResponse = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!uploadResponse.ok) {
        throw new Error("Erro no upload");
      }

      const { url: uploadedUrl } = await uploadResponse.json();

      // Transcrever e corrigir
      const result = await transcribeMutation.mutateAsync({
        audioUrl: uploadedUrl,
        language: "pt",
        templateType,
      });

      setOriginalText(result.originalText);
      setCorrectedText(result.correctedText);
      toast.success("Transcrição e correção concluídas!");
      refetchHistory();
    } catch (error: any) {
      toast.error(error.message || "Erro ao processar áudio");
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const correctText = async () => {
    if (!originalText.trim()) {
      toast.error("Digite um texto para corrigir");
      return;
    }

    setIsProcessing(true);
    try {
      const result = await analyzeMutation.mutateAsync({
        text: originalText,
        templateType,
      });

      setCorrectedText(result.correctedText);
      setGrammarAnalysis(result);
      toast.success("Texto analisado!");
      refetchHistory();
    } catch (error: any) {
      toast.error(error.message || "Erro ao analisar texto");
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExport = async (format: "txt" | "pdf" | "docx") => {
    if (!correctedText.trim()) {
      toast.error("Nenhum texto para exportar");
      return;
    }

    try {
      let result;
      const filename = `texto_corrigido_${Date.now()}.${format}`;
      
      if (format === "txt") {
        result = await exportTxtMutation.mutateAsync({ text: correctedText, filename });
      } else if (format === "pdf") {
        result = await exportPdfMutation.mutateAsync({ text: correctedText, filename });
      } else {
        result = await exportDocxMutation.mutateAsync({ text: correctedText, filename });
      }

      // Download
      const link = document.createElement("a");
      link.href = result.url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success(`Exportado como ${format.toUpperCase()}`);
    } catch (error: any) {
      toast.error(error.message || "Erro ao exportar");
      console.error(error);
    }
  };

  const speakText = (text: string) => {
    if (!text.trim()) {
      toast.error("Nenhum texto para sintetizar");
      return;
    }

    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "pt-BR";
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
      toast.success("Reproduzindo áudio");
    } else {
      toast.error("Síntese de voz não suportada neste navegador");
    }
  };

  const analyzeMorphology = async () => {
    if (!originalText.trim()) {
      toast.error("Digite um texto para analisar");
      return;
    }

    setIsProcessing(true);
    try {
      const result = await analyzeMorphologyMutation.mutateAsync({
        text: originalText,
      });

      setMorphologicalAnalysis(result);
      toast.success("Análise morfológica concluída!");
    } catch (error: any) {
      toast.error(error.message || "Erro ao analisar morfologia");
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const clearAll = () => {
    setOriginalText("");
    setCorrectedText("");
    setGrammarAnalysis(null);
    setMorphologicalAnalysis(null);
    setAudioBlob(null);
    setAudioUrl("");
    setUploadedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    toast.success("Limpo");
  };

  const handleDeleteTranscription = async (id: number) => {
    try {
      await deleteMutation.mutateAsync({ id });
      toast.success("Transcrição excluída");
      refetchHistory();
    } catch (error: any) {
      toast.error(error.message || "Erro ao excluir");
    }
  };

  const loadTranscription = (transcription: any) => {
    setOriginalText(transcription.originalText);
    setCorrectedText(transcription.correctedText);
    setTemplateType(transcription.templateType);
    toast.success("Transcrição carregada");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Mic className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Conversor Voz ↔ Texto</CardTitle>
            <CardDescription>
              Transcreva áudio para texto formal em português brasileiro com correção gramatical automática
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full" size="lg">
              <a href={getLoginUrl()}>Entrar para Começar</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Mic className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-xl font-bold text-foreground">Conversor Voz ↔ Texto</h1>
          </div>
          <div className="flex items-center gap-3">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <History className="h-4 w-4 mr-2" />
                  Histórico
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Histórico de Transcrições</DialogTitle>
                  <DialogDescription>
                    Suas transcrições anteriores
                  </DialogDescription>
                </DialogHeader>
                <ScrollArea className="h-96">
                  {historyData && historyData.length > 0 ? (
                    <div className="space-y-2">
                      {historyData.map((item) => (
                        <Card key={item.id} className="p-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-foreground truncate">
                                {item.originalText.substring(0, 80)}...
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {new Date(item.createdAt).toLocaleString("pt-BR")} • {item.templateType}
                              </p>
                            </div>
                            <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => loadTranscription(item)}
                  >
                    Carregar
                  </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDeleteTranscription(item.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-8">
                      Nenhuma transcrição ainda
                    </p>
                  )}
                </ScrollArea>
              </DialogContent>
            </Dialog>
            <span className="text-sm text-muted-foreground">{user?.name}</span>
          </div>
        </div>
      </header>

      <main className="container py-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Template Selector */}
          <Card>
            <CardHeader>
              <CardTitle>Nível de Formalidade</CardTitle>
              <CardDescription>
                Escolha o estilo de correção adequado ao seu contexto
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Select value={templateType} onValueChange={(value: any) => setTemplateType(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="geral">Geral - Norma culta padrão</SelectItem>
                  <SelectItem value="academico">Acadêmico - Artigos e trabalhos científicos</SelectItem>
                  <SelectItem value="juridico">Jurídico - Documentos legais</SelectItem>
                  <SelectItem value="corporativo">Corporativo - Comunicação empresarial</SelectItem>
                  <SelectItem value="jornalistico">Jornalístico - Notícias e reportagens</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Input Section */}
          <Card>
            <CardHeader>
              <CardTitle>Entrada de Áudio</CardTitle>
              <CardDescription>
                Grave um áudio ou envie um arquivo para transcrição e correção automática
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="record">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="record">Gravar</TabsTrigger>
                  <TabsTrigger value="upload">Enviar Arquivo</TabsTrigger>
                </TabsList>
                
                <TabsContent value="record" className="space-y-4">
                  <div className="flex gap-2">
                    {!isRecording ? (
                      <Button onClick={startRecording} className="flex-1">
                        <Mic className="h-4 w-4 mr-2" />
                        Gravar Áudio
                      </Button>
                    ) : (
                      <Button onClick={stopRecording} variant="destructive" className="flex-1">
                        Parar Gravação
                      </Button>
                    )}
                  </div>
                  
                  {audioUrl && (
                    <div className="space-y-2">
                      <audio src={audioUrl} controls className="w-full" />
                      <div className="flex gap-2">
                        <Button onClick={processAudio} disabled={isProcessing} className="flex-1">
                          {isProcessing ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Processando...
                            </>
                          ) : (
                            <>
                              <Upload className="h-4 w-4 mr-2" />
                              Processar Gravação
                            </>
                          )}
                        </Button>
                        <Button onClick={clearAll} variant="outline">
                          Limpar
                        </Button>
                      </div>
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="upload" className="space-y-4">
                  <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="audio/*,.mp3,.wav,.webm,.ogg,.m4a"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="file-upload"
                    />
                    <label htmlFor="file-upload" className="cursor-pointer">
                      <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-sm text-foreground font-medium">
                        Clique para enviar ou arraste um arquivo
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">
                        MP3, WAV, WEBM, OGG, M4A (máx. 16MB)
                      </p>
                    </label>
                  </div>
                  
                  {uploadedFile && (
                    <div className="space-y-2">
                      <p className="text-sm text-foreground">
                        Arquivo: <span className="font-medium">{uploadedFile.name}</span>
                      </p>
                      <audio src={audioUrl} controls className="w-full" />
                      <div className="flex gap-2">
                        <Button onClick={processAudio} disabled={isProcessing} className="flex-1">
                          {isProcessing ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Processando...
                            </>
                          ) : (
                            <>
                              <Upload className="h-4 w-4 mr-2" />
                              Processar Arquivo
                            </>
                          )}
                        </Button>
                        <Button onClick={clearAll} variant="outline">
                          Limpar
                        </Button>
                      </div>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Análise Morfológica Avançada */}
          {morphologicalAnalysis && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <Button
                  onClick={() => setMorphologicalAnalysis(null)}
                  variant="outline"
                  size="sm"
                >
                  Fechar Análise Morfológica
                </Button>
              </div>
              <MorphologicalDiagram data={morphologicalAnalysis} />
            </div>
          )}

          {/* Análise Gramatical */}
          {grammarAnalysis && !morphologicalAnalysis && (
            <GrammarAnalysis
              originalText={grammarAnalysis.originalText}
              correctedText={grammarAnalysis.correctedText}
              errors={grammarAnalysis.errors}
              morphology={grammarAnalysis.morphology}
              syntax={grammarAnalysis.syntax}
              statistics={grammarAnalysis.statistics}
            />
          )}

          {/* Botão de Análise Morfológica */}
          {originalText && !morphologicalAnalysis && !grammarAnalysis && (
            <Card>
              <CardContent className="pt-6">
                <Button
                  onClick={analyzeMorphology}
                  disabled={isProcessing}
                  className="w-full"
                  variant="secondary"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Analisando Morfologia...
                    </>
                  ) : (
                    "Analisar Estrutura Morfológica da Frase"
                  )}
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Diff Viewer */}
          {originalText && correctedText && !grammarAnalysis && !morphologicalAnalysis && (
            <DiffViewer originalText={originalText} correctedText={correctedText} />
          )}

          {/* Text Areas */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Texto Original</CardTitle>
                <CardDescription>
                  Texto transcrito ou digitado manualmente
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  value={originalText}
                  onChange={(e) => setOriginalText(e.target.value)}
                  placeholder="Digite ou transcreva um texto..."
                  className="min-h-[300px] font-mono text-sm"
                />
                <div className="flex gap-2">
                <Button onClick={correctText} disabled={isProcessing} className="flex-1">
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Analisando...
                    </>
                  ) : (
                    "Analisar Texto"
                  )}
                </Button>
                  <Button onClick={() => speakText(originalText)} variant="outline" size="icon">
                    <Volume2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Texto Corrigido</CardTitle>
                <CardDescription>
                  Texto com correções aplicadas
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  value={correctedText}
                  readOnly
                  placeholder="O texto corrigido aparecerá aqui..."
                  className="min-h-[300px] font-mono text-sm bg-muted/30"
                />
                <div className="flex gap-2">
                  <Button onClick={() => handleExport("txt")} variant="outline" size="sm" disabled={!correctedText}>
                    <Download className="h-4 w-4 mr-2" />
                    Baixar TXT
                  </Button>
                  <Button onClick={() => handleExport("pdf")} variant="outline" size="sm" disabled={!correctedText}>
                    <Download className="h-4 w-4 mr-2" />
                    Baixar PDF
                  </Button>
                  <Button onClick={() => handleExport("docx")} variant="outline" size="sm" disabled={!correctedText}>
                    <Download className="h-4 w-4 mr-2" />
                    Baixar DOCX
                  </Button>
                  <Button onClick={() => speakText(correctedText)} variant="outline" size="icon" disabled={!correctedText}>
                    <Volume2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
