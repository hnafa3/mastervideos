import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useNiches } from "@/hooks/useNiches";
import { useProjects } from "@/hooks/useProjects";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";

// Step Components
import { StepNicheSelection } from "@/components/VideoWizard/StepNicheSelection";
import { StepVideoSearch } from "@/components/VideoWizard/StepVideoSearch";
import { StepVideoSelection } from "@/components/VideoWizard/StepVideoSelection";
import { StepTranscription } from "@/components/VideoWizard/StepTranscription";
import { StepGeneration } from "@/components/VideoWizard/StepGeneration";
import { VideoModel } from "@/components/VideoWizard/VideoModelSelector";
import { HumorPreset } from "@/components/VideoWizard/HumorPresetSelector";

import { Project, SourceVideo, GeneratedVideo } from "@/types/database";

const STEPS = [
  { id: 1, title: "Seleção de Nicho", description: "Escolha o nicho do seu vídeo" },
  { id: 2, title: "Busca de Vídeos", description: "Encontre os melhores vídeos de referência" },
  { id: 3, title: "Seleção", description: "Selecione até 5 vídeos e marque os 3 melhores" },
  { id: 4, title: "Transcrição e Resumo", description: "IA transcreve e gera resumo unificado" },
  { id: 5, title: "Geração de Vídeo", description: "Crie seu vídeo original com SEO" },
];

