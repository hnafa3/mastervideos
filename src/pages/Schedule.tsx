import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { GeneratedVideo, Schedule, SocialPlatform } from "@/types/database";
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  Youtube, 
  Instagram, 
  Facebook,
  Video,
  Check,
  AlertCircle
} from "lucide-react";
import { toast } from "sonner";

const PLATFORMS: { id: SocialPlatform; name: string; icon: React.ReactNode; color: string }[] = [
  { id: "youtube", name: "YouTube", icon: <Youtube className="w-5 h-5" />, color: "bg-red-500" },
  { id: "tiktok", name: "TikTok", icon: <Video className="w-5 h-5" />, color: "bg-black" },
  { id: "instagram", name: "Instagram", icon: <Instagram className="w-5 h-5" />, color: "bg-gradient-to-br from-purple-500 to-pink-500" },
  { id: "facebook", name: "Facebook", icon: <Facebook className="w-5 h-5" />, color: "bg-blue-600" },
];

const TIMEZONES = [
  { value: "America/Sao_Paulo", label: "Brasília (GMT-3)" },
  { value: "America/New_York", label: "Nova York (GMT-5)" },
  { value: "Europe/London", label: "Londres (GMT+0)" },
  { value: "Europe/Paris", label: "Paris (GMT+1)" },
  { value: "Asia/Tokyo", label: "Tóquio (GMT+9)" },
];

