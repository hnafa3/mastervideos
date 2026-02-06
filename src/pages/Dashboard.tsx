import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useProjects } from "@/hooks/useProjects";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Plus, 
  FolderOpen, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  LogOut,
  Settings,
  Video,
  Trash2
} from "lucide-react";
import { toast } from "sonner";
import { ProjectStatus } from "@/types/database";

const statusConfig: Record<ProjectStatus, { label: string; color: string; icon: React.ReactNode }> = {
  draft: { label: 'Rascunho', color: 'bg-muted text-muted-foreground', icon: <FolderOpen className="w-3 h-3" /> },
  in_progress: { label: 'Em Progresso', color: 'bg-blue-500/20 text-blue-400', icon: <Clock className="w-3 h-3" /> },
  completed: { label: 'Concluído', color: 'bg-green-500/20 text-green-400', icon: <CheckCircle2 className="w-3 h-3" /> },
  published: { label: 'Publicado', color: 'bg-purple-500/20 text-purple-400', icon: <Video className="w-3 h-3" /> },
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, profile, isAdmin, isApproved, userStatus, signOut, isLoading: authLoading } = useAuth();
  const { projects, isLoading: projectsLoading, deleteProject } = useProjects();

  const handleLogout = async () => {
    await signOut();
    toast.success("Logout realizado com sucesso!");
    navigate("/auth");
  };

  const handleCreateProject = () => {
    navigate("/create-video");
  };

  const handleOpenProject = (projectId: string) => {
    navigate(`/create-video?project=${projectId}`);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user) {
    navigate("/auth");
    return null;
  }

  // Tela para usuários pendentes
  if (!isApproved) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <div className="mx-auto w-16 h-16 rounded-full bg-yellow-500/20 flex items-center justify-center mb-4">
              <AlertCircle className="w-8 h-8 text-yellow-500" />
            </div>
            <CardTitle>Aguardando Aprovação</CardTitle>
            <CardDescription>
              {userStatus === 'pending' && "Seu cadastro está pendente de aprovação pelo administrador."}
              {userStatus === 'rejected' && "Seu cadastro foi rejeitado. Entre em contato com o suporte."}
              {userStatus === 'blocked' && "Sua conta foi bloqueada. Entre em contato com o suporte."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Badge variant="outline" className="mb-4">
              Status: {userStatus === 'pending' ? 'Pendente' : userStatus === 'rejected' ? 'Rejeitado' : 'Bloqueado'}
            </Badge>
            <p className="text-sm text-muted-foreground mb-4">
              Você receberá uma notificação quando sua conta for aprovada.
            </p>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Sair
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center">
              <Video className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg">Viral Video Creator</h1>
              <p className="text-xs text-muted-foreground">{profile?.full_name || user.email}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {isAdmin && (
              <Button variant="outline" size="sm" onClick={() => navigate("/admin")}>
                <Settings className="w-4 h-4 mr-2" />
                Admin
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      <main className="container px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-2">Bem-vindo, {profile?.full_name?.split(' ')[0] || 'Usuário'}!</h2>
          <p className="text-muted-foreground">Gerencie seus projetos de vídeo e crie conteúdo viral.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total de Projetos</p>
                  <p className="text-2xl font-bold">{projects.length}</p>
                </div>
                <FolderOpen className="w-8 h-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Em Progresso</p>
                  <p className="text-2xl font-bold">{projects.filter(p => p.status === 'in_progress').length}</p>
                </div>
                <Clock className="w-8 h-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Concluídos</p>
                  <p className="text-2xl font-bold">{projects.filter(p => p.status === 'completed').length}</p>
                </div>
                <CheckCircle2 className="w-8 h-8 text-green-400" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Publicados</p>
                  <p className="text-2xl font-bold">{projects.filter(p => p.status === 'published').length}</p>
                </div>
                <Video className="w-8 h-8 text-purple-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Create Project Button */}
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold">Meus Projetos</h3>
          <Button onClick={handleCreateProject} className="bg-gradient-to-r from-primary to-purple-600">
            <Plus className="w-4 h-4 mr-2" />
            Criar Novo Projeto
          </Button>
        </div>

        {/* Projects List */}
        {projectsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-20 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : projects.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <FolderOpen className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h4 className="font-semibold mb-2">Nenhum projeto ainda</h4>
              <p className="text-sm text-muted-foreground mb-4">
                Comece criando seu primeiro projeto de vídeo viral!
              </p>
              <Button onClick={handleCreateProject}>
                <Plus className="w-4 h-4 mr-2" />
                Criar Primeiro Projeto
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map(project => {
              const status = statusConfig[project.status];
              return (
                <Card key={project.id} className="hover:border-primary/50 transition-colors cursor-pointer group">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{project.name}</CardTitle>
                        <CardDescription>Nicho: {project.niche}</CardDescription>
                      </div>
                      <Badge className={status.color}>
                        {status.icon}
                        <span className="ml-1">{status.label}</span>
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground mb-4">
                      Criado em: {new Date(project.created_at).toLocaleDateString('pt-BR')}
                    </p>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        className="flex-1"
                        onClick={() => handleOpenProject(project.id)}
                      >
                        Continuar
                      </Button>
                      <Button 
                        size="sm" 
                        variant="destructive"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteProject(project.id);
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
