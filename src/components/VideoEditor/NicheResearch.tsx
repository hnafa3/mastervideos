import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Search, 
  TrendingUp, 
  Crown, 
  Eye, 
  ThumbsUp,
  Sparkles,
  Loader2,
  Play,
  Lightbulb,
  Download,
  CheckCircle2
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { VideoPlayerModal } from "./VideoPlayerModal";

interface NicheResearchProps {
  onVideoGenerated?: () => void;
}

interface RankedVideo {
  id: number;
  title: string;
  views: string;
  likes: string;
  engagement: number;
  platform: "google" | "tiktok" | "youtube";
  viralScore: number;
  whyItWorks?: string;
}

interface NicheInsights {
  bestPlatform: string;
  bestFormat: string;
  bestHook: string;
  avgViralScore: number;
}

export const NicheResearch = ({ onVideoGenerated }: NicheResearchProps = {}) => {
  const [niche, setNiche] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [rankedVideos, setRankedVideos] = useState<RankedVideo[]>([]);
  const [selectedVideos, setSelectedVideos] = useState<number[]>([]);
  const [nicheInsights, setNicheInsights] = useState<NicheInsights | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [videoGenerated, setVideoGenerated] = useState(false);
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);
  const [generatedVideoData, setGeneratedVideoData] = useState<{
    title: string;
    niche: string;
    viralScore: number;
  } | null>(null);

  const handleSearch = async () => {
    if (!niche.trim()) {
      toast.error("Digite um nicho para pesquisar");
      return;
    }

    setIsSearching(true);
    setSelectedVideos([]);
    setNicheInsights(null);

    try {
      const { data, error } = await supabase.functions.invoke('search-niche-videos', {
        body: { niche: niche.trim() }
      });

      if (error) throw error;

      if (data.videos && Array.isArray(data.videos)) {
        setRankedVideos(data.videos);
        if (data.nicheInsights) {
          setNicheInsights(data.nicheInsights);
        }
        toast.success(`Top ${data.videos.length} vídeos encontrados para "${niche}"`);
      } else {
        throw new Error('Formato de resposta inválido');
      }
    } catch (error) {
      console.error('Search error:', error);
      toast.error("Erro ao buscar vídeos. Tente novamente.");
    } finally {
      setIsSearching(false);
    }
  };

  const toggleVideoSelection = (id: number) => {
    setSelectedVideos(prev => 
      prev.includes(id) 
        ? prev.filter(v => v !== id)
        : prev.length < 3 
          ? [...prev, id]
          : prev
    );
  };

  const handleGenerateFromSelected = async () => {
    if (selectedVideos.length === 0) {
      toast.error("Selecione pelo menos 1 vídeo para gerar");
      return;
    }

    const selectedTitles = rankedVideos
      .filter(v => selectedVideos.includes(v.id))
      .map(v => v.title);

    setIsGenerating(true);
    setGenerationProgress(0);

    // Simulate video generation progress
    const progressSteps = [
      { progress: 10, message: "Analisando referências..." },
      { progress: 25, message: "Extraindo padrões virais..." },
      { progress: 40, message: "Gerando roteiro com IA..." },
      { progress: 55, message: "Criando cenas do vídeo..." },
      { progress: 70, message: "Aplicando efeitos visuais..." },
      { progress: 85, message: "Adicionando áudio e música..." },
      { progress: 95, message: "Finalizando renderização..." },
      { progress: 100, message: "Vídeo gerado com sucesso!" },
    ];

    for (const step of progressSteps) {
      await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 400));
      setGenerationProgress(step.progress);
      if (step.progress === 100) {
        toast.success(step.message, {
          description: `Baseado em ${selectedVideos.length} referências virais`
        });
      }
    }

    // Save video to database
    const selectedRefs = rankedVideos.filter(v => selectedVideos.includes(v.id));
    const avgViralScore = Math.round(selectedRefs.reduce((acc, v) => acc + v.viralScore, 0) / selectedRefs.length);
    const videoTitle = `Vídeo Viral - ${niche}`;
    
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Você precisa estar logado para gerar vídeos");
        return;
      }

      const { error } = await supabase.from('generated_videos').insert({
        title: videoTitle,
        niche: niche,
        references_used: selectedVideos.length,
        viral_score: avgViralScore,
        user_id: user.id,
      });

      if (error) throw error;
      
      // Save generated video data for player
      setGeneratedVideoData({
        title: videoTitle,
        niche: niche,
        viralScore: avgViralScore,
      });
      
      onVideoGenerated?.();
    } catch (error) {
      console.error('Error saving video:', error);
    }

    setIsGenerating(false);
    setGenerationProgress(0);
    setVideoGenerated(true);
  };

  const handleWatchVideo = () => {
    setIsPlayerOpen(true);
  };

  const handleDownloadVideo = () => {
    toast.success("Iniciando download...", {
      description: "Seu vídeo será baixado em alta qualidade"
    });
  };

  const handleGenerateNew = () => {
    setVideoGenerated(false);
    setSelectedVideos([]);
    setGeneratedVideoData(null);
  };

  const getProgressMessage = () => {
    if (generationProgress <= 10) return "Analisando referências...";
    if (generationProgress <= 25) return "Extraindo padrões virais...";
    if (generationProgress <= 40) return "Gerando roteiro com IA...";
    if (generationProgress <= 55) return "Criando cenas do vídeo...";
    if (generationProgress <= 70) return "Aplicando efeitos visuais...";
    if (generationProgress <= 85) return "Adicionando áudio e música...";
    if (generationProgress <= 95) return "Finalizando renderização...";
    return "Vídeo gerado com sucesso!";
  };

  const getPlatformColor = (platform: string) => {
    switch (platform) {
      case "google": return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "youtube": return "bg-red-500/20 text-red-400 border-red-500/30";
      case "tiktok": return "bg-cyan-500/20 text-cyan-400 border-cyan-500/30";
      default: return "";
    }
  };

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Crown className="w-4 h-4 text-yellow-500" />
          Pesquisa de Nicho - Top Vídeos Ranqueados
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search Input */}
        <div className="flex gap-2">
          <Input
            placeholder="Digite seu nicho (ex: marketing digital, emagrecimento, finanças...)"
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
            className="flex-1"
          />
          <Button 
            onClick={handleSearch} 
            disabled={isSearching}
            className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600"
          >
            {isSearching ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Search className="w-4 h-4" />
            )}
            <span className="ml-2">Buscar Top 5</span>
          </Button>
        </div>

        {/* Niche Insights */}
        {nicheInsights && (
          <div className="p-4 rounded-lg bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20">
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb className="w-4 h-4 text-yellow-500" />
              <span className="text-sm font-medium">Insights do Nicho "{niche}"</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="bg-background/50 p-2 rounded">
                <span className="text-muted-foreground">Melhor Plataforma</span>
                <p className="font-medium capitalize">{nicheInsights.bestPlatform}</p>
              </div>
              <div className="bg-background/50 p-2 rounded">
                <span className="text-muted-foreground">Melhor Formato</span>
                <p className="font-medium">{nicheInsights.bestFormat}</p>
              </div>
              <div className="bg-background/50 p-2 rounded">
                <span className="text-muted-foreground">Melhor Gancho</span>
                <p className="font-medium">{nicheInsights.bestHook}</p>
              </div>
              <div className="bg-background/50 p-2 rounded">
                <span className="text-muted-foreground">Score Médio</span>
                <p className="font-medium text-green-400">{nicheInsights.avgViralScore}%</p>
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        {rankedVideos.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Selecione até 3 vídeos para usar como referência
              </p>
              <Badge variant="outline" className="text-xs">
                {selectedVideos.length}/3 selecionados
              </Badge>
            </div>

            {rankedVideos.map((video, index) => (
              <div
                key={video.id}
                onClick={() => toggleVideoSelection(video.id)}
                className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                  selectedVideos.includes(video.id)
                    ? "border-primary bg-primary/10"
                    : "border-border/50 hover:border-border bg-secondary/20"
                }`}
              >
                {/* Rank Badge */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                  index < 3 
                    ? "bg-gradient-to-br from-yellow-500 to-orange-500 text-white" 
                    : "bg-secondary text-muted-foreground"
                }`}>
                  {index + 1}
                </div>

                {/* Thumbnail Placeholder */}
                <div className="relative w-16 h-10 bg-secondary rounded overflow-hidden flex-shrink-0">
                  <div className="w-full h-full bg-gradient-to-br from-primary/20 to-secondary flex items-center justify-center">
                    <Play className="w-4 h-4 text-muted-foreground" />
                  </div>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{video.title}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Eye className="w-3 h-3" /> {video.views}
                    </span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <ThumbsUp className="w-3 h-3" /> {video.likes}
                    </span>
                    <Badge variant="outline" className={`text-xs ${getPlatformColor(video.platform)}`}>
                      {video.platform}
                    </Badge>
                  </div>
                </div>

                {/* Viral Score */}
                <div className="text-right flex-shrink-0">
                  <div className="flex items-center gap-1 text-sm font-bold text-green-400">
                    <TrendingUp className="w-4 h-4" />
                    {video.viralScore}%
                  </div>
                  <Progress value={video.viralScore} className="w-16 h-1 mt-1" />
                </div>
              </div>
            ))}

            {/* Generate Button with Progress */}
            {isGenerating ? (
              <div className="space-y-3 p-4 rounded-lg bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/30">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
                    <span className="text-sm font-medium">{getProgressMessage()}</span>
                  </div>
                  <span className="text-lg font-bold text-purple-400">{generationProgress}%</span>
                </div>
                <Progress value={generationProgress} className="h-3" />
                <p className="text-xs text-muted-foreground text-center">
                  Gerando vídeo viral baseado em {selectedVideos.length} referências...
                </p>
              </div>
            ) : videoGenerated ? (
              <div className="space-y-3 p-4 rounded-lg bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30">
                <div className="flex items-center gap-2 justify-center">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  <span className="text-sm font-medium text-green-400">Vídeo gerado com sucesso!</span>
                </div>
                <div className="flex gap-3">
                  <Button 
                    onClick={handleWatchVideo}
                    className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Assistir Vídeo
                  </Button>
                  <Button 
                    onClick={handleDownloadVideo}
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Baixar Vídeo
                  </Button>
                </div>
                <Button 
                  onClick={handleGenerateNew}
                  variant="outline"
                  className="w-full"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Gerar Novo Vídeo
                </Button>
              </div>
            ) : (
              <Button 
                onClick={handleGenerateFromSelected}
                disabled={selectedVideos.length === 0}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Gerar Vídeo Viral com IA ({selectedVideos.length} referências)
              </Button>
            )}
          </div>
        )}

        {/* Empty State */}
        {rankedVideos.length === 0 && !isSearching && (
          <div className="text-center py-8 text-muted-foreground">
            <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Digite um nicho e busque os vídeos mais bem ranqueados</p>
            <p className="text-xs mt-1">A IA irá analisar Google, YouTube e TikTok</p>
          </div>
        )}
      </CardContent>

      {/* Video Player Modal */}
      <VideoPlayerModal
        isOpen={isPlayerOpen}
        onClose={() => setIsPlayerOpen(false)}
        videoTitle={generatedVideoData?.title || "Vídeo Viral"}
        niche={generatedVideoData?.niche}
        viralScore={generatedVideoData?.viralScore}
      />
    </Card>
  );
};
