import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Download, Video, BarChart3, Search, Sparkles, LogOut, Loader2, Mic, Scissors } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { User, Session } from "@supabase/supabase-js";

import { Header } from "@/components/Header";
import { VideoPreview } from "@/components/VideoEditor/VideoPreview";
import { VideoImport } from "@/components/VideoEditor/VideoImport";
import { AvatarSelector } from "@/components/VideoEditor/AvatarSelector";
import { AudioControls } from "@/components/VideoEditor/AudioControls";
import { VideoControls } from "@/components/VideoEditor/VideoControls";
import { Timeline } from "@/components/VideoEditor/Timeline";
import { SEOAnalytics } from "@/components/VideoEditor/SEOAnalytics";
import { NicheResearch } from "@/components/VideoEditor/NicheResearch";
import { ContentGenerator } from "@/components/VideoEditor/ContentGenerator";
import { MyVideos } from "@/components/VideoEditor/MyVideos";
import { AIVoicePlayground } from "@/components/VideoEditor/AIVoicePlayground";
import { ViralCutter } from "@/components/VideoEditor/ViralCutter";

const Index = () => {
  const navigate = useNavigate();
  const [selectedAvatar, setSelectedAvatar] = useState<number | null>(1);
  const [refreshVideos, setRefreshVideos] = useState(0);
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setIsLoading(false);
      
      if (!session?.user) {
        navigate("/auth");
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setIsLoading(false);
      
      if (!session?.user) {
        navigate("/auth");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleVideoGenerated = () => {
    setRefreshVideos(prev => prev + 1);
  };

  const handleDownload = () => {
    toast.success("Preparando download...", {
      description: "Seu vídeo está sendo processado com otimização SEO.",
    });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Logout realizado com sucesso!");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container px-4 py-6">
        {/* User info bar */}
        <div className="flex items-center justify-between mb-4 p-3 rounded-lg bg-secondary/30 border border-border/50">
          <span className="text-sm text-muted-foreground">
            Logado como: <span className="font-medium text-foreground">{user.email}</span>
          </span>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Sair
          </Button>
        </div>

        <Tabs defaultValue="editor" className="space-y-6">
          <div className="flex items-center justify-between">
            <TabsList className="bg-secondary/50">
              <TabsTrigger value="editor" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Video className="w-4 h-4 mr-2" />
                Editor
              </TabsTrigger>
              <TabsTrigger value="research" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Search className="w-4 h-4 mr-2" />
                Pesquisa de Nicho
              </TabsTrigger>
              <TabsTrigger value="generator" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Sparkles className="w-4 h-4 mr-2" />
                Gerador IA
              </TabsTrigger>
              <TabsTrigger value="voice" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Mic className="w-4 h-4 mr-2" />
                AI Voice
              </TabsTrigger>
              <TabsTrigger value="cutter" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Scissors className="w-4 h-4 mr-2" />
                Viral Cutter
              </TabsTrigger>
              <TabsTrigger value="seo" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <BarChart3 className="w-4 h-4 mr-2" />
                SEO Analytics
              </TabsTrigger>
            </TabsList>

            <Button 
              size="lg"
              className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
              onClick={handleDownload}
            >
              <Download className="w-5 h-5 mr-2" />
              Baixar Vídeo Otimizado
            </Button>
          </div>

          <TabsContent value="editor" className="space-y-6 mt-0">
            {/* Top Section - Import */}
            <VideoImport />

            {/* Main Editor Grid */}
            <div className="grid grid-cols-12 gap-4">
              {/* Left Sidebar - Controls */}
              <div className="col-span-3 space-y-4">
                <AvatarSelector 
                  selectedAvatar={selectedAvatar}
                  onSelectAvatar={setSelectedAvatar}
                />
                <AudioControls />
              </div>

              {/* Center - Video Preview */}
              <div className="col-span-6">
                <VideoPreview onDownload={handleDownload} />
              </div>

              {/* Right Sidebar - Video Controls */}
              <div className="col-span-3">
                <VideoControls />
              </div>
            </div>

            {/* Timeline */}
            <Timeline />
          </TabsContent>

          <TabsContent value="research" className="space-y-6 mt-0">
            <NicheResearch onVideoGenerated={handleVideoGenerated} />
            <MyVideos key={refreshVideos} />
          </TabsContent>

          <TabsContent value="generator" className="space-y-6 mt-0">
            <ContentGenerator />
          </TabsContent>

          <TabsContent value="voice" className="space-y-6 mt-0">
            <AIVoicePlayground />
          </TabsContent>

          <TabsContent value="cutter" className="space-y-6 mt-0">
            <ViralCutter />
          </TabsContent>

          <TabsContent value="seo" className="mt-0">
            <SEOAnalytics />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Index;
