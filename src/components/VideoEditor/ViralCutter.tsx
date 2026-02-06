import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { 
  Search, 
  Scissors, 
  Sparkles, 
  TrendingUp, 
  Play, 
  Clock, 
  Layers,
  Zap,
  Music,
  Type,
  Film,
  Target,
  BarChart3,
  Loader2,
  Video,
  Eye,
  ThumbsUp,
  Share2,
  Palette,
  Settings2
} from "lucide-react";

interface KeyMoment {
  timestamp: string;
  description: string;
  technique: string;
}

interface TopVideo {
  id: number;
  title: string;
  platform: string;
  estimatedViews: string;
  viralScore: number;
  mainHook: string;
  keyMoments: KeyMoment[];
  editingStyle: string;
  whyViral: string;
}

interface CutSequence {
  order: number;
  type: string;
  duration: string;
  description: string;
  visualStyle: string;
  audioSync: string;
  textOverlay: string;
}

interface AnalysisResult {
  topVideos?: TopVideo[];
  nicheInsights?: {
    avgDuration: string;
    bestHookType: string;
    popularTransitions: string[];
    audioTrends: string;
    optimalPostTime: string;
  };
  mixSuggestions?: {
    structure: { section: string; duration: string; content: string; technique: string }[];
    transitions: string[];
    audioRecommendations: string[];
    textOverlays: string[];
  };
  videoBlueprint?: {
    title: string;
    duration: string;
    format: string;
    style: string;
  };
  cutSequence?: CutSequence[];
  mixingPlan?: {
    layers: { layer: string; description: string }[];
    transitions: { from: number; to: number; type: string; duration: string }[];
    colorGrading: string;
    soundtrack: { genre: string; bpm: string; mood: string };
  };
  viralElements?: {
    psychologicalTriggers: string[];
    retentionTechniques: string[];
    shareabilityFactors: string[];
    algorithmOptimization: string[];
  };
}

