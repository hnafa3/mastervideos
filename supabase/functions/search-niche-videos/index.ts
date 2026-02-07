import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Input validation schema
const inputSchema = z.object({
  niche: z.string().min(1, "Niche is required").max(100, "Niche must be less than 100 characters").trim(),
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

    const { niche } = validation.data;

    const apiKey = Deno.env.get('LOVABLE_API_KEY');
    if (!apiKey) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    console.log(`User ${user.id} searching for top videos in niche: ${niche}`);

    const systemPrompt = `Você é um especialista em análise de tendências de vídeos virais no YouTube, TikTok e Google.
Sua tarefa é identificar os tipos de vídeos que estão performando melhor em um determinado nicho.
Baseie-se em conhecimentos reais sobre o que funciona em cada plataforma.
Sempre responda em português brasileiro.
Responda APENAS em JSON válido, sem markdown ou texto adicional.`;

    const userPrompt = `Analise o nicho "${niche}" e gere uma lista dos 5 tipos de vídeos mais bem ranqueados e virais neste nicho.

Para cada vídeo, crie dados realistas baseados em tendências atuais do mercado:
- Títulos que realmente funcionam neste nicho específico
- Métricas realistas de views e likes
- Scores de viralidade baseados em padrões reais

Retorne um JSON com exatamente esta estrutura:
{
  "videos": [
    {
      "id": 1,
      "title": "Título viral específico para o nicho ${niche}",
      "views": "quantidade realista (ex: 2.5M, 890K)",
      "likes": "quantidade realista (ex: 180K, 45K)",
      "engagement": 95,
      "platform": "youtube ou tiktok ou google",
      "viralScore": 98,
      "whyItWorks": "Breve explicação de por que este tipo de vídeo funciona"
    }
  ],
  "nicheInsights": {
    "bestPlatform": "youtube ou tiktok",
    "bestFormat": "tipo de formato que mais funciona",
    "bestHook": "tipo de gancho que mais converte",
    "avgViralScore": 85
  }
}

Gere 5 vídeos ordenados por viralScore (maior para menor).
Os títulos devem ser específicos para o nicho "${niche}", não genéricos.`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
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

    // Parse the JSON response
    let parsedContent;
    try {
      const cleanContent = content.replace(/```json\n?|\n?```/g, '').trim();
      parsedContent = JSON.parse(cleanContent);
    } catch (parseError) {
      console.error('Parse error:', parseError, 'Content:', content);
      throw new Error('Failed to parse AI response');
    }

    console.log(`Successfully generated ${parsedContent.videos?.length || 0} video suggestions for niche: ${niche}`);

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
