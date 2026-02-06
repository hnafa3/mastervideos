import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Project, ProjectStatus } from '@/types/database';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export function useProjects() {
  const { user, isApproved } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchProjects = async () => {
    if (!user || !isApproved) {
      setProjects([]);
      setIsLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProjects((data as Project[]) || []);
    } catch (error) {
      console.error('Error fetching projects:', error);
      toast.error('Erro ao carregar projetos');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [user, isApproved]);

  const createProject = async (name: string, niche: string): Promise<Project | null> => {
    if (!user) return null;

    try {
      const { data, error } = await supabase
        .from('projects')
        .insert({
          user_id: user.id,
          name,
          niche,
          status: 'draft' as ProjectStatus,
        })
        .select()
        .single();

      if (error) throw error;
      
      const project = data as Project;
      setProjects(prev => [project, ...prev]);
      toast.success('Projeto criado com sucesso!');
      return project;
    } catch (error) {
      console.error('Error creating project:', error);
      toast.error('Erro ao criar projeto');
      return null;
    }
  };

  const updateProjectStatus = async (projectId: string, status: ProjectStatus) => {
    try {
      const { error } = await supabase
        .from('projects')
        .update({ status })
        .eq('id', projectId);

      if (error) throw error;

      setProjects(prev => 
        prev.map(p => p.id === projectId ? { ...p, status } : p)
      );
    } catch (error) {
      console.error('Error updating project:', error);
      toast.error('Erro ao atualizar projeto');
    }
  };

  const deleteProject = async (projectId: string) => {
    try {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', projectId);

      if (error) throw error;

      setProjects(prev => prev.filter(p => p.id !== projectId));
      toast.success('Projeto excluído');
    } catch (error) {
      console.error('Error deleting project:', error);
      toast.error('Erro ao excluir projeto');
    }
  };

  return {
    projects,
    isLoading,
    createProject,
    updateProjectStatus,
    deleteProject,
    refreshProjects: fetchProjects,
  };
}
