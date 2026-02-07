import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Meh, GraduationCap, Laugh, Check } from "lucide-react";

export type HumorPreset = "neutral" | "educational" | "meme";

interface HumorPresetOption {
  id: HumorPreset;
  label: string;
  emoji: string;
  icon: React.ReactNode;
  description: string;
  characteristics: string[];
}

const HUMOR_PRESETS: HumorPresetOption[] = [
  {
    id: "neutral",
    label: "Neutro",
    emoji: "😐",
    icon: <Meh className="w-6 h-6" />,
    description: "Informativo e direto ao ponto",
    characteristics: ["Vocabulário profissional", "Tom objetivo", "Estrutura clara"],
  },
  {
    id: "educational",
    label: "Educativo",
    emoji: "🎓",
    icon: <GraduationCap className="w-6 h-6" />,
    description: "Didático e explicativo",
    characteristics: ["Explicações detalhadas", "Exemplos práticos", "Ritmo pausado"],
  },
  {
    id: "meme",
    label: "Meme",
    emoji: "😂",
    icon: <Laugh className="w-6 h-6" />,
    description: "Descontraído, viral e leve",
    characteristics: ["Humor atual", "Gírias e memes", "Ritmo dinâmico"],
  },
];

interface HumorPresetSelectorProps {
  selectedPreset: HumorPreset | null;
  onPresetSelect: (preset: HumorPreset) => void;
}

export function HumorPresetSelector({
  selectedPreset,
  onPresetSelect,
}: HumorPresetSelectorProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span className="text-xl">🎭</span>
          Preset de Humor
        </CardTitle>
        <CardDescription>
          Escolha o tom que a IA usará para gerar o roteiro e narração
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {HUMOR_PRESETS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => onPresetSelect(preset.id)}
              className={`relative p-4 rounded-xl border-2 transition-all text-left hover:shadow-md ${
                selectedPreset === preset.id
                  ? "border-primary bg-primary/10 shadow-md"
                  : "border-border hover:border-primary/50"
              }`}
            >
              {selectedPreset === preset.id && (
                <div className="absolute top-2 right-2">
                  <Check className="w-5 h-5 text-primary" />
                </div>
              )}
              
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  selectedPreset === preset.id 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-secondary text-muted-foreground"
                }`}>
                  {preset.icon}
                </div>
                <div>
                  <p className="font-semibold text-lg flex items-center gap-2">
                    {preset.emoji} {preset.label}
                  </p>
                </div>
              </div>
              
              <p className="text-sm text-muted-foreground mb-3">
                {preset.description}
              </p>
              
              <div className="flex flex-wrap gap-1">
                {preset.characteristics.map((char, i) => (
                  <Badge 
                    key={i} 
                    variant={selectedPreset === preset.id ? "default" : "outline"}
                    className="text-xs"
                  >
                    {char}
                  </Badge>
                ))}
              </div>
            </button>
          ))}
        </div>
        
        {selectedPreset && (
          <div className="mt-4 p-3 bg-secondary/30 rounded-lg">
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">Como isso afeta a geração:</span>{" "}
              A IA vai adaptar vocabulário, entonação e estrutura narrativa do roteiro 
              para combinar com o tom "{HUMOR_PRESETS.find(p => p.id === selectedPreset)?.label}".
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
