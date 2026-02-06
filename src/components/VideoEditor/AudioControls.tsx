import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { 
  Volume2, 
  VolumeX, 
  Music, 
  Mic, 
  AudioWaveform, 
  SlidersHorizontal,
  Sparkles
} from "lucide-react";
import { useState } from "react";

export const AudioControls = () => {
  const [volume, setVolume] = useState([75]);
  const [bassBoost, setBassBoost] = useState([50]);
  const [voiceClarity, setVoiceClarity] = useState([60]);
  const [isMuted, setIsMuted] = useState(false);

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Music className="w-5 h-5 text-primary" />
          Controles de Áudio
          <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full ml-auto">
            Speechma AI
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Volume Principal */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8"
                onClick={() => setIsMuted(!isMuted)}
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </Button>
              <span className="text-sm font-medium">Volume</span>
            </div>
            <span className="text-sm text-muted-foreground">{volume}%</span>
          </div>
          <Slider
            value={volume}
            onValueChange={setVolume}
            max={100}
            step={1}
            className="cursor-pointer"
            disabled={isMuted}
          />
        </div>

        {/* Bass Boost */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AudioWaveform className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Bass Boost</span>
            </div>
            <span className="text-sm text-muted-foreground">{bassBoost}%</span>
          </div>
          <Slider
            value={bassBoost}
            onValueChange={setBassBoost}
            max={100}
            step={1}
            className="cursor-pointer"
          />
        </div>

        {/* Voice Clarity */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Mic className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Clareza da Voz</span>
            </div>
            <span className="text-sm text-muted-foreground">{voiceClarity}%</span>
          </div>
          <Slider
            value={voiceClarity}
            onValueChange={setVoiceClarity}
            max={100}
            step={1}
            className="cursor-pointer"
          />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-2 pt-2">
          <Button variant="outline" size="sm" className="w-full">
            <SlidersHorizontal className="w-4 h-4 mr-1" />
            Equalizar
          </Button>
          <Button variant="outline" size="sm" className="w-full">
            <Sparkles className="w-4 h-4 mr-1" />
            AI Enhance
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
