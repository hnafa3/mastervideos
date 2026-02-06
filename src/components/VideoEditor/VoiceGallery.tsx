import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Play, 
  Pause, 
  Search,
  Heart,
  Star,
  Globe,
  User,
  Mic,
  Sparkles
} from "lucide-react";

interface VoiceSample {
  id: string;
  name: string;
  description: string;
  language: string;
  accent?: string;
  gender: "male" | "female" | "neutral";
  style: string;
  rating: number;
  uses: number;
  isFavorite: boolean;
  tags: string[];
}

const voiceSamples: VoiceSample[] = [
  {
    id: "1",
    name: "Lucas Narrador",
    description: "Voz masculina profissional para narrações",
    language: "pt-BR",
    accent: "São Paulo",
    gender: "male",
    style: "Narração",
    rating: 4.9,
    uses: 12500,
    isFavorite: false,
    tags: ["profissional", "narração", "documentário"]
  },
  {
    id: "2",
    name: "Ana Comercial",
    description: "Voz feminina energética para comerciais",
    language: "pt-BR",
    accent: "Rio de Janeiro",
    gender: "female",
    style: "Comercial",
    rating: 4.8,
    uses: 9800,
    isFavorite: true,
    tags: ["energética", "comercial", "jovem"]
  },
  {
    id: "3",
    name: "Pedro Podcast",
    description: "Voz conversacional para podcasts e vlogs",
    language: "pt-BR",
    gender: "male",
    style: "Conversacional",
    rating: 4.7,
    uses: 7600,
    isFavorite: false,
    tags: ["casual", "podcast", "amigável"]
  },
  {
    id: "4",
    name: "Maria Tutorial",
    description: "Voz clara e didática para tutoriais",
    language: "pt-BR",
    accent: "Mineiro",
    gender: "female",
    style: "Tutorial",
    rating: 4.9,
    uses: 15200,
    isFavorite: true,
    tags: ["didático", "tutorial", "educativo"]
  },
  {
    id: "5",
    name: "Carlos Épico",
    description: "Voz dramática para trailers e apresentações",
    language: "pt-BR",
    gender: "male",
    style: "Épico",
    rating: 4.8,
    uses: 5400,
    isFavorite: false,
    tags: ["dramático", "trailer", "épico"]
  },
  {
    id: "6",
    name: "Julia Kids",
    description: "Voz suave e amigável para conteúdo infantil",
    language: "pt-BR",
    gender: "female",
    style: "Infantil",
    rating: 4.6,
    uses: 8900,
    isFavorite: false,
    tags: ["infantil", "suave", "carinhoso"]
  },
  {
    id: "7",
    name: "Roberto News",
    description: "Voz autoritária para notícias e jornalismo",
    language: "pt-BR",
    accent: "Brasília",
    gender: "male",
    style: "Jornalístico",
    rating: 4.7,
    uses: 6200,
    isFavorite: false,
    tags: ["sério", "notícias", "formal"]
  },
  {
    id: "8",
    name: "Fernanda ASMR",
    description: "Voz relaxante e suave para ASMR",
    language: "pt-BR",
    gender: "female",
    style: "ASMR",
    rating: 4.9,
    uses: 11300,
    isFavorite: true,
    tags: ["relaxante", "asmr", "sussurro"]
  },
];

export const VoiceGallery = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(
    new Set(voiceSamples.filter(v => v.isFavorite).map(v => v.id))
  );

  const styles = [...new Set(voiceSamples.map(v => v.style))];

  const filteredVoices = voiceSamples.filter(voice => {
    const matchesSearch = voice.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      voice.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      voice.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesStyle = !selectedStyle || voice.style === selectedStyle;
    
    return matchesSearch && matchesStyle;
  });

  const toggleFavorite = (id: string) => {
    setFavorites(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const togglePlay = (id: string) => {
    setPlayingId(prev => prev === id ? null : id);
  };

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mic className="w-5 h-5 text-primary" />
          Galeria de Vozes
          <Badge variant="secondary" className="ml-auto">
            {voiceSamples.length} vozes
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search and Filters */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar vozes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex gap-2 flex-wrap">
            <Button
              variant={selectedStyle === null ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedStyle(null)}
            >
              Todas
            </Button>
            {styles.map((style) => (
              <Button
                key={style}
                variant={selectedStyle === style ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedStyle(style)}
              >
                {style}
              </Button>
            ))}
          </div>
        </div>

        {/* Voice List */}
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-3">
            {filteredVoices.map((voice) => (
              <div
                key={voice.id}
                className="p-4 rounded-lg bg-secondary/30 border border-border/50 hover:border-primary/50 transition-colors"
              >
                <div className="flex items-start gap-4">
                  {/* Play Button */}
                  <Button
                    size="icon"
                    variant="outline"
                    className="w-12 h-12 rounded-full shrink-0"
                    onClick={() => togglePlay(voice.id)}
                  >
                    {playingId === voice.id ? (
                      <Pause className="w-5 h-5" />
                    ) : (
                      <Play className="w-5 h-5 ml-0.5" />
                    )}
                  </Button>

                  {/* Voice Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium truncate">{voice.name}</h4>
                      <Badge variant="secondary" className="shrink-0">
                        {voice.gender === "male" ? "♂" : voice.gender === "female" ? "♀" : "◎"} {voice.style}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-1">
                      {voice.description}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Globe className="w-3 h-3" />
                        {voice.language}
                        {voice.accent && ` • ${voice.accent}`}
                      </span>
                      <span className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-yellow-500" />
                        {voice.rating}
                      </span>
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {(voice.uses / 1000).toFixed(1)}k usos
                      </span>
                    </div>
                    <div className="flex gap-1 mt-2 flex-wrap">
                      {voice.tags.map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 shrink-0">
                    <Button
                      size="icon"
                      variant="ghost"
                      className={favorites.has(voice.id) ? "text-red-500" : ""}
                      onClick={() => toggleFavorite(voice.id)}
                    >
                      <Heart className={`w-4 h-4 ${favorites.has(voice.id) ? "fill-current" : ""}`} />
                    </Button>
                    <Button size="sm" className="text-xs">
                      <Sparkles className="w-3 h-3 mr-1" />
                      Usar
                    </Button>
                  </div>
                </div>

                {/* Audio Waveform Visualization (when playing) */}
                {playingId === voice.id && (
                  <div className="mt-3 pt-3 border-t border-border/50">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-8 bg-secondary/50 rounded overflow-hidden">
                        <div className="h-full flex items-center justify-center gap-0.5">
                          {Array.from({ length: 40 }).map((_, i) => (
                            <div
                              key={i}
                              className="w-1 bg-primary rounded-full animate-pulse"
                              style={{
                                height: `${Math.random() * 100}%`,
                                animationDelay: `${i * 50}ms`
                              }}
                            />
                          ))}
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground">0:03 / 0:08</span>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {filteredVoices.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <Mic className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Nenhuma voz encontrada</p>
                <p className="text-sm">Tente ajustar os filtros de busca</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
