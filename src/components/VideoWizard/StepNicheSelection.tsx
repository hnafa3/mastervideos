import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Niche } from "@/types/database";
import { ArrowRight, Sparkles, AlertTriangle, Loader2, List, PenLine } from "lucide-react";
import { ManualNicheInput } from "./ManualNicheInput";
import { VideoModelSelector, VideoModel } from "./VideoModelSelector";

interface StepNicheSelectionProps {
  niches: Niche[];
  selectedNiche: string;
  projectName: string;
  onNicheChange: (niche: string) => void;
  onProjectNameChange: (name: string) => void;
  onNext: () => void;
  isLoading: boolean;
  nichesLoading?: boolean;
  selectedModel?: VideoModel | null;
  onModelChange?: (model: VideoModel) => void;
}

export function StepNicheSelection({
  niches,
  selectedNiche,
  projectName,
  onNicheChange,
  onProjectNameChange,
  onNext,
  isLoading,
  nichesLoading = false,
  selectedModel = null,
  onModelChange,
}: StepNicheSelectionProps) {
  const [nicheTab, setNicheTab] = useState<string>("predefined");
  const [manualNiche, setManualNiche] = useState("");
  const [isManualNicheValid, setIsManualNicheValid] = useState(false);

  const canProceed = projectName.trim() && 
    ((nicheTab === "predefined" && selectedNiche && niches.length > 0) || 
     (nicheTab === "manual" && manualNiche && isManualNicheValid));

  const handleNicheValidated = (isValid: boolean) => {
    setIsManualNicheValid(isValid);
    if (isValid) {
      onNicheChange(manualNiche);
    }
  };

  const handleManualNicheChange = (value: string) => {
    setManualNiche(value);
    setIsManualNicheValid(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mb-4">
            <Sparkles className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">Criar Novo Projeto de Vídeo</CardTitle>
          <CardDescription>
            Escolha um nicho e dê um nome ao seu projeto para começar
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Project Name */}
          <div className="space-y-2">
            <Label htmlFor="project-name">Nome do Projeto</Label>
            <Input
              id="project-name"
              placeholder="Ex: Vídeo de Finanças - Janeiro 2024"
              value={projectName}
              onChange={(e) => onProjectNameChange(e.target.value)}
            />
          </div>

          {/* Niche Selection Tabs */}
          <Tabs value={nicheTab} onValueChange={setNicheTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="predefined" className="flex items-center gap-2">
                <List className="w-4 h-4" />
                Nichos Pré-definidos
              </TabsTrigger>
              <TabsTrigger value="manual" className="flex items-center gap-2">
                <PenLine className="w-4 h-4" />
                Definir Manualmente
              </TabsTrigger>
            </TabsList>

            {/* Predefined Niches Tab */}
            <TabsContent value="predefined" className="mt-4">
              {/* Loading State */}
              {nichesLoading && (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <span className="ml-2 text-muted-foreground">Carregando nichos...</span>
                </div>
              )}

              {/* Empty Niches Warning */}
              {!nichesLoading && niches.length === 0 && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Nenhum nicho disponível</AlertTitle>
                  <AlertDescription>
                    Não há nichos cadastrados no sistema. Use a aba "Definir Manualmente" 
                    para criar um nicho personalizado.
                  </AlertDescription>
                </Alert>
              )}

              {/* Niche Selection */}
              {!nichesLoading && niches.length > 0 && (
                <div className="space-y-3">
                  <Label>Selecione o Nicho</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                    {niches.map((niche) => (
                      <button
                        key={niche.id}
                        onClick={() => onNicheChange(niche.name)}
                        className={`p-4 rounded-lg border-2 transition-all text-left ${
                          selectedNiche === niche.name
                            ? "border-primary bg-primary/10"
                            : "border-border hover:border-primary/50"
                        }`}
                      >
                        <p className="font-medium text-sm">{niche.name}</p>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                          {niche.description}
                        </p>
                        {selectedNiche === niche.name && (
                          <Badge className="mt-2" variant="default">
                            Selecionado
                          </Badge>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Keywords Preview */}
              {selectedNiche && niches.length > 0 && nicheTab === "predefined" && (
                <div className="p-4 bg-secondary/30 rounded-lg mt-4">
                  <p className="text-sm font-medium mb-2">Palavras-chave do nicho:</p>
                  <div className="flex flex-wrap gap-2">
                    {niches
                      .find((n) => n.name === selectedNiche)
                      ?.keywords.map((keyword) => (
                        <Badge key={keyword} variant="outline">
                          {keyword}
                        </Badge>
                      ))}
                  </div>
                </div>
              )}
            </TabsContent>

            {/* Manual Niche Tab */}
            <TabsContent value="manual" className="mt-4">
              <ManualNicheInput
                value={manualNiche}
                onChange={handleManualNicheChange}
                onValidated={handleNicheValidated}
              />
            </TabsContent>
          </Tabs>

          <Button
            onClick={onNext}
            disabled={!canProceed || isLoading}
            className="w-full bg-gradient-to-r from-primary to-purple-600"
            size="lg"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <ArrowRight className="w-4 h-4 mr-2" />
            )}
            Criar Projeto e Continuar
          </Button>
        </CardContent>
      </Card>

      {/* Video Model Selector */}
      {onModelChange && (
        <VideoModelSelector
          selectedModel={selectedModel}
          onModelSelect={onModelChange}
        />
      )}
    </div>
  );
}
