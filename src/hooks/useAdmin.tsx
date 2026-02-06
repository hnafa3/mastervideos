import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Profile, SystemLog, ApiSetting, AppRole, UserStatus } from '@/types/database';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

interface UserWithRole extends Profile {
  roles: AppRole[];
}

export function useAdmin() {
  const { isAdmin } = useAuth();
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [apiSettings, setApiSettings] = useState<ApiSetting[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUsers = async () => {
    if (!isAdmin) return;

    try {
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (profilesError) throw profilesError;

      const { data: roles, error: rolesError } = await supabase
        .from('user_roles')
        .select('*');

      if (rolesError) throw rolesError;

      const usersWithRoles: UserWithRole[] = (profiles || []).map(profile => ({
        ...(profile as Profile),
        roles: (roles || [])
          .filter(r => r.user_id === profile.user_id)
          .map(r => r.role as AppRole),
      }));

      setUsers(usersWithRoles);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchLogs = async () => {
    if (!isAdmin) return;

    try {
      const { data, error } = await supabase
        .from('system_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      setLogs((data as SystemLog[]) || []);
    } catch (error) {
      console.error('Error fetching logs:', error);
    }
  };

  const fetchApiSettings = async () => {
    if (!isAdmin) return;

    try {
      const { data, error } = await supabase
        .from('api_settings')
        .select('*')
        .order('key_name');

      if (error) throw error;
      setApiSettings((data as ApiSetting[]) || []);
    } catch (error) {
      console.error('Error fetching API settings:', error);
    }
  };

  useEffect(() => {
    const loadAll = async () => {
      setIsLoading(true);
      await Promise.all([fetchUsers(), fetchLogs(), fetchApiSettings()]);
      setIsLoading(false);
    };

    if (isAdmin) {
      loadAll();
    } else {
      setIsLoading(false);
    }
  }, [isAdmin]);

  const updateUserStatus = async (userId: string, status: UserStatus) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ status })
        .eq('user_id', userId);

      if (error) throw error;

      setUsers(prev =>
        prev.map(u => u.user_id === userId ? { ...u, status } : u)
      );

      // Log the action
      await supabase.from('system_logs').insert({
        action: 'user_status_update',
        details: { userId, newStatus: status },
      });

      toast.success(`Usuário ${status === 'approved' ? 'aprovado' : status === 'rejected' ? 'rejeitado' : 'atualizado'}`);
    } catch (error) {
      console.error('Error updating user status:', error);
      toast.error('Erro ao atualizar status do usuário');
    }
  };

  const updateUserRole = async (userId: string, role: AppRole, add: boolean) => {
    try {
      if (add) {
        const { error } = await supabase
          .from('user_roles')
          .insert({ user_id: userId, role });

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('user_roles')
          .delete()
          .eq('user_id', userId)
          .eq('role', role);

        if (error) throw error;
      }

      setUsers(prev =>
        prev.map(u => {
          if (u.user_id === userId) {
            const newRoles = add
              ? [...u.roles, role]
              : u.roles.filter(r => r !== role);
            return { ...u, roles: newRoles };
          }
          return u;
        })
      );

      toast.success(`Role ${add ? 'adicionada' : 'removida'}`);
    } catch (error) {
      console.error('Error updating user role:', error);
      toast.error('Erro ao atualizar role do usuário');
    }
  };

  return {
    users,
    logs,
    apiSettings,
    isLoading,
    updateUserStatus,
    updateUserRole,
    refreshUsers: fetchUsers,
    refreshLogs: fetchLogs,
  };
}
