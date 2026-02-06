import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Mic, 
  Wand2, 
  Library,
  Sparkles,
  Zap
} from "lucide-react";
import { VoiceCloning } from "./VoiceCloning";
import { VoiceGallery } from "./VoiceGallery";

export const AIVoicePlayground = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-cyan-500/10 border-primary/20">
        <CardContent className="py-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <Mic className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
                    AI Voice Studio
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Clonagem de voz e Text-to-Speech com IA
                  </p>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline" className="bg-purple-500/10 border-purple-500/30">
                <Sparkles className="w-3 h-3 mr-1" />
                Voice Clone
              </Badge>
              <Badge variant="outline" className="bg-cyan-500/10 border-cyan-500/30">
                <Zap className="w-3 h-3 mr-1" />
                Sub-200ms
              </Badge>
              <Badge variant="outline" className="bg-pink-500/10 border-pink-500/30">
                <Wand2 className="w-3 h-3 mr-1" />
                Controle de Emoção
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs defaultValue="clone" className="space-y-6">
        <TabsList className="bg-secondary/50">
          <TabsTrigger value="clone" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Mic className="w-4 h-4 mr-2" />
            Clonagem de Voz
          </TabsTrigger>
          <TabsTrigger value="gallery" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Library className="w-4 h-4 mr-2" />
            Galeria de Vozes
          </TabsTrigger>
        </TabsList>

        <TabsContent value="clone" className="mt-0">
          <VoiceCloning />
        </TabsContent>

        <TabsContent value="gallery" className="mt-0">
          <VoiceGallery />
        </TabsContent>
      </Tabs>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-card/30 border-border/50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center shrink-0">
                <Mic className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Clonagem em 5 Segundos</h3>
                <p className="text-sm text-muted-foreground">
                  Grave ou faça upload de apenas 5 segundos de áudio para clonar qualquer voz.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/30 border-border/50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-pink-500/20 flex items-center justify-center shrink-0">
                <Wand2 className="w-5 h-5 text-pink-400" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Controle de Emoção</h3>
                <p className="text-sm text-muted-foreground">
                  Ajuste a intensidade emocional da voz de neutro a dramático.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/30 border-border/50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Latência Ultra-Baixa</h3>
                <p className="text-sm text-muted-foreground">
                  Geração de áudio em tempo real com latência inferior a 200ms.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