export default function SchedulePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const videoId = searchParams.get("video");
  
  const { user, isApproved, isLoading: authLoading } = useAuth();
  
  const [video, setVideo] = useState<GeneratedVideo | null>(null);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [selectedPlatforms, setSelectedPlatforms] = useState<SocialPlatform[]>([]);
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [timezone, setTimezone] = useState("America/Sao_Paulo");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [connectedPlatforms, setConnectedPlatforms] = useState<SocialPlatform[]>([]);

  useEffect(() => {
    if (videoId) {
      loadVideo(videoId);
      loadSchedules(videoId);
      loadConnectedPlatforms();
    }
  }, [videoId]);

  const loadVideo = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from("generated_videos_new")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      setVideo(data as GeneratedVideo);
    } catch (error) {
      console.error("Error loading video:", error);
      toast.error("Erro ao carregar vídeo");
    }
  };

  const loadSchedules = async (videoId: string) => {
    try {
      const { data, error } = await supabase
        .from("schedules")
        .select("*")
        .eq("video_id", videoId)
        .order("scheduled_at", { ascending: true });

      if (error) throw error;
      setSchedules((data as Schedule[]) || []);
    } catch (error) {
      console.error("Error loading schedules:", error);
    }
  };

  const loadConnectedPlatforms = async () => {
    if (!user) return;
    
    try {
      // Use the safe view that masks tokens
      const { data, error } = await supabase
        .from("social_credentials_safe")
        .select("platform, is_connected")
        .eq("user_id", user.id);

      if (error) throw error;
      setConnectedPlatforms(
        (data || [])
          .filter(c => c.is_connected)
          .map(c => c.platform as SocialPlatform)
      );
    } catch (error) {
      console.error("Error loading connected platforms:", error);
    }
  };

  const handlePlatformToggle = (platform: SocialPlatform) => {
    setSelectedPlatforms(prev =>
      prev.includes(platform)
        ? prev.filter(p => p !== platform)
        : [...prev, platform]
    );
  };

  const handleSchedule = async () => {
    if (!videoId || !scheduledDate || !scheduledTime || selectedPlatforms.length === 0) {
      toast.error("Preencha todos os campos");
      return;
    }

    setIsSubmitting(true);

    try {
      const scheduledAt = new Date(`${scheduledDate}T${scheduledTime}`).toISOString();

      const schedulesToInsert = selectedPlatforms.map(platform => ({
        video_id: videoId,
        platform,
        scheduled_at: scheduledAt,
        timezone,
        status: "scheduled",
      }));

      const { data, error } = await supabase
        .from("schedules")
        .insert(schedulesToInsert)
        .select();

      if (error) throw error;

      setSchedules(prev => [...prev, ...(data as Schedule[])]);
      setSelectedPlatforms([]);
      setScheduledDate("");
      setScheduledTime("");

      toast.success(`Agendamento criado para ${selectedPlatforms.length} plataforma(s)!`);
    } catch (error) {
      console.error("Error creating schedule:", error);
      toast.error("Erro ao criar agendamento");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSchedule = async (scheduleId: string) => {
    try {
      const { error } = await supabase
        .from("schedules")
        .delete()
        .eq("id", scheduleId);

      if (error) throw error;

      setSchedules(prev => prev.filter(s => s.id !== scheduleId));
      toast.success("Agendamento removido");
    } catch (error) {
      console.error("Error deleting schedule:", error);
      toast.error("Erro ao remover agendamento");
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user || !isApproved) {
    navigate("/dashboard");
    return null;
  }

  if (!videoId) {
    navigate("/dashboard");
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="font-bold text-lg">Agendar Publicação</h1>
              <p className="text-xs text-muted-foreground">
                {video?.title || "Carregando..."}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="container px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Video Info */}
          {video && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{video.title}</CardTitle>
                <CardDescription className="line-clamp-2">
                  {video.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {video.hashtags?.slice(0, 5).map((tag, i) => (
                    <Badge key={i} variant="secondary">{tag}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Platform Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Novo Agendamento
              </CardTitle>
              <CardDescription>
                Selecione as plataformas e defina data/hora para publicação
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Platforms */}
              <div className="space-y-3">
                <Label>Plataformas</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {PLATFORMS.map(platform => {
                    const isConnected = connectedPlatforms.includes(platform.id);
                    const isSelected = selectedPlatforms.includes(platform.id);
                    
                    return (
                      <button
                        key={platform.id}
                        onClick={() => handlePlatformToggle(platform.id)}
                        disabled={!isConnected}
                        className={`p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                          isSelected
                            ? "border-primary bg-primary/10"
                            : isConnected
                            ? "border-border hover:border-primary/50"
                            : "border-border opacity-50 cursor-not-allowed"
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-full ${platform.color} flex items-center justify-center text-white`}>
                          {platform.icon}
                        </div>
                        <span className="text-sm font-medium">{platform.name}</span>
                        {!isConnected && (
                          <Badge variant="outline" className="text-xs">
                            Não conectado
                          </Badge>
                        )}
                        {isSelected && (
                          <Check className="w-4 h-4 text-primary" />
                        )}
                      </button>
                    );
                  })}
                </div>
                {connectedPlatforms.length === 0 && (
                  <div className="flex items-center gap-2 text-yellow-500 text-sm">
                    <AlertCircle className="w-4 h-4" />
                    <span>Você precisa conectar suas redes sociais primeiro</span>
                  </div>
                )}
              </div>

              {/* Date/Time */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Data</Label>
                  <Input
                    id="date"
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    min={new Date().toISOString().split("T")[0]}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="time">Horário</Label>
                  <Input
                    id="time"
                    type="time"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="timezone">Fuso Horário</Label>
                  <Select value={timezone} onValueChange={setTimezone}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TIMEZONES.map(tz => (
                        <SelectItem key={tz.value} value={tz.value}>
                          {tz.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                onClick={handleSchedule}
                disabled={isSubmitting || selectedPlatforms.length === 0 || !scheduledDate || !scheduledTime}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500"
              >
                {isSubmitting ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                ) : (
                  <Clock className="w-4 h-4 mr-2" />
                )}
                Agendar Publicação
              </Button>
            </CardContent>
          </Card>

          {/* Scheduled Posts */}
          {schedules.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Agendamentos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {schedules.map(schedule => {
                    const platform = PLATFORMS.find(p => p.id === schedule.platform);
                    
                    return (
                      <div
                        key={schedule.id}
                        className="flex items-center justify-between p-4 bg-secondary/30 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full ${platform?.color} flex items-center justify-center text-white`}>
                            {platform?.icon}
                          </div>
                          <div>
                            <p className="font-medium">{platform?.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(schedule.scheduled_at).toLocaleString("pt-BR")}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge
                            className={
                              schedule.status === "scheduled"
                                ? "bg-blue-500/20 text-blue-400"
                                : schedule.status === "published"
                                ? "bg-green-500/20 text-green-400"
                                : "bg-red-500/20 text-red-400"
                            }
                          >
                            {schedule.status === "scheduled" ? "Agendado" : 
                             schedule.status === "published" ? "Publicado" : "Erro"}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteSchedule(schedule.id)}
                          >
                            Remover
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Connect Platforms */}
          <Card>
            <CardHeader>
              <CardTitle>Conectar Redes Sociais</CardTitle>
              <CardDescription>
                Para publicar automaticamente, conecte suas contas das redes sociais
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Para integração completa com as redes sociais, você precisará fornecer as chaves de API de cada plataforma.
                Entre em contato com o administrador para configurar suas credenciais.
              </p>
              <Button variant="outline" onClick={() => navigate("/settings")}>
                Gerenciar Conexões
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