export const ViralCutter = () => {
  const [niche, setNiche] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [searchResults, setSearchResults] = useState<AnalysisResult | null>(null);
  const [mixPlan, setMixPlan] = useState<AnalysisResult | null>(null);
  const [progress, setProgress] = useState(0);

  const searchViralVideos = async () => {
    if (!niche.trim()) {
      toast.error("Digite um nicho para pesquisar");
      return;
    }

    setIsSearching(true);
    setProgress(0);
    setSearchResults(null);

    const progressInterval = setInterval(() => {
      setProgress(prev => Math.min(prev + 10, 90));
    }, 500);

    try {
      const { data, error } = await supabase.functions.invoke('analyze-viral-cuts', {
        body: { niche, analysisType: 'search' }
      });

      if (error) throw error;

      setSearchResults(data);
      setProgress(100);
      toast.success("Análise concluída!", {
        description: `${data.topVideos?.length || 0} vídeos virais encontrados`
      });
    } catch (error) {
      console.error('Error:', error);
      toast.error("Erro ao pesquisar vídeos virais");
    } finally {
      clearInterval(progressInterval);
      setIsSearching(false);
    }
  };

  const generateMixPlan = async () => {
    if (!niche.trim()) {
      toast.error("Digite um nicho primeiro");
      return;
    }

    setIsGenerating(true);
    setProgress(0);
    setMixPlan(null);

    const progressInterval = setInterval(() => {
      setProgress(prev => Math.min(prev + 8, 90));
    }, 400);

    try {
      const { data, error } = await supabase.functions.invoke('analyze-viral-cuts', {
        body: { niche, analysisType: 'mix' }
      });

      if (error) throw error;

      setMixPlan(data);
      setProgress(100);
      toast.success("Plano de mixagem gerado!", {
        description: `${data.cutSequence?.length || 0} cortes planejados`
      });
    } catch (error) {
      console.error('Error:', error);
      toast.error("Erro ao gerar plano de mixagem");
    } finally {
      clearInterval(progressInterval);
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Section */}
      <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Scissors className="w-6 h-6 text-purple-400" />
            IA Cortes Virais
            <Badge className="ml-auto bg-gradient-to-r from-purple-500 to-pink-500">
              <Sparkles className="w-3 h-3 mr-1" />
              AI Powered
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Pesquise vídeos virais bem ranqueados no Google e gere um plano de cortes e mixagem otimizado para viralização.
          </p>
          
          <div className="flex gap-2">
            <Input
              placeholder="Digite o nicho (ex: receitas fitness, crypto, humor...)"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              className="flex-1"
              onKeyDown={(e) => e.key === 'Enter' && searchViralVideos()}
            />
            <Button 
              onClick={searchViralVideos}
              disabled={isSearching || isGenerating}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
            >
              {isSearching ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Search className="w-4 h-4 mr-2" />
                  Pesquisar
                </>
              )}
            </Button>
            <Button 
              onClick={generateMixPlan}
              disabled={isSearching || isGenerating}
              variant="outline"
              className="border-purple-500/50 hover:bg-purple-500/10"
            >
              {isGenerating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Layers className="w-4 h-4 mr-2" />
                  Gerar Mix
                </>
              )}
            </Button>
          </div>

          {(isSearching || isGenerating) && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  {isSearching ? "Analisando vídeos virais..." : "Gerando plano de mixagem..."}
                </span>
                <span className="text-primary font-medium">{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Results Tabs */}
      {(searchResults || mixPlan) && (
        <Tabs defaultValue={searchResults ? "videos" : "mix"} className="space-y-4">
          <TabsList className="grid grid-cols-4 w-full max-w-2xl">
            <TabsTrigger value="videos" disabled={!searchResults}>
              <Video className="w-4 h-4 mr-2" />
              Vídeos Virais
            </TabsTrigger>
            <TabsTrigger value="insights" disabled={!searchResults}>
              <BarChart3 className="w-4 h-4 mr-2" />
              Insights
            </TabsTrigger>
            <TabsTrigger value="mix" disabled={!mixPlan}>
              <Scissors className="w-4 h-4 mr-2" />
              Plano de Cortes
            </TabsTrigger>
            <TabsTrigger value="export" disabled={!mixPlan}>
              <Settings2 className="w-4 h-4 mr-2" />
              Mixagem
            </TabsTrigger>
          </TabsList>

          {/* Viral Videos Tab */}
          <TabsContent value="videos">
            <ScrollArea className="h-[500px]">
              <div className="space-y-4">
                {searchResults?.topVideos?.map((video) => (
                  <Card key={video.id} className="bg-card/50 border-border/50">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center shrink-0">
                          <Play className="w-8 h-8 text-purple-400" />
                        </div>
                        <div className="flex-1 space-y-2">
                          <div className="flex items-start justify-between">
                            <h3 className="font-medium">{video.title}</h3>
                            <Badge 
                              variant="outline" 
                              className={video.viralScore >= 90 ? "border-green-500 text-green-400" : "border-yellow-500 text-yellow-400"}
                            >
                              <TrendingUp className="w-3 h-3 mr-1" />
                              {video.viralScore}%
                            </Badge>
                          </div>
                          
                          <div className="flex gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Eye className="w-3 h-3" />
                              {video.estimatedViews}
                            </span>
                            <span className="capitalize">{video.platform}</span>
                          </div>

                          <p className="text-sm text-muted-foreground">
                            <strong>Hook:</strong> {video.mainHook}
                          </p>

                          <div className="space-y-1">
                            <p className="text-xs font-medium text-muted-foreground">Momentos-Chave:</p>
                            <div className="flex flex-wrap gap-2">
                              {video.keyMoments?.slice(0, 3).map((moment, idx) => (
                                <Badge key={idx} variant="secondary" className="text-xs">
                                  <Clock className="w-3 h-3 mr-1" />
                                  {moment.timestamp} - {moment.technique}
                                </Badge>
                              ))}
                            </div>
                          </div>

                          <p className="text-xs text-green-400 mt-2">
                            <Sparkles className="w-3 h-3 inline mr-1" />
                            {video.whyViral}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Insights Tab */}
          <TabsContent value="insights">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {searchResults?.nicheInsights && (
                <>
                  <Card className="bg-card/50">
                    <CardContent className="p-4 space-y-3">
                      <h3 className="font-medium flex items-center gap-2">
                        <Clock className="w-4 h-4 text-blue-400" />
                        Duração Ideal
                      </h3>
                      <p className="text-2xl font-bold text-blue-400">
                        {searchResults.nicheInsights.avgDuration}
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-card/50">
                    <CardContent className="p-4 space-y-3">
                      <h3 className="font-medium flex items-center gap-2">
                        <Zap className="w-4 h-4 text-yellow-400" />
                        Melhor Tipo de Hook
                      </h3>
                      <p className="text-lg text-yellow-400">
                        {searchResults.nicheInsights.bestHookType}
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-card/50">
                    <CardContent className="p-4 space-y-3">
                      <h3 className="font-medium flex items-center gap-2">
                        <Music className="w-4 h-4 text-green-400" />
                        Tendências de Áudio
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {searchResults.nicheInsights.audioTrends}
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-card/50">
                    <CardContent className="p-4 space-y-3">
                      <h3 className="font-medium flex items-center gap-2">
                        <Target className="w-4 h-4 text-purple-400" />
                        Melhor Horário
                      </h3>
                      <p className="text-lg text-purple-400">
                        {searchResults.nicheInsights.optimalPostTime}
                      </p>
                    </CardContent>
                  </Card>
                </>
              )}

              {searchResults?.nicheInsights?.popularTransitions && (
                <Card className="bg-card/50 md:col-span-2">
                  <CardContent className="p-4 space-y-3">
                    <h3 className="font-medium flex items-center gap-2">
                      <Film className="w-4 h-4 text-pink-400" />
                      Transições Populares
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {searchResults.nicheInsights.popularTransitions.map((t, i) => (
                        <Badge key={i} variant="outline" className="border-pink-500/50">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {searchResults?.mixSuggestions && (
                <Card className="bg-card/50 md:col-span-2">
                  <CardContent className="p-4 space-y-3">
                    <h3 className="font-medium flex items-center gap-2">
                      <Layers className="w-4 h-4 text-cyan-400" />
                      Estrutura Recomendada
                    </h3>
                    <div className="space-y-2">
                      {searchResults.mixSuggestions.structure.map((s, i) => (
                        <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-secondary/30">
                          <Badge variant="outline" className="w-20 justify-center">
                            {s.duration}
                          </Badge>
                          <span className="font-medium text-sm">{s.section}</span>
                          <span className="text-sm text-muted-foreground flex-1">{s.content}</span>
                          <Badge variant="secondary" className="text-xs">
                            {s.technique}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Cut Plan Tab */}
          <TabsContent value="mix">
            <div className="space-y-4">
              {mixPlan?.videoBlueprint && (
                <Card className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border-blue-500/30">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-lg">{mixPlan.videoBlueprint.title}</h3>
                        <div className="flex gap-4 mt-2 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {mixPlan.videoBlueprint.duration}
                          </span>
                          <span className="flex items-center gap-1">
                            <Film className="w-3 h-3" />
                            {mixPlan.videoBlueprint.format}
                          </span>
                          <span className="flex items-center gap-1">
                            <Palette className="w-3 h-3" />
                            {mixPlan.videoBlueprint.style}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <ScrollArea className="h-[400px]">
                <div className="space-y-3">
                  {mixPlan?.cutSequence?.map((cut) => (
                    <Card key={cut.order} className="bg-card/50 border-border/50">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold shrink-0">
                            {cut.order}
                          </div>
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center justify-between">
                              <Badge className="capitalize">{cut.type}</Badge>
                              <span className="text-sm text-muted-foreground">
                                <Clock className="w-3 h-3 inline mr-1" />
                                {cut.duration}
                              </span>
                            </div>
                            <p className="text-sm">{cut.description}</p>
                            <div className="flex flex-wrap gap-2 text-xs">
                              <Badge variant="outline" className="border-purple-500/50">
                                <Film className="w-3 h-3 mr-1" />
                                {cut.visualStyle}
                              </Badge>
                              <Badge variant="outline" className="border-green-500/50">
                                <Music className="w-3 h-3 mr-1" />
                                {cut.audioSync}
                              </Badge>
                              {cut.textOverlay && (
                                <Badge variant="outline" className="border-yellow-500/50">
                                  <Type className="w-3 h-3 mr-1" />
                                  {cut.textOverlay}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </div>
          </TabsContent>

          {/* Mixing Tab */}
          <TabsContent value="export">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mixPlan?.mixingPlan && (
                <>
                  <Card className="bg-card/50">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Layers className="w-4 h-4" />
                        Camadas de Edição
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {mixPlan.mixingPlan.layers.map((layer, i) => (
                        <div key={i} className="p-2 rounded bg-secondary/30">
                          <span className="font-medium capitalize">{layer.layer}:</span>
                          <span className="text-sm text-muted-foreground ml-2">{layer.description}</span>
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  <Card className="bg-card/50">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Music className="w-4 h-4" />
                        Trilha Sonora
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="p-2 rounded bg-secondary/30">
                          <p className="text-xs text-muted-foreground">Gênero</p>
                          <p className="font-medium">{mixPlan.mixingPlan.soundtrack.genre}</p>
                        </div>
                        <div className="p-2 rounded bg-secondary/30">
                          <p className="text-xs text-muted-foreground">BPM</p>
                          <p className="font-medium">{mixPlan.mixingPlan.soundtrack.bpm}</p>
                        </div>
                        <div className="p-2 rounded bg-secondary/30">
                          <p className="text-xs text-muted-foreground">Mood</p>
                          <p className="font-medium">{mixPlan.mixingPlan.soundtrack.mood}</p>
                        </div>
                      </div>
                      <div className="p-2 rounded bg-secondary/30">
                        <p className="text-xs text-muted-foreground">Color Grading</p>
                        <p className="text-sm">{mixPlan.mixingPlan.colorGrading}</p>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}

              {mixPlan?.viralElements && (
                <>
                  <Card className="bg-card/50">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Zap className="w-4 h-4 text-yellow-400" />
                        Gatilhos Psicológicos
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {mixPlan.viralElements.psychologicalTriggers.map((t, i) => (
                          <Badge key={i} variant="secondary">{t}</Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-card/50">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Eye className="w-4 h-4 text-blue-400" />
                        Técnicas de Retenção
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {mixPlan.viralElements.retentionTechniques.map((t, i) => (
                          <Badge key={i} variant="secondary">{t}</Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-card/50">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Share2 className="w-4 h-4 text-green-400" />
                        Fatores de Compartilhamento
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {mixPlan.viralElements.shareabilityFactors.map((t, i) => (
                          <Badge key={i} variant="secondary">{t}</Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-card/50">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-purple-400" />
                        Otimização de Algoritmo
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {mixPlan.viralElements.algorithmOptimization.map((t, i) => (
                          <Badge key={i} variant="secondary">{t}</Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
};
