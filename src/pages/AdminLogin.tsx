import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, Shield, User, Lock, AlertTriangle } from "lucide-react";
import { z } from "zod";

const usernameSchema = z.string().min(3, { message: "Usuário deve ter pelo menos 3 caracteres" });
const passwordSchema = z.string().min(4, { message: "Senha deve ter pelo menos 4 caracteres" });

export default function AdminLogin() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [tempAdminData, setTempAdminData] = useState<{ userId: string } | null>(null);
  const [errors, setErrors] = useState<{ username?: string; password?: string; newPassword?: string }>({});

  useEffect(() => {
    // Check if already logged in as admin
    const checkAdminSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const { data: roles } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', session.user.id)
          .eq('role', 'admin');
        
        if (roles && roles.length > 0) {
          navigate("/admin");
        }
      }
    };
    
    checkAdminSession();
  }, [navigate]);

  const validateForm = () => {
    const newErrors: { username?: string; password?: string } = {};
    
    const usernameResult = usernameSchema.safeParse(username);
    if (!usernameResult.success) {
      newErrors.username = usernameResult.error.errors[0].message;
    }

    const passwordResult = passwordSchema.safeParse(password);
    if (!passwordResult.success) {
      newErrors.password = passwordResult.error.errors[0].message;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('admin-login', {
        body: { username, password }
      });

      if (error) {
        toast.error("Erro ao fazer login de administrador");
        setIsLoading(false);
        return;
      }

      if (!data.success) {
        toast.error(data.message || "Credenciais inválidas");
        setIsLoading(false);
        return;
      }

      // Check if password change is required
      if (data.mustChangePassword) {
        setTempAdminData({ userId: data.userId });
        setShowChangePassword(true);
        toast.warning("Por segurança, você deve alterar sua senha antes de continuar.");
        setIsLoading(false);
        return;
      }

      // Sign in with the session token
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: password
      });

      if (signInError) {
        toast.error("Erro ao autenticar: " + signInError.message);
      } else {
        toast.success("Login de administrador realizado com sucesso!");
        navigate("/admin");
      }
    } catch (err) {
      toast.error("Erro inesperado. Tente novamente.");
    }
    
    setIsLoading(false);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const newErrors: { newPassword?: string } = {};
    
    if (newPassword.length < 6) {
      newErrors.newPassword = "Nova senha deve ter pelo menos 6 caracteres";
    }
    
    if (newPassword !== confirmPassword) {
      newErrors.newPassword = "As senhas não coincidem";
    }

    if (newPassword === "admin") {
      newErrors.newPassword = "Escolha uma senha diferente de 'admin'";
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('admin-change-password', {
        body: { 
          userId: tempAdminData?.userId,
          oldPassword: password,
          newPassword: newPassword 
        }
      });

      if (error || !data.success) {
        toast.error(data?.message || "Erro ao alterar senha");
        setIsLoading(false);
        return;
      }

      // Now sign in with new password
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: newPassword
      });

      if (signInError) {
        toast.error("Erro ao autenticar: " + signInError.message);
      } else {
        toast.success("Senha alterada e login realizado com sucesso!");
        navigate("/admin");
      }
    } catch (err) {
      toast.error("Erro inesperado. Tente novamente.");
    }

    setIsLoading(false);
  };

  if (showChangePassword) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-red-500/5 flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-card/50 backdrop-blur-sm border-red-500/30">
          <CardHeader className="text-center space-y-2">
            <div className="mx-auto w-16 h-16 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center mb-2">
              <AlertTriangle className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl text-red-500">Alterar Senha Obrigatório</CardTitle>
            <CardDescription>
              Por segurança, altere sua senha antes de continuar.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Alert className="mb-6 border-red-500/50 bg-red-500/10">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              <AlertDescription className="text-red-400">
                Você está usando a senha padrão. Isso é um risco de segurança!
              </AlertDescription>
            </Alert>

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="new-password">Nova Senha</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="new-password"
                    type="password"
                    placeholder="Mínimo 6 caracteres"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirmar Nova Senha</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="confirm-password"
                    type="password"
                    placeholder="Repita a nova senha"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="pl-10"
                  />
                </div>
                {errors.newPassword && (
                  <p className="text-xs text-destructive">{errors.newPassword}</p>
                )}
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600"
              >
                {isLoading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                Alterar Senha e Continuar
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-red-500/5 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-card/50 backdrop-blur-sm border-red-500/30">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center mb-2">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <div className="flex items-center justify-center gap-2">
            <CardTitle className="text-2xl">Login</CardTitle>
            <span className="px-2 py-1 text-xs font-bold bg-red-500 text-white rounded">ADMIN</span>
          </div>
          <CardDescription>
            Acesso restrito a administradores do sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="admin-username">Usuário</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="admin-username"
                  type="text"
                  placeholder="admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="pl-10"
                />
              </div>
              {errors.username && (
                <p className="text-xs text-destructive">{errors.username}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="admin-password">Senha</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="admin-password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                />
              </div>
              {errors.password && (
                <p className="text-xs text-destructive">{errors.password}</p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600"
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              Entrar como Admin
            </Button>

            <div className="text-center">
              <Button
                type="button"
                variant="link"
                className="text-sm text-muted-foreground"
                onClick={() => navigate("/auth")}
              >
                ← Voltar ao login de usuário
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
