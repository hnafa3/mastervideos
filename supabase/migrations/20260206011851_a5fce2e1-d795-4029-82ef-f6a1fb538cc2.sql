-- Enum para status de usuário
CREATE TYPE public.user_status AS ENUM ('pending', 'approved', 'rejected', 'blocked');

-- Enum para roles
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- Enum para status de projeto
CREATE TYPE public.project_status AS ENUM ('draft', 'in_progress', 'completed', 'published');

-- Enum para status de vídeo
CREATE TYPE public.video_status AS ENUM ('pending', 'processing', 'completed', 'failed');

-- Enum para plataformas sociais
CREATE TYPE public.social_platform AS ENUM ('youtube', 'tiktok', 'instagram', 'facebook');

-- Tabela de perfis de usuário
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  status user_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de roles de usuário (separada por segurança)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL DEFAULT 'user',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

-- Tabela de projetos
CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  niche TEXT NOT NULL,
  status project_status NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de vídeos fonte (referências)
CREATE TABLE public.source_videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE NOT NULL,
  url TEXT NOT NULL,
  title TEXT,
  platform TEXT,
  views INTEGER,
  engagement_score INTEGER,
  rank INTEGER,
  is_selected BOOLEAN DEFAULT false,
  is_top_three BOOLEAN DEFAULT false,
  transcript TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de vídeos gerados
CREATE TABLE public.generated_videos_new (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  script TEXT,
  copywriting TEXT,
  seo_keywords TEXT[],
  hashtags TEXT[],
  thumbnail_url TEXT,
  video_url TEXT,
  status video_status NOT NULL DEFAULT 'pending',
  unified_summary TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de agendamentos
CREATE TABLE public.schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  video_id UUID REFERENCES public.generated_videos_new(id) ON DELETE CASCADE NOT NULL,
  platform social_platform NOT NULL,
  scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'America/Sao_Paulo',
  status TEXT NOT NULL DEFAULT 'scheduled',
  published_at TIMESTAMP WITH TIME ZONE,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de credenciais de redes sociais
CREATE TABLE public.social_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  platform social_platform NOT NULL,
  access_token TEXT,
  refresh_token TEXT,
  expires_at TIMESTAMP WITH TIME ZONE,
  account_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, platform)
);

-- Tabela de logs do sistema
CREATE TABLE public.system_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  details JSONB,
  ip_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de configurações de API (admin)
CREATE TABLE public.api_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key_name TEXT NOT NULL UNIQUE,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  usage_limit INTEGER,
  current_usage INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de nichos pré-definidos
CREATE TABLE public.niches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  keywords TEXT[],
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Habilitar RLS em todas as tabelas
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.source_videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generated_videos_new ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.api_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.niches ENABLE ROW LEVEL SECURITY;

-- Função para verificar role (SECURITY DEFINER para evitar recursão)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Função para verificar se usuário está aprovado
CREATE OR REPLACE FUNCTION public.is_approved(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE user_id = _user_id AND status = 'approved'
  )
$$;

-- Função para atualizar updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers para updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_generated_videos_new_updated_at BEFORE UPDATE ON public.generated_videos_new
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_social_credentials_updated_at BEFORE UPDATE ON public.social_credentials
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_api_settings_updated_at BEFORE UPDATE ON public.api_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger para criar perfil automaticamente ao cadastrar
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name');
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user');
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Políticas RLS para profiles
CREATE POLICY "Users can view their own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update all profiles" ON public.profiles
  FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));

-- Políticas RLS para user_roles
CREATE POLICY "Users can view their own roles" ON public.user_roles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles" ON public.user_roles
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Políticas RLS para projects
CREATE POLICY "Users can manage their own projects" ON public.projects
  FOR ALL USING (auth.uid() = user_id AND public.is_approved(auth.uid()));

CREATE POLICY "Admins can view all projects" ON public.projects
  FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

-- Políticas RLS para source_videos
CREATE POLICY "Users can manage source videos of their projects" ON public.source_videos
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.projects
      WHERE projects.id = source_videos.project_id
      AND projects.user_id = auth.uid()
    )
  );

-- Políticas RLS para generated_videos_new
CREATE POLICY "Users can manage generated videos of their projects" ON public.generated_videos_new
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.projects
      WHERE projects.id = generated_videos_new.project_id
      AND projects.user_id = auth.uid()
    )
  );

-- Políticas RLS para schedules
CREATE POLICY "Users can manage schedules of their videos" ON public.schedules
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.generated_videos_new gv
      JOIN public.projects p ON p.id = gv.project_id
      WHERE gv.id = schedules.video_id
      AND p.user_id = auth.uid()
    )
  );

-- Políticas RLS para social_credentials
CREATE POLICY "Users can manage their own credentials" ON public.social_credentials
  FOR ALL USING (auth.uid() = user_id);

-- Políticas RLS para system_logs
CREATE POLICY "Admins can view all logs" ON public.system_logs
  FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "System can insert logs" ON public.system_logs
  FOR INSERT WITH CHECK (true);

-- Políticas RLS para api_settings
CREATE POLICY "Admins can manage API settings" ON public.api_settings
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Políticas RLS para niches
CREATE POLICY "Anyone can view active niches" ON public.niches
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can manage niches" ON public.niches
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Inserir nichos padrão
INSERT INTO public.niches (name, description, keywords) VALUES
  ('Finanças', 'Investimentos, economia pessoal, criptomoedas', ARRAY['dinheiro', 'investimento', 'renda', 'economia']),
  ('Fitness', 'Exercícios, musculação, saúde', ARRAY['treino', 'academia', 'saúde', 'emagrecimento']),
  ('Tecnologia', 'Gadgets, apps, programação', ARRAY['tech', 'inovação', 'apps', 'software']),
  ('Culinária', 'Receitas, gastronomia, dicas de cozinha', ARRAY['receita', 'comida', 'cozinha', 'chef']),
  ('Beleza', 'Maquiagem, skincare, cabelos', ARRAY['makeup', 'skincare', 'beleza', 'estética']),
  ('Games', 'Jogos, streaming, esports', ARRAY['gamer', 'jogos', 'stream', 'esports']),
  ('Educação', 'Cursos, dicas de estudo, concursos', ARRAY['estudo', 'aprendizado', 'curso', 'escola']),
  ('Empreendedorismo', 'Negócios, startups, marketing', ARRAY['negócio', 'empresa', 'startup', 'vendas']),
  ('Viagens', 'Turismo, destinos, dicas de viagem', ARRAY['turismo', 'viagem', 'destino', 'aventura']),
  ('Lifestyle', 'Estilo de vida, produtividade, bem-estar', ARRAY['vida', 'rotina', 'bem-estar', 'mindset']);