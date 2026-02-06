import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Upload } from "lucide-react";
import { useState } from "react";

const defaultAvatars = [
  { id: 1, name: "Alex", image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex" },
  { id: 2, name: "Jordan", image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Jordan" },
  { id: 3, name: "Taylor", image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Taylor" },
  { id: 4, name: "Morgan", image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Morgan" },
  { id: 5, name: "Casey", image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Casey" },
  { id: 6, name: "Riley", image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Riley" },
];

interface AvatarSelectorProps {
  selectedAvatar: number | null;
  onSelectAvatar: (id: number) => void;
}

export const AvatarSelector = ({ selectedAvatar, onSelectAvatar }: AvatarSelectorProps) => {
  const [avatars, setAvatars] = useState(defaultAvatars);

  const handleUploadAvatar = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const url = URL.createObjectURL(file);
        const newAvatar = {
          id: avatars.length + 1,
          name: `Custom ${avatars.length - 5}`,
          image: url,
        };
        setAvatars([...avatars, newAvatar]);
      }
    };
    input.click();
  };

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center justify-between">
          <span>🎭 Avatares</span>
          <Button size="sm" variant="outline" onClick={handleUploadAvatar}>
            <Upload className="w-4 h-4 mr-1" />
            Upload
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-4 gap-3">
          {avatars.map((avatar) => (
            <button
              key={avatar.id}
              onClick={() => onSelectAvatar(avatar.id)}
              className={`relative p-1 rounded-lg transition-all hover:scale-105 ${
                selectedAvatar === avatar.id
                  ? "ring-2 ring-primary bg-primary/10"
                  : "hover:bg-accent"
              }`}
            >
              <Avatar className="w-12 h-12 mx-auto">
                <AvatarImage src={avatar.image} alt={avatar.name} />
                <AvatarFallback>{avatar.name[0]}</AvatarFallback>
              </Avatar>
              <span className="text-xs text-muted-foreground mt-1 block text-center truncate">
                {avatar.name}
              </span>
            </button>
          ))}
          <button
            onClick={handleUploadAvatar}
            className="flex flex-col items-center justify-center p-1 rounded-lg border-2 border-dashed border-border hover:border-primary hover:bg-accent transition-all"
          >
            <Plus className="w-6 h-6 text-muted-foreground" />
            <span className="text-xs text-muted-foreground mt-1">Novo</span>
          </button>
        </div>
      </CardContent>
    </Card>
  );
};
