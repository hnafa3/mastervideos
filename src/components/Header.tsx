import { Button } from "@/components/ui/button";
import { 
  Video, 
  Sparkles, 
  Settings, 
  Bell,
  User
} from "lucide-react";

export const Header = () => {
  return (
    <header className="border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-cyan-500 flex items-center justify-center">
              <Video className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg bg-gradient-to-r from-primary to-cyan-500 bg-clip-text text-transparent">
              ViralCut
            </span>
          </div>
          <span className="text-xs bg-gradient-to-r from-purple-500 to-pink-500 text-white px-2 py-0.5 rounded-full">
            PRO
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-6">
          <Button variant="ghost" size="sm">
            Editor
          </Button>
          <Button variant="ghost" size="sm">
            Templates
          </Button>
          <Button variant="ghost" size="sm">
            SEO Analytics
          </Button>
          <Button variant="ghost" size="sm">
            Biblioteca
          </Button>
        </nav>

        <div className="flex items-center gap-2">
          <Button size="sm" className="bg-gradient-to-r from-primary to-cyan-500 hover:from-primary/90 hover:to-cyan-500/90">
            <Sparkles className="w-4 h-4 mr-1" />
            Upgrade
          </Button>
          <Button size="icon" variant="ghost" className="h-8 w-8">
            <Bell className="w-4 h-4" />
          </Button>
          <Button size="icon" variant="ghost" className="h-8 w-8">
            <Settings className="w-4 h-4" />
          </Button>
          <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full">
            <User className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </header>
  );
};