export default function CreateVideo() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get("project");
  
  const { user, isApproved, isLoading: authLoading } = useAuth();
  const { niches, isLoading: nichesLoading } = useNiches();
  const { createProject, updateProjectStatus } = useProjects();

  const [currentStep, setCurrentStep] = useState(1);
  const [project, setProject] = useState<Project | null>(null);
  const [selectedNiche, setSelectedNiche] = useState<string>("");
  const [projectName, setProjectName] = useState("");
  const [sourceVideos, setSourceVideos] = useState<SourceVideo[]>([]);
  const [selectedVideos, setSelectedVideos] = useState<SourceVideo[]>([]);
  const [topThreeVideos, setTopThreeVideos] = useState<SourceVideo[]>([]);
  const [unifiedSummary, setUnifiedSummary] = useState<string>("");
  const [generatedVideo, setGeneratedVideo] = useState<GeneratedVideo | null>(null);
  const [selectedVideoModel, setSelectedVideoModel] = useState<VideoModel | null>(null);
  const [selectedHumorPreset, setSelectedHumorPreset] = useState<HumorPreset>("neutral");
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (projectId) {
      loadProject(projectId);
    }
  }, [projectId]);

  const loadProject = async (id: string) => {
    try {
      const { data: projectData } = await supabase
        .from("projects")
        .select("*")
        .eq("id", id)
        .single();

      if (projectData) {
        setProject(projectData as Project);
        setSelectedNiche(projectData.niche);
        setProjectName(projectData.name);

        // Load source videos
        const { data: videos } = await supabase
          .from("source_videos")
          .select("*")
          .eq("project_id", id);

        if (videos) {
          setSourceVideos(videos as SourceVideo[]);
          setSelectedVideos((videos as SourceVideo[]).filter(v => v.is_selected));
          setTopThreeVideos((videos as SourceVideo[]).filter(v => v.is_top_three));
        }

        // Load generated video
        const { data: genVideo } = await supabase
          .from("generated_videos_new")
          .select("*")
          .eq("project_id", id)
          .maybeSingle();

        if (genVideo) {
          setGeneratedVideo(genVideo as GeneratedVideo);
          if (genVideo.unified_summary) {
            setUnifiedSummary(genVideo.unified_summary);
          }
        }

        // Determine current step based on project state
        if (genVideo?.status === "completed") {
          setCurrentStep(5);
        } else if (genVideo?.unified_summary) {
          setCurrentStep(5);
        } else if ((videos as SourceVideo[])?.some(v => v.is_top_three)) {
          setCurrentStep(4);
        } else if ((videos as SourceVideo[])?.some(v => v.is_selected)) {
          setCurrentStep(3);
        } else if (videos && videos.length > 0) {
          setCurrentStep(3);
        } else {
          setCurrentStep(2);
        }
      }
    } catch (error) {
      console.error("Error loading project:", error);
    }
  };

  const handleCreateProject = async () => {
    if (!projectName || !selectedNiche) {
      toast.error("Preencha o nome do projeto e selecione um nicho");
      return;
    }
    
    if (niches.length === 0) {
      toast.error("Nenhum nicho disponível. Entre em contato com o administrador.");
      return;
    }
    
    setIsProcessing(true);
    try {
      const newProject = await createProject(projectName, selectedNiche);
      if (newProject) {
        setProject(newProject);
        navigate(`/create-video?project=${newProject.id}`, { replace: true });
        setCurrentStep(2);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleNextStep = () => {
    if (currentStep < 5) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user || !isApproved) {
    navigate("/dashboard");
    return null;
  }

  const progressPercent = (currentStep / 5) * 100;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar ao Dashboard
            </Button>
            <p className="text-sm text-muted-foreground">
              {project ? project.name : "Novo Projeto"}
            </p>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Etapa {currentStep} de 5</span>
              <span className="text-muted-foreground">{Math.round(progressPercent)}%</span>
            </div>
            <Progress value={progressPercent} className="h-2" />
          </div>

          {/* Steps Indicator */}
          <div className="flex justify-between mt-4 overflow-x-auto pb-2">
            {STEPS.map((step) => (
              <div
                key={step.id}
                className={`flex items-center gap-2 min-w-max px-2 ${
                  step.id === currentStep
                    ? "text-primary"
                    : step.id < currentStep
                    ? "text-green-500"
                    : "text-muted-foreground"
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    step.id === currentStep
                      ? "bg-primary text-primary-foreground"
                      : step.id < currentStep
                      ? "bg-green-500 text-white"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {step.id < currentStep ? <Check className="w-4 h-4" /> : step.id}
                </div>
                <span className="text-xs hidden md:inline">{step.title}</span>
              </div>
            ))}
          </div>
        </div>
      </header>

      <main className="container px-4 py-8">
        {/* Step 1: Niche Selection */}
        {currentStep === 1 && (
          <StepNicheSelection
            niches={niches}
            selectedNiche={selectedNiche}
            projectName={projectName}
            onNicheChange={setSelectedNiche}
            onProjectNameChange={setProjectName}
            onNext={handleCreateProject}
            isLoading={isProcessing}
            nichesLoading={nichesLoading}
            selectedModel={selectedVideoModel}
            onModelChange={setSelectedVideoModel}
          />
        )}

        {/* Step 2: Video Search */}
        {currentStep === 2 && project && (
          <StepVideoSearch
            project={project}
            sourceVideos={sourceVideos}
            onVideosFound={setSourceVideos}
            onNext={handleNextStep}
            onBack={handlePrevStep}
          />
        )}

        {/* Step 3: Video Selection */}
        {currentStep === 3 && project && (
          <StepVideoSelection
            project={project}
            sourceVideos={sourceVideos}
            selectedVideos={selectedVideos}
            topThreeVideos={topThreeVideos}
            onSelectedChange={setSelectedVideos}
            onTopThreeChange={setTopThreeVideos}
            onNext={handleNextStep}
            onBack={handlePrevStep}
          />
        )}

        {/* Step 4: Transcription */}
        {currentStep === 4 && project && (
          <StepTranscription
            project={project}
            topThreeVideos={topThreeVideos}
            unifiedSummary={unifiedSummary}
            onSummaryGenerated={setUnifiedSummary}
            onNext={handleNextStep}
            onBack={handlePrevStep}
          />
        )}

        {/* Step 5: Generation */}
        {currentStep === 5 && project && (
          <StepGeneration
            project={project}
            unifiedSummary={unifiedSummary}
            generatedVideo={generatedVideo}
            humorPreset={selectedHumorPreset}
            onHumorPresetChange={setSelectedHumorPreset}
            onVideoGenerated={setGeneratedVideo}
            onBack={handlePrevStep}
          />
        )}
      </main>
    </div>
  );
}
