import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

// Input validation schema
const inputSchema = z.object({
  niche: z.string().max(100, "Niche must be less than 100 characters").trim().optional(),
  videoUrl: z.string().url("Invalid video URL").max(500).optional(),
  analysisType: z.enum(['full', 'search']).optional().default('full'),
}).refine(data => data.niche || data.videoUrl, {
  message: "Either niche or videoUrl is required"
});

serve(async (req) => {
  if (req.method === 'OPTIONS') {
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

    const { niche, videoUrl, analysisType } = validation.data;

    const apiKey = Deno.env.get('LOVABLE_API_KEY');
    if (!apiKey) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    console.log(`User ${user.id} analyzing viral cuts for: ${niche || videoUrl}`);

    const systemPrompt = `Você é um especialista em edição de vídeo viral e marketing digital.
Sua especialidade é analisar vídeos de sucesso no YouTube, TikTok e Google, identificando:
- Momentos-chave que geram engajamento
- Técnicas de corte e transição
- Estrutura de storytelling
- Ganchos e CTAs efetivos
- Padrões de edição viral

Sempre responda em português brasileiro.
Responda APENAS em JSON válido, sem markdown ou texto adicional.`;

    let userPrompt: string;

    if (analysisType === 'search') {
      userPrompt = `Pesquise e analise os vídeos mais virais no nicho "${niche}" que estão bem ranqueados no Google.

Retorne um JSON com esta estrutura:
{
  "topVideos": [
    {
      "id": 1,
      "title": "Título do vídeo viral",
      "platform": "youtube/tiktok",
      "estimatedViews": "2.5M",
      "viralScore": 95,
      "mainHook": "Descrição do gancho principal",
      "keyMoments": [
        { "timestamp": "0:00-0:05", "description": "Hook de abertura poderoso", "technique": "pattern interrupt" },
        { "timestamp": "0:30-0:45", "description": "Ponto de virada emocional", "technique": "storytelling" }
      ],
      "editingStyle": "Descrição do estilo de edição usado",
      "whyViral": "Por que este vídeo viralizou"
    }
  ],
  "nicheInsights": {
    "avgDuration": "duração média ideal",
    "bestHookType": "tipo de gancho mais efetivo",
    "popularTransitions": ["lista de transições populares"],
    "audioTrends": "tendências de áudio/música",
    "optimalPostTime": "melhor horário para postar"
  },
  "mixSuggestions": {
    "structure": [
      { "section": "Intro", "duration": "0-5s", "content": "Hook visual impactante", "technique": "zoom rápido + texto bold" },
      { "section": "Desenvolvimento", "duration": "5-45s", "content": "Conteúdo principal", "technique": "cortes rápidos + b-roll" },
      { "section": "Climax", "duration": "45-55s", "content": "Momento de pico", "technique": "slowmo + música épica" },
      { "section": "CTA", "duration": "55-60s", "content": "Chamada para ação", "technique": "texto animado + urgência" }
    ],
    "transitions": ["Lista de transições recomendadas"],
    "audioRecommendations": ["Recomendações de áudio/música"],
    "textOverlays": ["Sugestões de texto overlay"]
  }
}

Gere 5 vídeos de referência com análise detalhada de momentos-chave.`;
    } else {
      userPrompt = `Analise o conceito de vídeo viral para o nicho "${niche}" e gere um plano completo de cortes e mixagem.

Retorne um JSON com esta estrutura:
{
  "videoBlueprint": {
    "title": "Título sugerido para o vídeo",
    "duration": "60s",
    "format": "vertical/horizontal",
    "style": "estilo de edição recomendado"
  },
  "cutSequence": [
    {
      "order": 1,
      "type": "hook",
      "duration": "3s",
      "description": "O que mostrar neste corte",
      "visualStyle": "zoom dramático + flash",
      "audioSync": "beat drop",
      "textOverlay": "Texto sugerido"
    }
  ],
  "mixingPlan": {
    "layers": [
      { "layer": "video", "description": "Descrição da camada de vídeo" },
      { "layer": "audio", "description": "Descrição da camada de áudio" },
      { "layer": "effects", "description": "Efeitos visuais a aplicar" },
      { "layer": "text", "description": "Textos e legendas" }
    ],
    "transitions": [
      { "from": 1, "to": 2, "type": "whip pan", "duration": "0.3s" }
    ],
    "colorGrading": "Sugestão de correção de cor",
    "soundtrack": {
      "genre": "gênero musical",
      "bpm": "120-140",
      "mood": "energético/calmo/épico"
    }
  },
  "viralElements": {
    "psychologicalTriggers": ["lista de gatilhos psicológicos"],
    "retentionTechniques": ["técnicas para manter atenção"],
    "shareabilityFactors": ["fatores que incentivam compartilhamento"],
    "algorithmOptimization": ["dicas para otimização de algoritmo"]
  },
  "exportSettings": {
    "resolution": "1080x1920",
    "fps": 30,
    "bitrate": "sugestão de bitrate",
    "format": "mp4"
  }
}

Gere um plano com pelo menos 8 cortes sequenciados.`;
    }

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-3-flash-preview',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.8,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI Gateway error:', errorText);
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;

    if (!content) {
      throw new Error('No content received from AI');
    }

    console.log('AI response received, parsing...');

    let parsedContent;
    try {
      const cleanContent = content.replace(/```json\n?|\n?```/g, '').trim();
      parsedContent = JSON.parse(cleanContent);
    } catch (parseError) {
      console.error('Parse error:', parseError, 'Content:', content);
      throw new Error('Failed to parse AI response');
    }

    console.log(`Successfully analyzed viral cuts for: ${niche || videoUrl}`);

    return new Response(
      JSON.stringify(parsedContent),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
