import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Video object schema
const videoSchema = z.object({
  id: z.string(),
  title: z.string().max(500),
  url: z.string().url().optional(),
});

// Input validation schema
const inputSchema = z.object({
  projectId: z.string().uuid("Invalid project ID"),
  videos: z.array(videoSchema).min(1, "At least one video is required").max(10, "Maximum 10 videos allowed"),
  niche: z.string().min(1, "Niche is required").max(100, "Niche must be less than 100 characters").trim(),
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

    const { projectId, videos, niche } = validation.data;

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

    console.log(`User ${user.id} transcribing ${videos.length} videos for project: ${projectId}`);

    // Generate transcriptions using AI
    const transcriptions: Record<string, string> = {};
    
    for (const video of videos) {
      const transcriptResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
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
              content: `Você é um especialista em transcrição de vídeos virais.
Gere uma transcrição fictícia mas realista para um vídeo viral sobre o nicho especificado.
A transcrição deve:
- Ter entre 300-500 palavras
- Usar linguagem informal e engajante
- Incluir ganchos emocionais
- Ter estrutura: gancho, conteúdo principal, call-to-action
- Ser completamente original e sem direitos autorais`
            },
            {
              role: "user",
              content: `Gere uma transcrição para o vídeo "${video.title}" do nicho ${niche}`
            }
          ],
        }),
      });

      if (transcriptResponse.ok) {
        const data = await transcriptResponse.json();
        transcriptions[video.id] = data.choices?.[0]?.message?.content || "Transcrição não disponível";
      }
    }

    // Generate unified summary
    const videoTitles = videos.map((v) => v.title).join(", ");
    const allTranscripts = Object.values(transcriptions).join("\n\n---\n\n");

    const summaryResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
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
            content: `Você é um especialista em criação de conteúdo viral.
Sua tarefa é analisar múltiplas transcrições e gerar UM ÚNICO resumo unificado que:
- Combine os melhores elementos de todos os vídeos
- Seja 100% reescrito para evitar copyright
- Mantenha a essência viral e engajante
- Esteja adaptado ao nicho específico
- Tenha entre 400-600 palavras
- Seja em português brasileiro
- Inclua insights sobre o que torna esse conteúdo viral

IMPORTANTE: O resumo deve ser totalmente ORIGINAL e não copiar nenhum trecho diretamente.`
          },
          {
            role: "user",
            content: `Nicho: ${niche}

Vídeos analisados: ${videoTitles}

Transcrições:
${allTranscripts}

Gere um resumo unificado original.`
          }
        ],
      }),
    });

    if (!summaryResponse.ok) {
      if (summaryResponse.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      throw new Error("Error generating summary");
    }

    const summaryData = await summaryResponse.json();
    const unifiedSummary = summaryData.choices?.[0]?.message?.content || "";

    console.log(`Generated unified summary for project: ${projectId}`);

    return new Response(
      JSON.stringify({
        transcriptions,
        unifiedSummary,
        projectId,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in transcribe-and-summarize:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
