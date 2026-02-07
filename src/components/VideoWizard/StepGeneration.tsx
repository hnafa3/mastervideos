import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { Project, GeneratedVideo } from "@/types/database";
import { VideoApprovalPanel, ApprovalStatus } from "./VideoApprovalPanel";
import { HumorPresetSelector, HumorPreset } from "./HumorPresetSelector";
import { 
  ArrowLeft, 
  Video, 
  Loader2, 
  Sparkles, 
  FileText, 
  Image, 
  Hash,
  Copy,
  Check,
  Calendar,
  Shield
} from "lucide-react";
import { toast } from "sonner";

interface StepGenerationProps {
  project: Project;
  unifiedSummary: string;
  generatedVideo: GeneratedVideo | null;
  humorPreset: HumorPreset;
  onHumorPresetChange: (preset: HumorPreset) => void;
  onVideoGenerated: (video: GeneratedVideo) => void;
  onBack: () => void;
}

export function StepGeneration({
  project,
  unifiedSummary,
  generatedVideo,
  humorPreset,
  onHumorPresetChange,
  onVideoGenerated,
  onBack,
}: StepGenerationProps) {
  const navigate = useNavigate();
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleGenerate = async () => {
    setIsGenerating(true);
    
    try {
      const { data, error } = await supabase.functions.invoke("generate-original-video", {
        body: {
          projectId: project.id,
          niche: project.niche,
          unifiedSummary,
          humorPreset,
        },
      });

      if (error) throw error;

      if (data?.video) {
        // Update the generated video in database
        const { data: updatedVideo, error: updateError } = await supabase
          .from("generated_videos_new")
          .update({
            title: data.video.title,
            description: data.video.description,
            script: data.video.script,
            copywriting: data.video.copywriting,
            seo_keywords: data.video.seoKeywords,
            hashtags: data.video.hashtags,
            thumbnail_url: data.video.thumbnailUrl,
            status: "completed",
          })
          .eq("project_id", project.id)
          .select()
          .single();

        if (updateError) throw updateError;

        // Update project status
        await supabase
          .from("projects")
          .update({ status: "completed" })
          .eq("id", project.id);

        onVideoGenerated(updatedVideo as GeneratedVideo);
        toast.success("Vídeo gerado com sucesso!");
      }
    } catch (error) {
      console.error("Error generating video:", error);
      toast.error("Erro ao gerar vídeo. Tente novamente.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    toast.success("Copiado!");
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleSchedule = () => {
    if (generatedVideo) {
      navigate(`/schedule?video=${generatedVideo.id}`);
    }
  };

  const CopyButton = ({ text, field }: { text: string; field: string }) => (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => handleCopy(text, field)}
      className="h-8"
    >
      {copiedField === field ? (
        <Check className="w-4 h-4 text-green-500" />
      ) : (
        <Copy className="w-4 h-4" />
      )}
    </Button>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mb-4">
            <Video className="w-8 h-8 text-green-500" />
          </div>
          <CardTitle className="text-2xl">Geração de Vídeo Original</CardTitle>
          <CardDescription>
            A IA vai gerar um vídeo 100% original com roteiro, copywriting, SEO e thumbnail
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {!generatedVideo?.script && !isGenerating && (
            <div className="space-y-6">
              {/* Humor Preset Selector */}
              <HumorPresetSelector
                selectedPreset={humorPreset}
                onPresetSelect={onHumorPresetChange}
              />

              <div className="text-center space-y-4">
                <div className="p-6 bg-secondary/30 rounded-lg">
                  <Sparkles className="w-12 h-12 mx-auto text-primary mb-4" />
                  <p className="font-medium mb-2">Pronto para gerar seu vídeo original!</p>
                  <p className="text-sm text-muted-foreground">
                    Com base no resumo unificado, vamos criar conteúdo totalmente original incluindo:
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
                    <Badge variant="outline" className="justify-center py-2">
                      <FileText className="w-3 h-3 mr-1" /> Roteiro
                    </Badge>
                    <Badge variant="outline" className="justify-center py-2">
                      <Sparkles className="w-3 h-3 mr-1" /> Copywriting
                    </Badge>
                    <Badge variant="outline" className="justify-center py-2">
                      <Hash className="w-3 h-3 mr-1" /> SEO Completo
                    </Badge>
                    <Badge variant="outline" className="justify-center py-2">
                      <Image className="w-3 h-3 mr-1" /> Thumbnail
                    </Badge>
                  </div>
                </div>

                <Button
                  onClick={handleGenerate}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-500"
                  size="lg"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Gerar Vídeo Original com IA
                </Button>
              </div>
            </div>
          )}

          {isGenerating && (
            <div className="p-8 bg-primary/10 rounded-lg text-center">
              <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
              <p className="font-medium">Gerando conteúdo original...</p>
              <p className="text-sm text-muted-foreground mt-2">
                Criando roteiro, copywriting, SEO e prompt de thumbnail
              </p>
            </div>
          )}

          {generatedVideo?.script && (
            <div className="space-y-6">
              <div className="flex items-center justify-center gap-2 text-green-500">
                <Check className="w-6 h-6" />
                <span className="font-medium text-lg">Vídeo Gerado com Sucesso!</span>
              </div>

              <Tabs defaultValue="script" className="w-full">
                <TabsList className="grid grid-cols-4 w-full">
                  <TabsTrigger value="script">Roteiro</TabsTrigger>
                  <TabsTrigger value="seo">SEO</TabsTrigger>
                  <TabsTrigger value="copy">Copy</TabsTrigger>
                  <TabsTrigger value="thumbnail">Thumbnail</TabsTrigger>
                </TabsList>

                <TabsContent value="script" className="mt-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">Roteiro do Vídeo</CardTitle>
                        <CopyButton text={generatedVideo.script || ""} field="script" />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="bg-secondary/30 rounded-lg p-4 max-h-64 overflow-y-auto">
                        <pre className="whitespace-pre-wrap text-sm">{generatedVideo.script}</pre>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="seo" className="mt-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg">SEO Otimizado</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-sm font-medium">Título</p>
                          <CopyButton text={generatedVideo.title} field="title" />
                        </div>
                        <p className="p-3 bg-secondary/30 rounded-lg">{generatedVideo.title}</p>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-sm font-medium">Descrição</p>
                          <CopyButton text={generatedVideo.description || ""} field="description" />
                        </div>
                        <p className="p-3 bg-secondary/30 rounded-lg text-sm max-h-32 overflow-y-auto">
                          {generatedVideo.description}
                        </p>
                      </div>

                      <div>
                        <p className="text-sm font-medium mb-2">Palavras-chave</p>
                        <div className="flex flex-wrap gap-2">
                          {generatedVideo.seo_keywords?.map((keyword, i) => (
                            <Badge key={i} variant="secondary">{keyword}</Badge>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-sm font-medium">Hashtags</p>
                          <CopyButton 
                            text={generatedVideo.hashtags?.join(" ") || ""} 
                            field="hashtags" 
                          />
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {generatedVideo.hashtags?.map((tag, i) => (
                            <Badge key={i} className="bg-blue-500/20 text-blue-400">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="copy" className="mt-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">Copywriting</CardTitle>
                        <CopyButton text={generatedVideo.copywriting || ""} field="copy" />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="bg-secondary/30 rounded-lg p-4 max-h-64 overflow-y-auto">
                        <pre className="whitespace-pre-wrap text-sm">{generatedVideo.copywriting}</pre>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="thumbnail" className="mt-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg">Prompt da Thumbnail</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {generatedVideo.thumbnail_url ? (
                        <div className="space-y-4">
                          <img
                            src={generatedVideo.thumbnail_url}
                            alt="Thumbnail"
                            className="w-full rounded-lg"
                          />
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">
                          Thumbnail será gerada quando você for publicar
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>

              {/* Approval Panel */}
              <div className="mt-6">
                <VideoApprovalPanel
                  video={generatedVideo}
                  onStatusChange={(status: ApprovalStatus) => {
                    // Update local state to reflect new status
                    onVideoGenerated({
                      ...generatedVideo,
                      // Store approval_status in the video object for tracking
                    } as GeneratedVideo);
                  }}
                />
              </div>
            </div>
          )}

          {!generatedVideo?.script && (
            <Button variant="outline" onClick={onBack} className="w-full">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
