import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { Project, SourceVideo } from "@/types/database";
import { ArrowLeft, ArrowRight, Star, ExternalLink, Check } from "lucide-react";
import { toast } from "sonner";

interface StepVideoSelectionProps {
  project: Project;
  sourceVideos: SourceVideo[];
  selectedVideos: SourceVideo[];
  topThreeVideos: SourceVideo[];
  onSelectedChange: (videos: SourceVideo[]) => void;
  onTopThreeChange: (videos: SourceVideo[]) => void;
  onNext: () => void;
  onBack: () => void;
}

export function StepVideoSelection({
  project,
  sourceVideos,
  selectedVideos,
  topThreeVideos,
  onSelectedChange,
  onTopThreeChange,
  onNext,
  onBack,
}: StepVideoSelectionProps) {
  const [isSaving, setIsSaving] = useState(false);

  const handleVideoSelect = (video: SourceVideo) => {
    const isSelected = selectedVideos.some((v) => v.id === video.id);
    
    if (isSelected) {
      // Remove from selected and top three
      onSelectedChange(selectedVideos.filter((v) => v.id !== video.id));
      onTopThreeChange(topThreeVideos.filter((v) => v.id !== video.id));
    } else {
      if (selectedVideos.length >= 5) {
        toast.error("Você pode selecionar no máximo 5 vídeos");
        return;
      }
      onSelectedChange([...selectedVideos, video]);
    }
  };

  const handleTopThreeSelect = (video: SourceVideo) => {
    const isTopThree = topThreeVideos.some((v) => v.id === video.id);
    
    if (isTopThree) {
      onTopThreeChange(topThreeVideos.filter((v) => v.id !== video.id));
    } else {
      if (topThreeVideos.length >= 3) {
        toast.error("Você pode marcar no máximo 3 vídeos como principais");
        return;
      }
      // Must be selected first
      if (!selectedVideos.some((v) => v.id === video.id)) {
        onSelectedChange([...selectedVideos, video]);
      }
      onTopThreeChange([...topThreeVideos, video]);
    }
  };

  const handleSaveAndContinue = async () => {
    if (topThreeVideos.length < 3) {
      toast.error("Selecione exatamente 3 vídeos principais para análise");
      return;
    }

    setIsSaving(true);
    
    try {
      // Update all videos
      for (const video of sourceVideos) {
        const isSelected = selectedVideos.some((v) => v.id === video.id);
        const isTopThree = topThreeVideos.some((v) => v.id === video.id);

        await supabase
          .from("source_videos")
          .update({
            is_selected: isSelected,
            is_top_three: isTopThree,
          })
          .eq("id", video.id);
      }

      toast.success("Seleção salva com sucesso!");
      onNext();
    } catch (error) {
      console.error("Error saving selection:", error);
      toast.error("Erro ao salvar seleção");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-yellow-500/20 flex items-center justify-center mb-4">
            <Star className="w-8 h-8 text-yellow-500" />
          </div>
          <CardTitle className="text-2xl">Selecione os Melhores Vídeos</CardTitle>
          <CardDescription>
            Selecione até 5 vídeos e marque os 3 melhores para análise detalhada
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Selection Status */}
          <div className="flex justify-center gap-4">
            <Badge variant="outline" className={selectedVideos.length >= 5 ? "border-red-500" : ""}>
              {selectedVideos.length}/5 selecionados
            </Badge>
            <Badge 
              variant="outline" 
              className={topThreeVideos.length === 3 ? "bg-green-500/20 text-green-400 border-green-500" : ""}
            >
              {topThreeVideos.length}/3 principais
            </Badge>
          </div>

          {/* Videos List */}
          <div className="space-y-3 max-h-[500px] overflow-y-auto">
            {sourceVideos.map((video, index) => {
              const isSelected = selectedVideos.some((v) => v.id === video.id);
              const isTopThree = topThreeVideos.some((v) => v.id === video.id);

              return (
                <div
                  key={video.id}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    isTopThree
                      ? "border-yellow-500 bg-yellow-500/10"
                      : isSelected
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="flex flex-col gap-2">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => handleVideoSelect(video)}
                      />
                      {isSelected && (
                        <button
                          onClick={() => handleTopThreeSelect(video)}
                          className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                            isTopThree
                              ? "bg-yellow-500 text-white"
                              : "border-2 border-muted-foreground hover:border-yellow-500"
                          }`}
                        >
                          {isTopThree && <Star className="w-3 h-3" />}
                        </button>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-medium">{video.title || "Vídeo sem título"}</p>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <Badge variant="outline">{video.platform || "Web"}</Badge>
                            {video.views && (
                              <span className="text-xs text-muted-foreground">
                                {video.views.toLocaleString()} views
                              </span>
                            )}
                            {video.engagement_score && (
                              <Badge className="bg-green-500/20 text-green-400">
                                Score: {video.engagement_score}
                              </Badge>
                            )}
                            <Badge variant="secondary">Rank #{video.rank}</Badge>
                          </div>
                        </div>
                        <a
                          href={video.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted-foreground hover:text-primary shrink-0"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>

                      {isTopThree && (
                        <div className="mt-2 flex items-center gap-2 text-yellow-500">
                          <Star className="w-4 h-4 fill-current" />
                          <span className="text-sm font-medium">Vídeo Principal - Será transcrito e analisado</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex gap-4">
            <Button variant="outline" onClick={onBack} className="flex-1">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
            <Button
              onClick={handleSaveAndContinue}
              disabled={topThreeVideos.length !== 3 || isSaving}
              className="flex-1 bg-gradient-to-r from-primary to-purple-600"
            >
              {isSaving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Salvando...
                </>
              ) : (
                <>
                  Continuar
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
