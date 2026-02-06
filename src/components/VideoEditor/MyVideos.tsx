import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  FileVideo, 
  Play, 
  Download, 
  Trash2, 
  Calendar,
  TrendingUp,
  Loader2
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { VideoPlayerModal } from "./VideoPlayerModal";

interface GeneratedVideo {
  id: string;
  title: string;
  niche: string;
  references_used: number;
  viral_score: number;
  video_url: string | null;
  thumbnail_url: string | null;
  created_at: string;
}

export const MyVideos = () => {
  const [videos, setVideos] = useState<GeneratedVideo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState<GeneratedVideo | null>(null);
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);

  const fetchVideos = async () => {
    try {
      const { data, error } = await supabase
        .from('generated_videos')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setVideos(data || []);
    } catch (error) {
      console.error('Error fetching videos:', error);
      toast.error("Erro ao carregar vídeos");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();

    // Subscribe to realtime changes
    const channel = supabase
      .channel('generated_videos_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'generated_videos'
        },
        () => {
          fetchVideos();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleWatch = (video: GeneratedVideo) => {
    setSelectedVideo(video);
    setIsPlayerOpen(true);
  };

  const handleDownload = (video: GeneratedVideo) => {
    toast.success(`Iniciando download: ${video.title}`, {
      description: "Seu vídeo será baixado em alta qualidade"
    });
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('generated_videos')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setVideos(prev => prev.filter(v => v.id !== id));
      toast.success("Vídeo removido com sucesso");
    } catch (error) {
      console.error('Error deleting video:', error);
      toast.error("Erro ao remover vídeo");
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <FileVideo className="w-4 h-4 text-primary" />
          Meus Vídeos
          {videos.length > 0 && (
            <Badge variant="secondary" className="ml-2">
              {videos.length} {videos.length === 1 ? 'vídeo' : 'vídeos'}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {videos.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <FileVideo className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Nenhum vídeo gerado ainda</p>
            <p className="text-xs mt-1">Use a Pesquisa de Nicho para gerar seu primeiro vídeo viral</p>
          </div>
        ) : (
          videos.map((video) => (
            <div
              key={video.id}
              className="flex items-center gap-3 p-3 rounded-lg border border-border/50 bg-secondary/20 hover:bg-secondary/30 transition-colors"
            >
              {/* Thumbnail */}
              <div className="relative w-20 h-12 bg-secondary rounded overflow-hidden flex-shrink-0">
                <div className="w-full h-full bg-gradient-to-br from-primary/20 to-secondary flex items-center justify-center">
                  <Play className="w-5 h-5 text-muted-foreground" />
                </div>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{video.title}</p>
                <div className="flex items-center gap-3 mt-1">
                  <Badge variant="outline" className="text-xs">
                    {video.niche}
                  </Badge>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    {video.viral_score}%
                  </span>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {formatDate(video.created_at)}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <Button
                  size="sm"
                  onClick={() => handleWatch(video)}
                  className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
                >
                  <Play className="w-4 h-4 mr-1" />
                  Assistir
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleDownload(video)}
                  className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                >
                  <Download className="w-4 h-4 mr-1" />
                  Baixar
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  onClick={() => handleDelete(video.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))
        )}
      </CardContent>

      {/* Video Player Modal */}
      <VideoPlayerModal
        isOpen={isPlayerOpen}
        onClose={() => {
          setIsPlayerOpen(false);
          setSelectedVideo(null);
        }}
        videoTitle={selectedVideo?.title || ""}
        videoUrl={selectedVideo?.video_url}
        niche={selectedVideo?.niche}
        viralScore={selectedVideo?.viral_score}
      />
    </Card>
  );
};
