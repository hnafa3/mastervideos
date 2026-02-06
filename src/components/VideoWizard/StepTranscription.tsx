import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { Project, SourceVideo } from "@/types/database";
import { ArrowLeft, ArrowRight, FileText, Loader2, Sparkles, Check } from "lucide-react";
import { toast } from "sonner";

interface StepTranscriptionProps {
  project: Project;
  topThreeVideos: SourceVideo[];
  unifiedSummary: string;
  onSummaryGenerated: (summary: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export function StepTranscription({
  project,
  topThreeVideos,
  unifiedSummary,
  onSummaryGenerated,
  onNext,
  onBack,
}: StepTranscriptionProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcriptions, setTranscriptions] = useState<Record<string, string>>({});
  const [currentStep, setCurrentStep] = useState<"idle" | "transcribing" | "summarizing" | "done">("idle");

  const handleProcessVideos = async () => {
    setIsProcessing(true);
    setCurrentStep("transcribing");
    
    try {
      // Call edge function to transcribe and summarize
      const { data, error } = await supabase.functions.invoke("transcribe-and-summarize", {
        body: {
          projectId: project.id,
          videos: topThreeVideos.map((v) => ({
            id: v.id,
            url: v.url,
            title: v.title,
          })),
          niche: project.niche,
        },
      });

      if (error) throw error;

      if (data?.transcriptions) {
        setTranscriptions(data.transcriptions);
        
        // Update source videos with transcripts
        for (const [videoId, transcript] of Object.entries(data.transcriptions)) {
          await supabase
            .from("source_videos")
            .update({ transcript: transcript as string })
            .eq("id", videoId);
        }
      }

      setCurrentStep("summarizing");

      if (data?.unifiedSummary) {
        onSummaryGenerated(data.unifiedSummary);
        
        // Create or update generated video with summary
        const { data: existingVideo } = await supabase
          .from("generated_videos_new")
          .select("id")
          .eq("project_id", project.id)
          .maybeSingle();

        if (existingVideo) {
          await supabase
            .from("generated_videos_new")
            .update({ unified_summary: data.unifiedSummary })
            .eq("id", existingVideo.id);
        } else {
          await supabase
            .from("generated_videos_new")
            .insert({
              project_id: project.id,
              title: `Vídeo - ${project.name}`,
              unified_summary: data.unifiedSummary,
              status: "pending",
            });
        }

        setCurrentStep("done");
        toast.success("Transcrição e resumo concluídos!");
      }
    } catch (error) {
      console.error("Error processing videos:", error);
      toast.error("Erro ao processar vídeos. Tente novamente.");
      setCurrentStep("idle");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-purple-500/20 flex items-center justify-center mb-4">
            <FileText className="w-8 h-8 text-purple-500" />
          </div>
          <CardTitle className="text-2xl">Transcrição e Resumo com IA</CardTitle>
          <CardDescription>
            A IA vai transcrever os 3 vídeos selecionados e gerar um resumo unificado adaptado ao nicho
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Selected Videos */}
          <div className="space-y-3">
            <p className="text-sm font-medium">Vídeos para análise:</p>
            {topThreeVideos.map((video, index) => (
              <div
                key={video.id}
                className="flex items-center gap-3 p-3 bg-secondary/30 rounded-lg"
              >
                <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center">
                  <span className="text-sm font-bold text-yellow-500">{index + 1}</span>
                </div>
                <div className="flex-1">
                  <p className="font-medium truncate">{video.title || "Vídeo sem título"}</p>
                  <p className="text-xs text-muted-foreground truncate">{video.url}</p>
                </div>
                {transcriptions[video.id] && (
                  <Badge className="bg-green-500/20 text-green-400">
                    <Check className="w-3 h-3 mr-1" />
                    Transcrito
                  </Badge>
                )}
              </div>
            ))}
          </div>

          {/* Processing Status */}
          {isProcessing && (
            <div className="p-4 bg-primary/10 rounded-lg">
              <div className="flex items-center gap-3">
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
                <div>
                  <p className="font-medium">
                    {currentStep === "transcribing" && "Transcrevendo vídeos..."}
                    {currentStep === "summarizing" && "Gerando resumo unificado..."}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Isso pode levar alguns minutos dependendo da duração dos vídeos
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Unified Summary */}
          {unifiedSummary && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-500" />
                <p className="font-medium">Resumo Unificado Gerado pela IA</p>
              </div>
              <Textarea
                value={unifiedSummary}
                onChange={(e) => onSummaryGenerated(e.target.value)}
                className="min-h-[200px]"
                placeholder="O resumo aparecerá aqui..."
              />
              <p className="text-xs text-muted-foreground">
                ⚠️ Este resumo foi totalmente reescrito para evitar copyright. Você pode editá-lo se necessário.
              </p>
            </div>
          )}

          {!unifiedSummary && !isProcessing && (
            <Button
              onClick={handleProcessVideos}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500"
              size="lg"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Iniciar Transcrição e Resumo com IA
            </Button>
          )}

          <div className="flex gap-4">
            <Button variant="outline" onClick={onBack} className="flex-1">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
            <Button
              onClick={onNext}
              disabled={!unifiedSummary || isProcessing}
              className="flex-1 bg-gradient-to-r from-primary to-purple-600"
            >
              Continuar
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
