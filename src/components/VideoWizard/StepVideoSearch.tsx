import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { Project, SourceVideo } from "@/types/database";
import { ArrowLeft, ArrowRight, Search, Loader2, ExternalLink, TrendingUp } from "lucide-react";
import { toast } from "sonner";

interface StepVideoSearchProps {
  project: Project;
  sourceVideos: SourceVideo[];
  onVideosFound: (videos: SourceVideo[]) => void;
  onNext: () => void;
  onBack: () => void;
}

export function StepVideoSearch({
  project,
  sourceVideos,
  onVideosFound,
  onNext,
  onBack,
}: StepVideoSearchProps) {
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    setIsSearching(true);
    
    try {
      const { data, error } = await supabase.functions.invoke("search-viral-videos", {
        body: { niche: project.niche, projectId: project.id },
      });

      if (error) throw error;

      if (data?.videos) {
        // Save videos to database
        const videosToInsert = data.videos.map((video: any, index: number) => ({
          project_id: project.id,
          url: video.url,
          title: video.title,
          platform: video.platform,
          views: video.views,
          engagement_score: video.engagementScore,
          rank: index + 1,
        }));

        const { data: insertedVideos, error: insertError } = await supabase
          .from("source_videos")
          .insert(videosToInsert)
          .select();

        if (insertError) throw insertError;

        onVideosFound(insertedVideos as SourceVideo[]);
        toast.success(`${data.videos.length} vídeos encontrados!`);
      }
    } catch (error) {
      console.error("Error searching videos:", error);
      toast.error("Erro ao buscar vídeos. Tente novamente.");
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-blue-500/20 flex items-center justify-center mb-4">
            <Search className="w-8 h-8 text-blue-500" />
          </div>
          <CardTitle className="text-2xl">Busca Inteligente de Vídeos</CardTitle>
          <CardDescription>
            Nossa IA vai buscar os vídeos mais bem ranqueados do nicho "{project.niche}"
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Search Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-secondary/30 rounded-lg text-center">
              <TrendingUp className="w-6 h-6 mx-auto text-green-500 mb-2" />
              <p className="font-medium">Engajamento</p>
              <p className="text-xs text-muted-foreground">Analisamos curtidas, comentários e compartilhamentos</p>
            </div>
            <div className="p-4 bg-secondary/30 rounded-lg text-center">
              <TrendingUp className="w-6 h-6 mx-auto text-blue-500 mb-2" />
              <p className="font-medium">Visualizações</p>
              <p className="text-xs text-muted-foreground">Priorizamos vídeos com alto número de views</p>
            </div>
            <div className="p-4 bg-secondary/30 rounded-lg text-center">
              <TrendingUp className="w-6 h-6 mx-auto text-purple-500 mb-2" />
              <p className="font-medium">Relevância</p>
              <p className="text-xs text-muted-foreground">Filtramos por tendências atuais do nicho</p>
            </div>
          </div>

          {sourceVideos.length === 0 ? (
            <Button
              onClick={handleSearch}
              disabled={isSearching}
              className="w-full bg-gradient-to-r from-blue-500 to-cyan-500"
              size="lg"
            >
              {isSearching ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Buscando vídeos virais...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4 mr-2" />
                  Buscar Vídeos de Referência
                </>
              )}
            </Button>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground text-center">
                {sourceVideos.length} vídeos encontrados
              </p>
              
              <div className="grid gap-3 max-h-96 overflow-y-auto">
                {sourceVideos.map((video, index) => (
                  <div
                    key={video.id}
                    className="flex items-center gap-4 p-4 bg-secondary/30 rounded-lg"
                  >
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="text-sm font-bold">#{index + 1}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{video.title || "Vídeo sem título"}</p>
                      <div className="flex items-center gap-2 mt-1">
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
                      </div>
                    </div>
                    <a
                      href={video.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-primary"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-4">
            <Button variant="outline" onClick={onBack} className="flex-1">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
            <Button
              onClick={onNext}
              disabled={sourceVideos.length === 0}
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
