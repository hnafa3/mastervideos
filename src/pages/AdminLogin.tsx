import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, Shield, User, Lock, AlertTriangle, Info, CheckCircle2 } from "lucide-react";
import { z } from "zod";

const usernameSchema = z.string().min(3, { message: "O nome de usuário deve ter pelo menos 3 caracteres. Verifique se digitou corretamente." });
const passwordSchema = z.string().min(4, { message: "A senha deve ter pelo menos 4 caracteres. Tente novamente." });

type LoginError = {
  title: string;
  description: string;
  tips?: string[];
};

const PasswordTips = () => (
  <div className="rounded-lg border border-border/50 bg-muted/30 p-3 space-y-2">
    <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
      <Info className="w-3.5 h-3.5" />
      Dicas para uma senha segura:
    </p>
    <ul className="text-xs text-muted-foreground space-y-1 ml-5 list-disc">
      <li>Mínimo de 6 caracteres</li>
      <li>Combine letras maiúsculas e minúsculas</li>
      <li>Inclua números e caracteres especiais (!@#$)</li>
      <li>Não use palavras comuns como "admin" ou "123456"</li>
    </ul>
  </div>
);

const ErrorAlert = ({ error, onDismiss }: { error: LoginError; onDismiss: () => void }) => (
  <Alert className="border-destructive/50 bg-destructive/10">
    <AlertTriangle className="h-4 w-4 text-destructive" />
    <AlertTitle className="text-destructive font-semibold">{error.title}</AlertTitle>
    <AlertDescription className="space-y-2">
      <p className="text-sm text-destructive/90">{error.description}</p>
      {error.tips && error.tips.length > 0 && (
        <ul className="text-xs text-muted-foreground space-y-1 ml-4 list-disc mt-2">
          {error.tips.map((tip, i) => (
            <li key={i}>{tip}</li>
          ))}
        </ul>
      )}
      <Button variant="ghost" size="sm" className="text-xs mt-1 h-6 px-2" onClick={onDismiss}>
        Fechar
      </Button>
    </AlertDescription>
  </Alert>
);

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
  const [loginError, setLoginError] = useState<LoginError | null>(null);

  useEffect(() => {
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
    setLoginError(null);
    if (!validateForm()) return;

    setIsLoading(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('admin-login', {
        body: { username, password }
      });

      if (error) {
        setLoginError({
          title: "Erro de conexão",
          description: "Não foi possível conectar ao servidor de autenticação.",
          tips: [
            "Verifique se você está conectado à internet",
            "Tente recarregar a página",
            "Se o problema persistir, entre em contato com o suporte"
          ]
        });
        setIsLoading(false);
        return;
      }

      if (!data.success) {
        const message = (data.message || "").toLowerCase();
        
        if (message.includes("usuário") || message.includes("username") || message.includes("not found")) {
          setLoginError({
            title: "Usuário não encontrado",
            description: "O nome de usuário informado não existe no sistema.",
            tips: [
              "Confirme se o nome de usuário está correto (diferencia maiúsculas/minúsculas)",
              "Caso não tenha um cadastro, entre em contato com outro administrador"
            ]
          });
        } else if (message.includes("senha") || message.includes("password") || message.includes("invalid")) {
          setLoginError({
            title: "Senha incorreta",
            description: "A senha informada está incorreta. Tente novamente com cuidado.",
            tips: [
              "Verifique se o Caps Lock está desativado",
              "Certifique-se de que não há espaços extras na senha",
              "Se esqueceu a senha, solicite a redefinição ao administrador principal"
            ]
          });
        } else {
          setLoginError({
            title: "Credenciais inválidas",
            description: data.message || "O usuário ou senha informados estão incorretos.",
            tips: [
              "Verifique se o nome de usuário e a senha estão corretos",
              "Tente novamente com atenção ao Caps Lock"
            ]
          });
        }
        setIsLoading(false);
        return;
      }

      if (data.mustChangePassword) {
        setTempAdminData({ userId: data.userId });
        setShowChangePassword(true);
        setIsLoading(false);
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: password
      });

      if (signInError) {
        setLoginError({
          title: "Erro na autenticação",
          description: "O login foi validado, mas houve um problema ao criar a sessão.",
          tips: [
            "Tente fazer login novamente",
            "Limpe o cache do navegador",
            "Use uma janela anônima/privada"
          ]
        });
      } else {
        toast.success("Login de administrador realizado com sucesso!");
        navigate("/admin");
      }
    } catch (err) {
      setLoginError({
        title: "Erro inesperado",
        description: "Ocorreu um erro inesperado durante o login.",
        tips: [
          "Recarregue a página e tente novamente",
          "Se o erro persistir, entre em contato com o suporte técnico"
        ]
      });
    }
    
    setIsLoading(false);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    
    const newErrors: { newPassword?: string } = {};
    
    if (newPassword.length < 6) {
      newErrors.newPassword = "Nova senha deve ter pelo menos 6 caracteres";
    } else if (newPassword === "admin" || newPassword === "123456" || newPassword === "password") {
      newErrors.newPassword = "Essa senha é muito comum e insegura. Escolha uma senha mais forte.";
    } else if (newPassword !== confirmPassword) {
      newErrors.newPassword = "As senhas não coincidem. Digite a mesma senha nos dois campos.";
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
        setLoginError({
          title: "Erro ao alterar senha",
          description: data?.message || "Não foi possível alterar a senha.",
          tips: [
            "Verifique se a senha atual está correta",
            "Use uma senha com pelo menos 6 caracteres",
            "Combine letras maiúsculas, minúsculas e números"
          ]
        });
        setIsLoading(false);
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: newPassword
      });

      if (signInError) {
        setLoginError({
          title: "Erro na autenticação",
          description: "A senha foi alterada com sucesso, mas houve um problema ao criar a sessão.",
          tips: ["Volte à tela de login e entre com a nova senha"]
        });
      } else {
        toast.success("Senha alterada e login realizado com sucesso!");
        navigate("/admin");
      }
    } catch (err) {
      setLoginError({
        title: "Erro inesperado",
        description: "Ocorreu um erro ao alterar a senha. Tente novamente.",
      });
    }

    setIsLoading(false);
  };

  if (showChangePassword) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-destructive/5 flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-card/50 backdrop-blur-sm border-destructive/30">
          <CardHeader className="text-center space-y-2">
            <div className="mx-auto w-16 h-16 rounded-xl bg-gradient-to-br from-destructive to-orange-500 flex items-center justify-center mb-2">
              <AlertTriangle className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl text-destructive">Alterar Senha Obrigatório</CardTitle>
            <CardDescription>
              Por segurança, altere sua senha antes de continuar.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert className="border-destructive/50 bg-destructive/10">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              <AlertDescription className="text-destructive">
                Você está usando a senha padrão. Isso é um risco de segurança!
              </AlertDescription>
            </Alert>

            {loginError && (
              <ErrorAlert error={loginError} onDismiss={() => setLoginError(null)} />
            )}

            <PasswordTips />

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
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    {errors.newPassword}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-destructive to-orange-500 hover:from-destructive/90 hover:to-orange-600"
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
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-destructive/5 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-card/50 backdrop-blur-sm border-destructive/30">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 rounded-xl bg-gradient-to-br from-destructive to-orange-500 flex items-center justify-center mb-2">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <div className="flex items-center justify-center gap-2">
            <CardTitle className="text-2xl">Login</CardTitle>
            <span className="px-2 py-1 text-xs font-bold bg-destructive text-destructive-foreground rounded">ADMIN</span>
          </div>
          <CardDescription>
            Acesso restrito a administradores do sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loginError && (
            <div className="mb-4">
              <ErrorAlert error={loginError} onDismiss={() => setLoginError(null)} />
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="admin-username">Usuário</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="admin-username"
                  type="text"
                  placeholder="Digite seu nome de usuário"
                  value={username}
                  onChange={(e) => { setUsername(e.target.value); setLoginError(null); }}
                  className="pl-10"
                />
              </div>
              {errors.username && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  {errors.username}
                </p>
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
                  onChange={(e) => { setPassword(e.target.value); setLoginError(null); }}
                  className="pl-10"
                />
              </div>
              {errors.password && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  {errors.password}
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-destructive to-orange-500 hover:from-destructive/90 hover:to-orange-600"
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
