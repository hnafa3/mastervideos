import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Scissors, 
  Plus, 
  Trash2, 
  Copy,
  Layers,
  Music,
  Type,
  Image
} from "lucide-react";

const timelineClips = [
  { id: 1, type: "video", name: "Intro", duration: "0:15", start: 0, color: "bg-blue-500" },
  { id: 2, type: "video", name: "Main Content", duration: "2:30", start: 15, color: "bg-purple-500" },
  { id: 3, type: "video", name: "Outro", duration: "0:30", start: 45, color: "bg-green-500" },
];

const audioClips = [
  { id: 1, name: "Background Music", start: 0, end: 80, color: "bg-orange-500" },
  { id: 2, name: "Voice Over", start: 10, end: 50, color: "bg-cyan-500" },
];

export const Timeline = () => {
  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Layers className="w-4 h-4 text-primary" />
            Timeline
          </CardTitle>
          <div className="flex items-center gap-1">
            <Button size="icon" variant="ghost" className="h-7 w-7">
              <Plus className="w-4 h-4" />
            </Button>
            <Button size="icon" variant="ghost" className="h-7 w-7">
              <Scissors className="w-4 h-4" />
            </Button>
            <Button size="icon" variant="ghost" className="h-7 w-7">
              <Copy className="w-4 h-4" />
            </Button>
            <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive">
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Time Ruler */}
        <div className="flex items-center text-xs text-muted-foreground border-b border-border/50 pb-1">
          <div className="w-16 shrink-0"></div>
          <div className="flex-1 flex justify-between px-2">
            <span>0:00</span>
            <span>0:30</span>
            <span>1:00</span>
            <span>1:30</span>
            <span>2:00</span>
            <span>2:30</span>
            <span>3:00</span>
          </div>
        </div>

        {/* Video Track */}
        <div className="flex items-center gap-2">
          <div className="w-16 shrink-0 flex items-center gap-1 text-xs text-muted-foreground">
            <Layers className="w-3 h-3" />
            <span>Vídeo</span>
          </div>
          <div className="flex-1 h-10 bg-secondary/30 rounded relative overflow-hidden">
            {timelineClips.map((clip) => (
              <div
                key={clip.id}
                className={`absolute top-1 bottom-1 ${clip.color} rounded cursor-pointer hover:opacity-80 transition-opacity flex items-center px-2`}
                style={{
                  left: `${clip.start}%`,
                  width: `${parseInt(clip.duration.split(":")[0]) * 10 + parseInt(clip.duration.split(":")[1]) / 6}%`,
                }}
              >
                <span className="text-xs text-white truncate">{clip.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Audio Track */}
        <div className="flex items-center gap-2">
          <div className="w-16 shrink-0 flex items-center gap-1 text-xs text-muted-foreground">
            <Music className="w-3 h-3" />
            <span>Áudio</span>
          </div>
          <div className="flex-1 h-8 bg-secondary/30 rounded relative overflow-hidden">
            {audioClips.map((clip) => (
              <div
                key={clip.id}
                className={`absolute top-1 bottom-1 ${clip.color}/70 rounded cursor-pointer hover:opacity-80 transition-opacity flex items-center px-2`}
                style={{
                  left: `${clip.start}%`,
                  width: `${clip.end - clip.start}%`,
                }}
              >
                <span className="text-xs text-white truncate">{clip.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Text/Caption Track */}
        <div className="flex items-center gap-2">
          <div className="w-16 shrink-0 flex items-center gap-1 text-xs text-muted-foreground">
            <Type className="w-3 h-3" />
            <span>Texto</span>
          </div>
          <div className="flex-1 h-6 bg-secondary/30 rounded relative overflow-hidden">
            <div
              className="absolute top-0.5 bottom-0.5 bg-yellow-500/70 rounded cursor-pointer hover:opacity-80 transition-opacity flex items-center px-2"
              style={{ left: "5%", width: "20%" }}
            >
              <span className="text-xs text-white truncate">Título</span>
            </div>
            <div
              className="absolute top-0.5 bottom-0.5 bg-yellow-500/70 rounded cursor-pointer hover:opacity-80 transition-opacity flex items-center px-2"
              style={{ left: "60%", width: "15%" }}
            >
              <span className="text-xs text-white truncate">CTA</span>
            </div>
          </div>
        </div>

        {/* Avatar/Image Track */}
        <div className="flex items-center gap-2">
          <div className="w-16 shrink-0 flex items-center gap-1 text-xs text-muted-foreground">
            <Image className="w-3 h-3" />
            <span>Avatar</span>
          </div>
          <div className="flex-1 h-6 bg-secondary/30 rounded relative overflow-hidden">
            <div
              className="absolute top-0.5 bottom-0.5 bg-pink-500/70 rounded cursor-pointer hover:opacity-80 transition-opacity flex items-center px-2"
              style={{ left: "0%", width: "100%" }}
            >
              <span className="text-xs text-white truncate">Avatar Principal</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
