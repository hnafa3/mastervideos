import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { GeneratedVideo } from "@/types/database";
import { 
  Check, 
  X, 
  Download, 
  Calendar,
  Play,
  Pause,
  Video,
  Clock,
  CheckCircle,
  XCircle,
  FileText,
  Loader2,
  Eye,
  Volume2,
  VolumeX
} from "lucide-react";
import { toast } from "sonner";

export type ApprovalStatus = 'draft' | 'in_review' | 'viewed' | 'approved' | 'rejected';

interface ExtendedGeneratedVideo extends GeneratedVideo {
  approval_status?: ApprovalStatus;
  was_watched?: boolean;
}

interface VideoApprovalPanelProps {
  video: GeneratedVideo;
  onStatusChange: (status: ApprovalStatus) => void;
}

const STATUS_CONFIG = {
  draft: { label: 'Rascunho', color: 'bg-muted text-muted-foreground', icon: FileText },
  in_review: { label: 'Em Revisão', color: 'bg-yellow-500/20 text-yellow-600', icon: Clock },
  viewed: { label: 'Visualizado', color: 'bg-blue-500/20 text-blue-600', icon: Eye },
  approved: { label: 'Aprovado', color: 'bg-green-500/20 text-green-600', icon: CheckCircle },
  rejected: { label: 'Rejeitado', color: 'bg-destructive/20 text-destructive', icon: XCircle },
};

