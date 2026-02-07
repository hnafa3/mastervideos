import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";
import { 
  Sparkles, 
  Loader2, 
  Check, 
  X,
  Lightbulb,
  AlertTriangle
} from "lucide-react";
import { toast } from "sonner";

interface ManualNicheInputProps {
  value: string;
  onChange: (value: string) => void;
  onValidated: (isValid: boolean, suggestions?: string[]) => void;
}

interface ValidationResult {
  isValid: boolean;
  reason?: string;
  suggestions?: string[];
  keywords?: string[];
}

export function ManualNicheInput({ value, onChange, onValidated }: ManualNicheInputProps) {
  const [isValidating, setIsValidating] = useState(false);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);

  const validateNiche = async () => {
    if (!value.trim()) {
      toast.error("Digite um nicho para validar");
      return;
    }

    setIsValidating(true);
    setValidationResult(null);

    try {
      const { data, error } = await supabase.functions.invoke("validate-niche", {
        body: { niche: value.trim() }
      });

      if (error) throw error;

      const result: ValidationResult = data;
      setValidationResult(result);
      onValidated(result.isValid, result.suggestions);

      if (result.isValid) {
        toast.success("Nicho validado com sucesso!");
      } else {
        toast.error(result.reason || "Nicho inválido");
      }
    } catch (error) {
      console.error("Erro ao validar nicho:", error);
      // Fallback: accept the niche if validation fails
      setValidationResult({ isValid: true, keywords: [] });
      onValidated(true);
      toast.info("Nicho aceito (validação offline)");
    } finally {
      setIsValidating(false);
    }
  };

  const loadSuggestions = async () => {
    setIsLoadingSuggestions(true);
    try {
      const { data, error } = await supabase.functions.invoke("suggest-niches", {
        body: { partialInput: value.trim() }
      });

      if (error) throw error;

      if (data?.suggestions) {
        setAiSuggestions(data.suggestions);
      }
    } catch (error) {
      console.error("Erro ao carregar sugestões:", error);
      // Fallback suggestions
      setAiSuggestions([
        "Finanças Pessoais",
        "Marketing Digital",
        "Desenvolvimento Pessoal",
        "Tecnologia e Inovação",
        "Saúde e Bem-estar"
      ]);
    } finally {
      setIsLoadingSuggestions(false);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    onChange(suggestion);
    setValidationResult(null);
    setAiSuggestions([]);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          Definir Nicho Manualmente
        </CardTitle>
        <CardDescription>
          Digite o nicho desejado e a IA irá validar e sugerir melhorias
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="manual-niche">Nicho Personalizado</Label>
          <div className="flex gap-2">
            <Input
              id="manual-niche"
              placeholder="Ex: Investimentos em Criptomoedas, Receitas Veganas..."
              value={value}
              onChange={(e) => {
                onChange(e.target.value);
                setValidationResult(null);
              }}
              className="flex-1"
            />
            <Button
              onClick={validateNiche}
              disabled={isValidating || !value.trim()}
              variant="secondary"
            >
              {isValidating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              Validar
            </Button>
          </div>
        </div>

        {/* AI Suggestions Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={loadSuggestions}
          disabled={isLoadingSuggestions}
          className="w-full"
        >
          {isLoadingSuggestions ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Lightbulb className="w-4 h-4 mr-2" />
          )}
          Obter sugestões da IA
        </Button>

        {/* AI Suggestions */}
        {aiSuggestions.length > 0 && (
          <div className="space-y-2">
            <Label>Sugestões da IA:</Label>
            <div className="flex flex-wrap gap-2">
              {aiSuggestions.map((suggestion, index) => (
                <Badge
                  key={index}
                  variant="outline"
                  className="cursor-pointer hover:bg-primary/10 transition-colors"
                  onClick={() => handleSuggestionClick(suggestion)}
                >
                  {suggestion}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Validation Result */}
        {validationResult && (
          <Alert variant={validationResult.isValid ? "default" : "destructive"}>
            {validationResult.isValid ? (
              <Check className="h-4 w-4" />
            ) : (
              <AlertTriangle className="h-4 w-4" />
            )}
            <AlertDescription>
              {validationResult.isValid ? (
                <div className="space-y-2">
                  <p className="font-medium text-green-600">✓ Nicho válido e aprovado!</p>
                  {validationResult.keywords && validationResult.keywords.length > 0 && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Palavras-chave sugeridas:</p>
                      <div className="flex flex-wrap gap-1">
                        {validationResult.keywords.map((kw, i) => (
                          <Badge key={i} variant="secondary" className="text-xs">
                            {kw}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="font-medium">Nicho não aprovado</p>
                  <p className="text-sm">{validationResult.reason}</p>
                  {validationResult.suggestions && validationResult.suggestions.length > 0 && (
                    <div>
                      <p className="text-sm mb-1">Sugestões alternativas:</p>
                      <div className="flex flex-wrap gap-1">
                        {validationResult.suggestions.map((s, i) => (
                          <Badge
                            key={i}
                            variant="outline"
                            className="cursor-pointer hover:bg-primary/10"
                            onClick={() => handleSuggestionClick(s)}
                          >
                            {s}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
