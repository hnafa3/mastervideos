import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Humor preset descriptions for AI
const HUMOR_PROMPTS: Record<string, string> = {
  neutral: `TOM NEUTRO: Use vocabulário profissional, tom objetivo e estrutura clara. Seja informativo e direto ao ponto.`,
  educational: `TOM EDUCATIVO: Use explicações detalhadas, exemplos práticos e ritmo pausado. Seja didático e explicativo.`,
  meme: `TOM MEME: Use humor atual, gírias populares e ritmo dinâmico. Seja descontraído, viral e leve.`,
};

// Input validation schema
const inputSchema = z.object({
  projectId: z.string().uuid("Invalid project ID"),
  niche: z.string().min(1, "Niche is required").max(100, "Niche must be less than 100 characters").trim(),
  unifiedSummary: z.string().min(1, "Summary is required").max(10000, "Summary must be less than 10000 characters").trim(),
  humorPreset: z.enum(["neutral", "educational", "meme"]).default("neutral"),
});

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Authentication check
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Authorization header is required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid or expired token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check if user is approved
    const { data: profile } = await supabaseClient
      .from('profiles')
      .select('status')
      .eq('user_id', user.id)
      .single();

    if (profile?.status !== 'approved') {
      return new Response(
        JSON.stringify({ error: 'Account not approved' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Parse and validate input
    const rawInput = await req.json();
    const validation = inputSchema.safeParse(rawInput);
    
    if (!validation.success) {
      return new Response(
        JSON.stringify({ error: 'Invalid input', details: validation.error.errors }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { projectId, niche, unifiedSummary, humorPreset } = validation.data;
    const humorInstruction = HUMOR_PROMPTS[humorPreset] || HUMOR_PROMPTS.neutral;

    // Verify user owns the project
    const { data: project } = await supabaseClient
      .from('projects')
      .select('id')
      .eq('id', projectId)
      .eq('user_id', user.id)
      .single();

    if (!project) {
      return new Response(
        JSON.stringify({ error: 'Project not found or access denied' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    console.log(`User ${user.id} generating original video content for project: ${projectId}`);

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content: `Você é um especialista em criação de conteúdo viral para YouTube e TikTok.
Com base no resumo fornecido, crie conteúdo 100% ORIGINAL para um vídeo viral.

${humorInstruction}

IMPORTANTE:
- Todo conteúdo deve ser COMPLETAMENTE REESCRITO para evitar copyright
- NÃO reutilize frases, estruturas ou ideias diretamente
- Crie algo ÚNICO e ORIGINAL
- ADAPTE o vocabulário, entonação e estrutura narrativa ao tom solicitado

Responda APENAS com JSON válido no seguinte formato:
{
  "title": "Título viral otimizado para SEO (máx 60 caracteres)",
  "description": "Descrição completa para YouTube (150-300 palavras) com palavras-chave naturalmente inseridas",
  "script": "Roteiro completo do vídeo com marcações [INTRO], [GANCHO], [CONTEÚDO], [CTA], [OUTRO] - deve ter 500-800 palavras",
  "copywriting": "Copy para posts promocionais nas redes sociais (3 variações diferentes)",
  "seoKeywords": ["palavra1", "palavra2", ...] (10-15 palavras-chave relevantes),
  "hashtags": ["#hashtag1", "#hashtag2", ...] (15-20 hashtags populares e de nicho),
  "thumbnailPrompt": "Descrição detalhada para geração de thumbnail que chame atenção"
}`
          },
          {
            role: "user",
            content: `Nicho: ${niche}

Resumo de referência (use apenas como inspiração, NÃO copie):
${unifiedSummary}

Crie conteúdo 100% original para um vídeo viral.`
          }
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI Gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Payment required. Please add credits to your workspace." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      throw new Error("AI Gateway error");
    }

    const aiResponse = await response.json();
    const content = aiResponse.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No content in AI response");
    }

    // Parse JSON from response
    let video;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        video = JSON.parse(jsonMatch[0]);
      }
    } catch (parseError) {
      console.error("Error parsing AI response:", parseError);
      // Create fallback content
      video = {
        title: `${niche}: Guia Definitivo 2024`,
        description: `Descubra as melhores estratégias de ${niche} neste vídeo completo...`,
        script: `[INTRO] Olá! Bem-vindo ao nosso canal...\n[GANCHO] Você sabia que...\n[CONTEÚDO] Vamos começar...\n[CTA] Se inscreva!`,
        copywriting: `🔥 Novo vídeo sobre ${niche}! Confira!`,
        seoKeywords: [niche.toLowerCase(), "dicas", "tutorial", "guia", "2024"],
        hashtags: [`#${niche.replace(/\s/g, "")}`, "#viral", "#trending", "#foryou"],
        thumbnailPrompt: `Thumbnail vibrante sobre ${niche} com texto chamativo`
      };
    }

    console.log(`Generated original content for project: ${projectId}`);

    return new Response(
      JSON.stringify({
        video,
        projectId,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in generate-original-video:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
