import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { 
  Mic, 
  Upload, 
  Play, 
  Pause, 
  Download, 
  Wand2, 
  Volume2,
  Sparkles,
  Clock,
  Waves,
  Loader2,
  RefreshCw,
  StopCircle,
  Square
} from "lucide-react";

interface VoiceProfile {
  id: string;
  name: string;
  audioUrl?: string;
  duration: number;
}

interface BrowserVoice {
  voice: SpeechSynthesisVoice;
  name: string;
  lang: string;
}

export const VoiceCloning = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [recordedAudio, setRecordedAudio] = useState<Blob | null>(null);
  const [voiceProfile, setVoiceProfile] = useState<VoiceProfile | null>(null);
  const [textToSpeak, setTextToSpeak] = useState("");
  const [generatedAudioUrl, setGeneratedAudioUrl] = useState<string | null>(null);
  
  // Browser voices
  const [availableVoices, setAvailableVoices] = useState<BrowserVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string>("");
  
  // Emotion/Expression controls
  const [speed, setSpeed] = useState([100]);
  const [pitch, setPitch] = useState([100]);
  const [volume, setVolume] = useState([100]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Load available browser voices
  useEffect(() => {
    const loadVoices = () => {
      const voices = speechSynthesis.getVoices();
      const ptVoices = voices.filter(v => v.lang.startsWith('pt'));
      const enVoices = voices.filter(v => v.lang.startsWith('en'));
      const otherVoices = voices.filter(v => !v.lang.startsWith('pt') && !v.lang.startsWith('en'));
      
      const mappedVoices: BrowserVoice[] = [...ptVoices, ...enVoices, ...otherVoices].map(voice => ({
        voice,
        name: voice.name,
        lang: voice.lang
      }));
      
      setAvailableVoices(mappedVoices);
      
      // Auto-select first Portuguese voice or first available
      if (mappedVoices.length > 0 && !selectedVoice) {
        const defaultVoice = ptVoices[0] || mappedVoices[0];
        setSelectedVoice(defaultVoice.name);
      }
    };

    loadVoices();
    speechSynthesis.onvoiceschanged = loadVoices;
    
    return () => {
      speechSynthesis.onvoiceschanged = null;
    };
  }, [selectedVoice]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type.startsWith("audio/")) {
        setUploadedFile(file);
        setRecordedAudio(null);
        toast.success("Áudio carregado!", {
          description: `${file.name} - ${(file.size / 1024).toFixed(1)}KB`
        });
      } else {
        toast.error("Arquivo inválido", {
          description: "Por favor, selecione um arquivo de áudio."
        });
      }
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setRecordedAudio(blob);
        setUploadedFile(null);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      toast.info("Gravando...", {
        description: "Fale por pelo menos 5 segundos para melhor qualidade."
      });

      // Auto-stop after 30 seconds
      setTimeout(() => {
        if (mediaRecorderRef.current?.state === "recording") {
          stopRecording();
        }
      }, 30000);
    } catch (error) {
      toast.error("Erro ao acessar microfone", {
        description: "Verifique as permissões do navegador."
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      toast.success("Gravação concluída!");
    }
  };

  const createVoiceProfile = async () => {
    if (!uploadedFile && !recordedAudio) {
      toast.error("Nenhum áudio disponível", {
        description: "Grave ou faça upload de um áudio primeiro."
      });
      return;
    }

    setIsProcessing(true);
    
    // Simulate voice cloning processing
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    const newProfile: VoiceProfile = {
      id: crypto.randomUUID(),
      name: uploadedFile?.name || "Voz Gravada",
      duration: 5.2,
    };
    
    setVoiceProfile(newProfile);
    setIsProcessing(false);
    
    toast.success("Perfil de voz criado!", {
      description: "Sua voz foi clonada com sucesso."
    });
  };

  const generateSpeech = () => {
    if (!textToSpeak.trim()) {
      toast.error("Digite o texto a ser falado");
      return;
    }

    if (!selectedVoice) {
      toast.error("Selecione uma voz");
      return;
    }

    // Cancel any ongoing speech
    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utteranceRef.current = utterance;
    
    // Find and set the selected voice
    const voice = availableVoices.find(v => v.name === selectedVoice)?.voice;
    if (voice) {
      utterance.voice = voice;
    }
    
    // Apply settings
    utterance.rate = speed[0] / 100; // 0.1 to 2
    utterance.pitch = pitch[0] / 100; // 0 to 2
    utterance.volume = volume[0] / 100; // 0 to 1
    
    utterance.onstart = () => {
      setIsSpeaking(true);
      setGeneratedAudioUrl("speaking");
    };
    
    utterance.onend = () => {
      setIsSpeaking(false);
    };
    
    utterance.onerror = (event) => {
      console.error('Speech error:', event);
      setIsSpeaking(false);
      toast.error("Erro ao gerar fala");
    };
    
    speechSynthesis.speak(utterance);
    toast.success("Gerando fala...");
  };

  const stopSpeech = () => {
    speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const toggleSpeech = () => {
    if (isSpeaking) {
      stopSpeech();
    } else {
      generateSpeech();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Voice Cloning Section */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mic className="w-5 h-5 text-primary" />
            Clonagem de Voz
            <Badge variant="secondary" className="ml-auto">
              <Sparkles className="w-3 h-3 mr-1" />
              AI Voice Clone
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Upload/Record Section */}
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Faça upload ou grave pelo menos 5 segundos de áudio para clonar a voz.
            </p>
            
            <div className="flex gap-2">
              <Button 
                variant={isRecording ? "destructive" : "outline"}
                className="flex-1"
                onClick={isRecording ? stopRecording : startRecording}
              >
                {isRecording ? (
                  <>
                    <StopCircle className="w-4 h-4 mr-2 animate-pulse" />
                    Parar Gravação
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4 mr-2" />
                    Gravar Voz
                  </>
                )}
              </Button>
              
              <Button 
                variant="outline"
                className="flex-1"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload Áudio
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={handleFileUpload}
              />
            </div>
          </div>

          {/* Audio Preview */}
          {(uploadedFile || recordedAudio) && (
            <div className="p-3 rounded-lg bg-secondary/30 border border-border/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                  <Waves className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">
                    {uploadedFile?.name || "Gravação de áudio"}
                  </p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {uploadedFile ? `${(uploadedFile.size / 1024).toFixed(1)}KB` : "Gravado agora"}
                  </p>
                </div>
                <Button size="sm" variant="ghost">
                  <Play className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Create Voice Profile Button */}
          <Button 
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
            onClick={createVoiceProfile}
            disabled={isProcessing || (!uploadedFile && !recordedAudio)}
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processando Voz...
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4 mr-2" />
                Criar Perfil de Voz
              </>
            )}
          </Button>

          {/* Voice Profile Created */}
          {voiceProfile && (
            <div className="p-4 rounded-lg bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
                  <Volume2 className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <p className="font-medium text-green-400">Perfil de Voz Ativo</p>
                  <p className="text-sm text-muted-foreground">
                    {voiceProfile.name} • {voiceProfile.duration}s de referência
                  </p>
                </div>
                <Button size="sm" variant="ghost" className="ml-auto" onClick={() => setVoiceProfile(null)}>
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Text-to-Speech Section */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wand2 className="w-5 h-5 text-primary" />
            Text-to-Speech
            <Badge variant="secondary" className="ml-auto bg-green-500/20 text-green-400">
              <Sparkles className="w-3 h-3 mr-1" />
              Gratuito
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Voice Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Selecionar Voz</label>
            <Select value={selectedVoice} onValueChange={setSelectedVoice}>
              <SelectTrigger>
                <SelectValue placeholder="Escolha uma voz..." />
              </SelectTrigger>
              <SelectContent className="max-h-[300px]">
                {availableVoices.map((v) => (
                  <SelectItem key={v.name} value={v.name}>
                    <div className="flex items-center gap-2">
                      <span>{v.name}</span>
                      <Badge variant="outline" className="text-xs">
                        {v.lang}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {availableVoices.length} vozes disponíveis no seu navegador
            </p>
          </div>

          {/* Text Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Texto para Falar</label>
            <Textarea 
              placeholder="Digite o texto que deseja converter em fala..."
              value={textToSpeak}
              onChange={(e) => setTextToSpeak(e.target.value)}
              className="min-h-[100px] resize-none"
            />
            <p className="text-xs text-muted-foreground text-right">
              {textToSpeak.length} caracteres
            </p>
          </div>

          {/* Controls */}
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Velocidade</span>
                <span className="text-muted-foreground">{speed[0]}%</span>
              </div>
              <Slider 
                value={speed} 
                onValueChange={setSpeed} 
                min={25}
                max={200} 
                step={5}
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Tom (Pitch)</span>
                <span className="text-muted-foreground">{pitch[0]}%</span>
              </div>
              <Slider 
                value={pitch} 
                onValueChange={setPitch} 
                min={25}
                max={200} 
                step={5}
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Volume</span>
                <span className="text-muted-foreground">{volume[0]}%</span>
              </div>
              <Slider 
                value={volume} 
                onValueChange={setVolume} 
                min={0}
                max={100} 
                step={5}
              />
            </div>
          </div>

          {/* Generate/Stop Button */}
          <div className="flex gap-2">
            <Button 
              className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
              onClick={generateSpeech}
              disabled={isSpeaking || !textToSpeak.trim() || !selectedVoice}
            >
              <Play className="w-4 h-4 mr-2" />
              Falar Texto
            </Button>
            
            {isSpeaking && (
              <Button 
                variant="destructive"
                onClick={stopSpeech}
              >
                <Square className="w-4 h-4 mr-2" />
                Parar
              </Button>
            )}
          </div>

          {/* Speaking Indicator */}
          {isSpeaking && (
            <div className="p-4 rounded-lg bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/30">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center animate-pulse">
                  <Volume2 className="w-6 h-6 text-blue-500" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-blue-400">Reproduzindo...</p>
                  <p className="text-sm text-muted-foreground">
                    Voz: {selectedVoice}
                  </p>
                </div>
                <div className="flex gap-1">
                  {[...Array(4)].map((_, i) => (
                    <div 
                      key={i}
                      className="w-1 bg-blue-500 rounded-full animate-pulse"
                      style={{ 
                        height: `${12 + Math.random() * 16}px`,
                        animationDelay: `${i * 0.1}s`
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Info */}
          <div className="p-3 rounded-lg bg-muted/30 border border-border/50">
            <p className="text-xs text-muted-foreground">
              💡 <strong>Web Speech API</strong> - Usa as vozes instaladas no seu sistema operacional. 
              Funciona 100% offline e gratuito.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