export function VideoApprovalPanel({ video, onStatusChange }: VideoApprovalPanelProps) {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [watchProgress, setWatchProgress] = useState(0);
  const [hasWatched, setHasWatched] = useState((video as ExtendedGeneratedVideo).was_watched || false);
  const [showPlayer, setShowPlayer] = useState(false);

  const extendedVideo = video as ExtendedGeneratedVideo;
  const currentStatus = extendedVideo.approval_status || 'draft';
  const statusConfig = STATUS_CONFIG[currentStatus];
  const StatusIcon = statusConfig.icon;

  // Track video progress
  useEffect(() => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    const handleTimeUpdate = () => {
      const progress = (videoElement.currentTime / videoElement.duration) * 100;
      setWatchProgress(progress);
      
      // Mark as watched when 90% is viewed
      if (progress >= 90 && !hasWatched) {
        markAsWatched();
      }
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => {
      setIsPlaying(false);
      if (!hasWatched) {
        markAsWatched();
      }
    };

    videoElement.addEventListener('timeupdate', handleTimeUpdate);
    videoElement.addEventListener('play', handlePlay);
    videoElement.addEventListener('pause', handlePause);
    videoElement.addEventListener('ended', handleEnded);

    return () => {
      videoElement.removeEventListener('timeupdate', handleTimeUpdate);
      videoElement.removeEventListener('play', handlePlay);
      videoElement.removeEventListener('pause', handlePause);
      videoElement.removeEventListener('ended', handleEnded);
    };
  }, [hasWatched]);

  const markAsWatched = async () => {
    try {
      const { error } = await supabase
        .from("generated_videos_new")
        .update({ 
          was_watched: true,
          approval_status: 'viewed'
        })
        .eq("id", video.id);

      if (error) throw error;

      setHasWatched(true);
      onStatusChange('viewed');
      toast.success("Vídeo marcado como visualizado!");
    } catch (error) {
      console.error("Erro ao marcar como visualizado:", error);
    }
  };

  const updateApprovalStatus = async (newStatus: ApprovalStatus) => {
    if (newStatus === 'approved' && !hasWatched) {
      toast.error("Você precisa assistir o vídeo completo antes de aprovar");
      return;
    }

    setIsUpdating(true);
    try {
      const { error } = await supabase
        .from("generated_videos_new")
        .update({ approval_status: newStatus })
        .eq("id", video.id);

      if (error) throw error;

      onStatusChange(newStatus);
      toast.success(`Vídeo ${STATUS_CONFIG[newStatus].label.toLowerCase()}`);
    } catch (error) {
      console.error("Erro ao atualizar status:", error);
      toast.error("Erro ao atualizar status do vídeo");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleApprove = () => updateApprovalStatus('approved');
  const handleReject = () => updateApprovalStatus('rejected');

  const handlePlayVideo = () => {
    setShowPlayer(true);
    // Update status to in_review if still draft
    if (currentStatus === 'draft') {
      supabase
        .from("generated_videos_new")
        .update({ approval_status: 'in_review' })
        .eq("id", video.id)
        .then(() => onStatusChange('in_review'));
    }
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setIsMuted(!isMuted);
    }
  };

  const handleDownload = async () => {
    if (!video.video_url) {
      toast.error("Vídeo ainda não foi gerado");
      return;
    }

    setIsDownloading(true);
    try {
      const response = await fetch(video.video_url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${video.title.replace(/[^a-z0-9]/gi, '_')}.mp4`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast.success("Download iniciado!");
    } catch (error) {
      console.error("Erro no download:", error);
      toast.error("Erro ao fazer download do vídeo");
    } finally {
      setIsDownloading(false);
    }
  };

  const handleSchedule = () => {
    if (currentStatus !== 'approved') {
      toast.error("Aprove o vídeo antes de agendar");
      return;
    }
    navigate(`/schedule?video=${video.id}`);
  };

  const handleDelete = async () => {
    try {
      const { error } = await supabase
        .from("generated_videos_new")
        .delete()
        .eq("id", video.id);

      if (error) throw error;

      toast.success("Vídeo excluído permanentemente");
      navigate("/dashboard");
    } catch (error) {
      console.error("Erro ao excluir:", error);
      toast.error("Erro ao excluir vídeo");
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Video className="w-5 h-5 text-primary" />
              Painel de Aprovação
            </CardTitle>
            <CardDescription>
              Assista o vídeo completo antes de aprovar
            </CardDescription>
          </div>
          <Badge className={statusConfig.color}>
            <StatusIcon className="w-3 h-3 mr-1" />
            {statusConfig.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Video Player */}
        <div className="aspect-video bg-secondary/30 rounded-lg overflow-hidden relative">
          {showPlayer && video.video_url ? (
            <>
              <video
                ref={videoRef}
                src={video.video_url}
                className="w-full h-full object-contain"
                poster={video.thumbnail_url || undefined}
                onClick={togglePlay}
              />
              
              {/* Video Controls Overlay */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                <div className="flex items-center gap-3">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-white hover:bg-white/20"
                    onClick={togglePlay}
                  >
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  </Button>
                  
                  <div className="flex-1">
                    <Progress value={watchProgress} className="h-2" />
                  </div>
                  
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-white hover:bg-white/20"
                    onClick={toggleMute}
                  >
                    {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                  </Button>
                </div>
                
                {/* Watch Progress Indicator */}
                <div className="mt-2 flex items-center justify-between text-xs text-white/70">
                  <span>{Math.round(watchProgress)}% assistido</span>
                  {hasWatched && (
                    <span className="flex items-center gap-1 text-green-400">
                      <CheckCircle className="w-3 h-3" />
                      Visualização completa
                    </span>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center">
              {video.thumbnail_url ? (
                <div className="relative w-full h-full">
                  <img
                    src={video.thumbnail_url}
                    alt={video.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <Button
                      size="lg"
                      onClick={handlePlayVideo}
                      disabled={!video.video_url}
                      className="bg-primary hover:bg-primary/90"
                    >
                      <Play className="w-6 h-6 mr-2" />
                      Assistir Vídeo
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center text-muted-foreground">
                  <Video className="w-16 h-16 mx-auto mb-2 opacity-50" />
                  <p>Vídeo ainda não foi gerado</p>
                  {video.video_url && (
                    <Button
                      size="lg"
                      onClick={handlePlayVideo}
                      className="mt-4"
                    >
                      <Play className="w-5 h-5 mr-2" />
                      Assistir Vídeo
                    </Button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Watch Requirement Alert */}
        {!hasWatched && video.video_url && (
          <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
            <p className="text-sm text-yellow-600 flex items-center gap-2">
              <Eye className="w-4 h-4" />
              Você precisa assistir o vídeo completo para poder aprová-lo
            </p>
          </div>
        )}

        {/* Video Info */}
        <div className="space-y-3">
          <div>
            <p className="text-sm text-muted-foreground">Título</p>
            <p className="font-medium">{video.title}</p>
          </div>
          {video.description && (
            <div>
              <p className="text-sm text-muted-foreground">Descrição</p>
              <p className="text-sm line-clamp-3">{video.description}</p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          {/* Watch Video Button */}
          {!showPlayer && video.video_url && (
            <Button
              onClick={handlePlayVideo}
              variant="secondary"
              className="col-span-2"
            >
              <Play className="w-4 h-4 mr-2" />
              Assistir Vídeo (com áudio)
            </Button>
          )}

          {/* Approve Button */}
          <Button
            onClick={handleApprove}
            disabled={isUpdating || currentStatus === 'approved' || !hasWatched}
            className="bg-green-600 hover:bg-green-700 disabled:opacity-50"
          >
            {isUpdating ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Check className="w-4 h-4 mr-2" />
            )}
            Autorizar Vídeo
          </Button>

          {/* Download Button */}
          <Button
            onClick={handleDownload}
            disabled={isDownloading || !video.video_url}
            variant="secondary"
          >
            {isDownloading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Download className="w-4 h-4 mr-2" />
            )}
            Baixar Vídeo
          </Button>

          {/* Schedule Button */}
          <Button
            onClick={handleSchedule}
            disabled={currentStatus !== 'approved'}
            variant="outline"
            className="border-primary text-primary hover:bg-primary/10"
          >
            <Calendar className="w-4 h-4 mr-2" />
            Agendar Publicação
          </Button>

          {/* Delete Button */}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">
                <X className="w-4 h-4 mr-2" />
                Excluir Vídeo
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Excluir vídeo permanentemente?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta ação não pode ser desfeita. O vídeo e todos os dados associados serão removidos permanentemente.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
                  Excluir
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        {/* Status Info */}
        {currentStatus === 'viewed' && (
          <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
            <p className="text-sm text-blue-600 flex items-center gap-2">
              <Eye className="w-4 h-4" />
              Vídeo visualizado. Você pode agora aprovar ou rejeitar.
            </p>
          </div>
        )}

        {currentStatus === 'approved' && (
          <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
            <p className="text-sm text-green-600 flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              Vídeo aprovado e liberado para agendamento ou publicação
            </p>
          </div>
        )}

        {currentStatus === 'rejected' && (
          <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
            <p className="text-sm text-destructive flex items-center gap-2">
              <XCircle className="w-4 h-4" />
              Vídeo rejeitado. Você pode excluí-lo ou gerar um novo.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}