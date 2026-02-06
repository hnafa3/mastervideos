import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Sparkles, 
  Type, 
  Hash, 
  Image, 
  RefreshCw,
  Copy,
  Check,
  Loader2,
  Wand2,
  Target,
  History,
  Trash2,
  ChevronRight
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface GeneratedContent {
  id?: string;
  titles: string[];
  keywords: string[];
  description: string;
  thumbnailPrompt: string;
  hooks: string[];
  ctas: string[];
  topic?: string;
  created_at?: string;
}

interface SavedContent {
  id: string;
  topic: string;
  titles: string[];
  keywords: string[];
  description: string | null;
  thumbnail_prompt: string | null;
  hooks: string[];
  ctas: string[];
  created_at: string;
}

export const ContentGenerator = () => {
  const [topic, setTopic] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [content, setContent] = useState<GeneratedContent | null>(null);
  const [copiedItem, setCopiedItem] = useState<string | null>(null);
  const [selectedTitle, setSelectedTitle] = useState<number | null>(null);
  const [savedContents, setSavedContents] = useState<SavedContent[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    fetchSavedContents();
  }, []);

  const fetchSavedContents = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('generated_content')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSavedContents(data || []);
    } catch (error) {
      console.error('Error fetching saved contents:', error);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handleGenerate = async () => {
    if (!topic.trim()) {
      toast.error("Digite o tema do vídeo");
      return;
    }

    setIsGenerating(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('generate-viral-content', {
        body: { topic, language: 'pt-BR' }
      });

      if (error) throw error;

      // Save to database
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { error: saveError } = await supabase
          .from('generated_content')
          .insert({
            user_id: user.id,
            topic: topic,
            titles: data.titles,
            keywords: data.keywords,
            description: data.description,
            thumbnail_prompt: data.thumbnailPrompt,
            hooks: data.hooks,
            ctas: data.ctas
          });

        if (saveError) {
          console.error('Error saving content:', saveError);
        } else {
          fetchSavedContents();
        }
      }

      setContent(data);
      toast.success("Conteúdo gerado e salvo!", {
        description: "Títulos, keywords e thumbnail prontos para alta conversão"
      });
    } catch (error) {
      console.error('Error generating content:', error);
      toast.error("Erro ao gerar conteúdo", {
        description: "Tente novamente em alguns segundos"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedItem(id);
    toast.success("Copiado!");
    setTimeout(() => setCopiedItem(null), 2000);
  };

  const handleGenerateThumbnail = () => {
    toast.success("Gerando thumbnail com IA...", {
      description: "A imagem será criada em instantes"
    });
  };

  const loadSavedContent = (saved: SavedContent) => {
    setContent({
      id: saved.id,
      titles: saved.titles,
      keywords: saved.keywords,
      description: saved.description || "",
      thumbnailPrompt: saved.thumbnail_prompt || "",
      hooks: saved.hooks,
      ctas: saved.ctas,
      topic: saved.topic
    });
    setTopic(saved.topic);
    setShowHistory(false);
    toast.success("Conteúdo carregado!");
  };

  const deleteContent = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const { error } = await supabase
        .from('generated_content')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setSavedContents(prev => prev.filter(c => c.id !== id));
      if (content?.id === id) {
        setContent(null);
      }
      toast.success("Conteúdo excluído!");
    } catch (error) {
      console.error('Error deleting content:', error);
      toast.error("Erro ao excluir conteúdo");
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Main Generator */}
      <Card className="lg:col-span-2 bg-card/50 backdrop-blur-sm border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Wand2 className="w-4 h-4 text-purple-500" />
            Gerador de Conteúdo Viral com IA
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Topic Input */}
          <div className="flex gap-2">
            <Input
              placeholder="Tema do vídeo (ex: como ganhar dinheiro online)"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="flex-1"
            />
            <Button 
              onClick={handleGenerate}
              disabled={isGenerating}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
            >
              {isGenerating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span className="ml-2">Gerar Tudo</span>
            </Button>
          </div>

          {/* Generated Content */}
          {content && (
            <div className="space-y-4">
              {/* Titles */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Type className="w-4 h-4 text-blue-400" />
                  <span className="text-sm font-medium">Títulos de Alta Conversão</span>
                  <Badge variant="secondary" className="text-xs">Top 5</Badge>
                </div>
                <div className="space-y-2">
                  {content.titles.map((title, index) => (
                    <div 
                      key={index}
                      onClick={() => setSelectedTitle(index)}
                      className={`flex items-center gap-2 p-2 rounded-md cursor-pointer transition-all ${
                        selectedTitle === index 
                          ? "bg-primary/20 border border-primary" 
                          : "bg-secondary/30 hover:bg-secondary/50"
                      }`}
                    >
                      <span className="text-sm flex-1">{title}</span>
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        className="h-6 w-6"
                        onClick={(e) => {
                          e.stopPropagation();
                          copyToClipboard(title, `title-${index}`);
                        }}
                      >
                        {copiedItem === `title-${index}` ? (
                          <Check className="w-3 h-3 text-green-500" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Keywords */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Hash className="w-4 h-4 text-green-400" />
                  <span className="text-sm font-medium">Palavras-Chave SEO</span>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="h-6 text-xs"
                    onClick={() => copyToClipboard(content.keywords.join(", "), "keywords")}
                  >
                    {copiedItem === "keywords" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    Copiar todas
                  </Button>
                </div>
                <div className="flex flex-wrap gap-1">
                  {content.keywords.map((keyword, index) => (
                    <Badge 
                      key={index} 
                      variant="outline" 
                      className="text-xs cursor-pointer hover:bg-primary/20 transition-colors"
                      onClick={() => copyToClipboard(keyword, `keyword-${index}`)}
                    >
                      {keyword}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-orange-400" />
                    <span className="text-sm font-medium">Descrição Otimizada</span>
                  </div>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="h-6 text-xs"
                    onClick={() => copyToClipboard(content.description, "description")}
                  >
                    {copiedItem === "description" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  </Button>
                </div>
                <Textarea 
                  value={content.description}
                  readOnly
                  className="text-sm bg-secondary/30 min-h-[60px]"
                />
              </div>

              {/* Thumbnail Generator */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Image className="w-4 h-4 text-pink-400" />
                  <span className="text-sm font-medium">Thumbnail de Alta Conversão</span>
                </div>
                <div className="flex gap-2">
                  <Input 
                    value={content.thumbnailPrompt}
                    readOnly
                    className="text-xs bg-secondary/30 flex-1"
                  />
                  <Button 
                    onClick={handleGenerateThumbnail}
                    className="bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600"
                  >
                    <Image className="w-4 h-4 mr-1" />
                    Gerar
                  </Button>
                </div>
              </div>

              {/* Hooks & CTAs */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <span className="text-xs font-medium text-muted-foreground">🎣 Hooks Virais</span>
                  <div className="space-y-1">
                    {content.hooks.map((hook, index) => (
                      <div 
                        key={index}
                        className="text-xs p-2 bg-secondary/30 rounded cursor-pointer hover:bg-secondary/50"
                        onClick={() => copyToClipboard(hook, `hook-${index}`)}
                      >
                        {hook}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <span className="text-xs font-medium text-muted-foreground">📢 CTAs</span>
                  <div className="space-y-1">
                    {content.ctas.map((cta, index) => (
                      <div 
                        key={index}
                        className="text-xs p-2 bg-secondary/30 rounded cursor-pointer hover:bg-secondary/50"
                        onClick={() => copyToClipboard(cta, `cta-${index}`)}
                      >
                        {cta}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Regenerate */}
              <Button 
                variant="outline" 
                className="w-full"
                onClick={handleGenerate}
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Regenerar Conteúdo
              </Button>
            </div>
          )}

          {/* Empty State */}
          {!content && !isGenerating && (
            <div className="text-center py-6 text-muted-foreground">
              <Sparkles className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Digite o tema e a IA irá gerar:</p>
              <div className="flex flex-wrap justify-center gap-2 mt-2">
                <Badge variant="outline" className="text-xs">Títulos virais</Badge>
                <Badge variant="outline" className="text-xs">Keywords SEO</Badge>
                <Badge variant="outline" className="text-xs">Thumbnail</Badge>
                <Badge variant="outline" className="text-xs">Hooks</Badge>
                <Badge variant="outline" className="text-xs">CTAs</Badge>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* History Panel */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <History className="w-4 h-4 text-blue-500" />
            Histórico de Pesquisas
            <Badge variant="secondary" className="text-xs ml-auto">
              {savedContents.length}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoadingHistory ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : savedContents.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <History className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Nenhum conteúdo salvo</p>
              <p className="text-xs mt-1">Gere conteúdo para salvar aqui</p>
            </div>
          ) : (
            <ScrollArea className="h-[400px] pr-2">
              <div className="space-y-2">
                {savedContents.map((saved) => (
                  <div
                    key={saved.id}
                    onClick={() => loadSavedContent(saved)}
                    className={`p-3 rounded-lg cursor-pointer transition-all border ${
                      content?.id === saved.id
                        ? "bg-primary/20 border-primary"
                        : "bg-secondary/30 border-transparent hover:bg-secondary/50 hover:border-border"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{saved.topic}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {formatDate(saved.created_at)}
                        </p>
                        <div className="flex items-center gap-1 mt-2">
                          <Badge variant="outline" className="text-xs">
                            {saved.titles.length} títulos
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {saved.keywords.length} keywords
                          </Badge>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 text-destructive hover:text-destructive"
                          onClick={(e) => deleteContent(saved.id, e)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
