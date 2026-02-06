import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { 
  Video, 
  Scissors, 
  RotateCcw, 
  RotateCw, 
  Maximize, 
  Crop,
  Palette,
  Sparkles,
  Layers,
  Type
} from "lucide-react";
import { useState } from "react";

export const VideoControls = () => {
  const [brightness, setBrightness] = useState([50]);
  const [contrast, setContrast] = useState([50]);
  const [saturation, setSaturation] = useState([50]);

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Video className="w-5 h-5 text-primary" />
          Controles de Vídeo
          <span className="text-xs bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-400 px-2 py-0.5 rounded-full ml-auto">
            VEO3 AI
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Quick Edit Actions */}
        <div className="grid grid-cols-4 gap-2">
          <Button variant="outline" size="sm" className="flex-col h-auto py-2">
            <Scissors className="w-4 h-4 mb-1" />
            <span className="text-xs">Cortar</span>
          </Button>
          <Button variant="outline" size="sm" className="flex-col h-auto py-2">
            <Crop className="w-4 h-4 mb-1" />
            <span className="text-xs">Crop</span>
          </Button>
          <Button variant="outline" size="sm" className="flex-col h-auto py-2">
            <RotateCcw className="w-4 h-4 mb-1" />
            <span className="text-xs">Girar</span>
          </Button>
          <Button variant="outline" size="sm" className="flex-col h-auto py-2">
            <Maximize className="w-4 h-4 mb-1" />
            <span className="text-xs">Resize</span>
          </Button>
        </div>

        {/* Color Adjustments */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Palette className="w-4 h-4 text-muted-foreground" />
            Ajustes de Cor
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Brilho</span>
              <span className="text-muted-foreground">{brightness}%</span>
            </div>
            <Slider value={brightness} onValueChange={setBrightness} max={100} step={1} />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Contraste</span>
              <span className="text-muted-foreground">{contrast}%</span>
            </div>
            <Slider value={contrast} onValueChange={setContrast} max={100} step={1} />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Saturação</span>
              <span className="text-muted-foreground">{saturation}%</span>
            </div>
            <Slider value={saturation} onValueChange={setSaturation} max={100} step={1} />
          </div>
        </div>

        {/* AI Features */}
        <div className="grid grid-cols-2 gap-2 pt-2">
          <Button variant="outline" size="sm" className="w-full">
            <Sparkles className="w-4 h-4 mr-1" />
            AI Enhance
          </Button>
          <Button variant="outline" size="sm" className="w-full">
            <Layers className="w-4 h-4 mr-1" />
            Efeitos
          </Button>
          <Button variant="outline" size="sm" className="w-full">
            <Type className="w-4 h-4 mr-1" />
            Legendas AI
          </Button>
          <Button variant="outline" size="sm" className="w-full">
            <RotateCw className="w-4 h-4 mr-1" />
            Transições
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
