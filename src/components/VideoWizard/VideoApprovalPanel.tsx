import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  Eye,
  Video,
  Clock,
  CheckCircle,
  XCircle,
  FileText,
  Loader2
} from "lucide-react";
import { toast } from "sonner";

export type ApprovalStatus = 'draft' | 'in_review' | 'approved' | 'rejected';

interface VideoApprovalPanelProps {
  video: GeneratedVideo;
  onStatusChange: (status: ApprovalStatus) => void;
}

const STATUS_CONFIG = {
  draft: { label: 'Rascunho', color: 'bg-gray-500', icon: FileText },
  in_review: { label: 'Em Revisão', color: 'bg-yellow-500', icon: Clock },
  approved: { label: 'Aprovado', color: 'bg-green-500', icon: CheckCircle },
  rejected: { label: 'Rejeitado', color: 'bg-red-500', icon: XCircle },
};

export function VideoApprovalPanel({ video, onStatusChange }: VideoApprovalPanelProps) {
  const navigate = useNavigate();
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const currentStatus = ((video as any).approval_status as ApprovalStatus) || 'draft';
  const statusConfig = STATUS_CONFIG[currentStatus];
  const StatusIcon = statusConfig.icon;

  const updateApprovalStatus = async (newStatus: ApprovalStatus) => {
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
              Revise e aprove o vídeo antes de publicar
            </CardDescription>
          </div>
          <Badge className={`${statusConfig.color} text-white`}>
            <StatusIcon className="w-3 h-3 mr-1" />
            {statusConfig.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Video Preview */}
        <div className="aspect-video bg-secondary/30 rounded-lg overflow-hidden flex items-center justify-center">
          {video.video_url ? (
            <video
              src={video.video_url}
              controls
              className="w-full h-full object-contain"
              poster={video.thumbnail_url || undefined}
            />
          ) : video.thumbnail_url ? (
            <img
              src={video.thumbnail_url}
              alt={video.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-center text-muted-foreground">
              <Video className="w-16 h-16 mx-auto mb-2 opacity-50" />
              <p>Vídeo ainda não gerado</p>
            </div>
          )}
        </div>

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
          {/* Approve Button */}
          <Button
            onClick={handleApprove}
            disabled={isUpdating || currentStatus === 'approved'}
            className="bg-green-600 hover:bg-green-700"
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
        {currentStatus === 'approved' && (
          <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
            <p className="text-sm text-green-600 flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              Vídeo aprovado e liberado para agendamento ou publicação
            </p>
          </div>
        )}

        {currentStatus === 'rejected' && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
            <p className="text-sm text-red-600 flex items-center gap-2">
              <XCircle className="w-4 h-4" />
              Vídeo rejeitado. Você pode excluí-lo ou gerar um novo.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
