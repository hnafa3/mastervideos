import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Volume2,
  Maximize,
  Download,
  Share2
} from "lucide-react";
import { useState } from "react";

interface VideoPreviewProps {
  onDownload: () => void;
}

export const VideoPreview = ({ onDownload }: VideoPreviewProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState([35]);
  const [volume, setVolume] = useState([80]);

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50 overflow-hidden">
      {/* Video Display */}
      <div className="relative aspect-video bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mb-4 mx-auto animate-pulse">
              <Play className="w-8 h-8 text-primary ml-1" />
            </div>
            <p className="text-muted-foreground text-sm">Arraste um vídeo ou importe do TikTok/YouTube</p>
          </div>
        </div>
        
        {/* Watermark / Overlay */}
        <div className="absolute top-4 right-4 flex gap-2">
          <Button size="sm" variant="secondary" className="bg-black/50 hover:bg-black/70">
            <Share2 className="w-4 h-4 mr-1" />
            Compartilhar
          </Button>
          <Button 
            size="sm" 
            className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
            onClick={onDownload}
          >
            <Download className="w-4 h-4 mr-1" />
            Download
          </Button>
        </div>

        {/* Timestamp */}
        <div className="absolute bottom-20 right-4 text-white text-sm bg-black/50 px-2 py-1 rounded">
          01:23 / 03:45
        </div>
      </div>

      {/* Controls */}
      <div className="p-4 space-y-3">
        {/* Progress Bar */}
        <div className="space-y-1">
          <Slider
            value={progress}
            onValueChange={setProgress}
            max={100}
            step={0.1}
            className="cursor-pointer"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>01:23</span>
            <span>03:45</span>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button size="icon" variant="ghost" className="h-8 w-8">
              <SkipBack className="w-4 h-4" />
            </Button>
            <Button 
              size="icon" 
              className="h-10 w-10 bg-primary hover:bg-primary/90"
              onClick={() => setIsPlaying(!isPlaying)}
            >
              {isPlaying ? (
                <Pause className="w-5 h-5" />
              ) : (
                <Play className="w-5 h-5 ml-0.5" />
              )}
            </Button>
            <Button size="icon" variant="ghost" className="h-8 w-8">
              <SkipForward className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-muted-foreground" />
              <Slider
                value={volume}
                onValueChange={setVolume}
                max={100}
                step={1}
                className="w-20 cursor-pointer"
              />
            </div>
            <Button size="icon" variant="ghost" className="h-8 w-8">
              <Maximize className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};
