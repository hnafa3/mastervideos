import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Youtube, 
  Instagram, 
  Facebook,
  Clock,
  Maximize,
  Video,
  Check
} from "lucide-react";

export type VideoModel = 
  | 'youtube_shorts' 
  | 'youtube_long' 
  | 'tiktok_viral' 
  | 'tiktok_story' 
  | 'instagram_reels' 
  | 'instagram_feed' 
  | 'instagram_stories' 
  | 'facebook_feed' 
  | 'facebook_shorts';

interface VideoModelConfig {
  id: VideoModel;
  name: string;
  description: string;
  duration: string;
  aspectRatio: string;
  platform: 'youtube' | 'tiktok' | 'instagram' | 'facebook';
}

const VIDEO_MODELS: VideoModelConfig[] = [
  // YouTube
  { 
    id: 'youtube_shorts', 
    name: 'Shorts', 
    description: 'Vídeos curtos verticais de até 60s', 
    duration: 'Até 60s', 
    aspectRatio: '9:16',
    platform: 'youtube'
  },
  { 
    id: 'youtube_long', 
    name: 'Longo', 
    description: 'Vídeos completos horizontais', 
    duration: '5-15 min', 
    aspectRatio: '16:9',
    platform: 'youtube'
  },
  // TikTok
  { 
    id: 'tiktok_viral', 
    name: 'Viral Curto', 
    description: 'Conteúdo rápido e impactante', 
    duration: 'Até 60s', 
    aspectRatio: '9:16',
    platform: 'tiktok'
  },
  { 
    id: 'tiktok_story', 
    name: 'Storytelling', 
    description: 'Narrativa envolvente', 
    duration: '1-3 min', 
    aspectRatio: '9:16',
    platform: 'tiktok'
  },
  // Instagram
  { 
    id: 'instagram_reels', 
    name: 'Reels', 
    description: 'Vídeos verticais dinâmicos', 
    duration: 'Até 90s', 
    aspectRatio: '9:16',
    platform: 'instagram'
  },
  { 
    id: 'instagram_feed', 
    name: 'Feed', 
    description: 'Vídeos para o feed principal', 
    duration: 'Até 60s', 
    aspectRatio: '1:1 ou 4:5',
    platform: 'instagram'
  },
  { 
    id: 'instagram_stories', 
    name: 'Stories', 
    description: 'Conteúdo efêmero de 24h', 
    duration: 'Até 15s', 
    aspectRatio: '9:16',
    platform: 'instagram'
  },
  // Facebook
  { 
    id: 'facebook_feed', 
    name: 'Feed', 
    description: 'Vídeos para o feed', 
    duration: '1-3 min', 
    aspectRatio: '16:9 ou 1:1',
    platform: 'facebook'
  },
  { 
    id: 'facebook_shorts', 
    name: 'Shorts', 
    description: 'Vídeos curtos verticais', 
    duration: 'Até 60s', 
    aspectRatio: '9:16',
    platform: 'facebook'
  },
];

interface VideoModelSelectorProps {
  selectedModel: VideoModel | null;
  onModelSelect: (model: VideoModel) => void;
}

export function VideoModelSelector({ selectedModel, onModelSelect }: VideoModelSelectorProps) {
  const [activeTab, setActiveTab] = useState<string>('youtube');

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'youtube':
        return <Youtube className="w-4 h-4" />;
      case 'tiktok':
        return <Video className="w-4 h-4" />;
      case 'instagram':
        return <Instagram className="w-4 h-4" />;
      case 'facebook':
        return <Facebook className="w-4 h-4" />;
      default:
        return <Video className="w-4 h-4" />;
    }
  };

  const platformModels = VIDEO_MODELS.filter(m => m.platform === activeTab);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Video className="w-5 h-5 text-primary" />
          Selecionar Modelo de Vídeo
        </CardTitle>
        <CardDescription>
          Escolha o formato ideal para a plataforma de destino
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-4 w-full mb-4">
            <TabsTrigger value="youtube" className="flex items-center gap-2">
              <Youtube className="w-4 h-4" />
              <span className="hidden sm:inline">YouTube</span>
            </TabsTrigger>
            <TabsTrigger value="tiktok" className="flex items-center gap-2">
              <Video className="w-4 h-4" />
              <span className="hidden sm:inline">TikTok</span>
            </TabsTrigger>
            <TabsTrigger value="instagram" className="flex items-center gap-2">
              <Instagram className="w-4 h-4" />
              <span className="hidden sm:inline">Instagram</span>
            </TabsTrigger>
            <TabsTrigger value="facebook" className="flex items-center gap-2">
              <Facebook className="w-4 h-4" />
              <span className="hidden sm:inline">Facebook</span>
            </TabsTrigger>
          </TabsList>

          {['youtube', 'tiktok', 'instagram', 'facebook'].map(platform => (
            <TabsContent key={platform} value={platform} className="mt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {VIDEO_MODELS.filter(m => m.platform === platform).map(model => (
                  <button
                    key={model.id}
                    onClick={() => onModelSelect(model.id)}
                    className={`p-4 rounded-lg border-2 transition-all text-left ${
                      selectedModel === model.id
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        {getPlatformIcon(platform)}
                        <span className="font-medium">{model.name}</span>
                      </div>
                      {selectedModel === model.id && (
                        <Check className="w-5 h-5 text-primary" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      {model.description}
                    </p>
                    <div className="flex gap-2 mt-3">
                      <Badge variant="secondary" className="text-xs">
                        <Clock className="w-3 h-3 mr-1" />
                        {model.duration}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        <Maximize className="w-3 h-3 mr-1" />
                        {model.aspectRatio}
                      </Badge>
                    </div>
                  </button>
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>

        {selectedModel && (
          <div className="mt-4 p-3 bg-primary/10 rounded-lg">
            <p className="text-sm">
              <span className="font-medium">Modelo selecionado: </span>
              {VIDEO_MODELS.find(m => m.id === selectedModel)?.name} - 
              {VIDEO_MODELS.find(m => m.id === selectedModel)?.description}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
