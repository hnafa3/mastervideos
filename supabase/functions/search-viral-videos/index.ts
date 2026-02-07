import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Input validation schema
const inputSchema = z.object({
  niche: z.string().min(1, "Niche is required").max(100, "Niche must be less than 100 characters").trim(),
  projectId: z.string().uuid("Invalid project ID").optional(),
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

    const { niche, projectId } = validation.data;

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    console.log(`User ${user.id} searching viral videos for niche: ${niche}`);

    // Use AI to generate realistic viral video data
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
            content: `Você é um especialista em análise de tendências de vídeos virais. 
Gere uma lista de 10 vídeos virais fictícios mas realistas para o nicho solicitado.
Cada vídeo deve ter:
- title: Título chamativo e viral em português
- url: URL fictícia no formato https://youtube.com/watch?v=XXXXXX ou https://tiktok.com/@user/video/XXXXXX
- platform: "YouTube" ou "TikTok"
- views: Número de visualizações (entre 100k e 10M)
- engagementScore: Score de 1-100 baseado em engajamento

Responda APENAS com JSON válido no formato:
{
  "videos": [
    {
      "title": "...",
      "url": "...",
      "platform": "...",
      "views": 123456,
      "engagementScore": 85
    }
  ]
}`
          },
          {
            role: "user",
            content: `Gere 10 vídeos virais para o nicho: ${niche}`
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
      
      throw new Error("AI Gateway error");
    }

    const aiResponse = await response.json();
    const content = aiResponse.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No content in AI response");
    }

    // Parse JSON from response
    let videos;
    try {
      // Try to extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        videos = parsed.videos;
      }
    } catch (parseError) {
      console.error("Error parsing AI response:", parseError);
      // Return fallback data
      videos = generateFallbackVideos(niche);
    }

    if (!videos || videos.length === 0) {
      videos = generateFallbackVideos(niche);
    }

    console.log(`Found ${videos.length} videos for niche: ${niche}`);

    return new Response(
      JSON.stringify({ videos, projectId }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in search-viral-videos:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

function generateFallbackVideos(niche: string) {
  const platforms = ["YouTube", "TikTok"];
  const videos = [];
  
  for (let i = 1; i <= 10; i++) {
    const platform = platforms[i % 2];
    const videoId = Math.random().toString(36).substring(7);
    
    videos.push({
      title: `${niche}: Top ${i} estratégias que viralizaram em 2024`,
      url: platform === "YouTube" 
        ? `https://youtube.com/watch?v=${videoId}` 
        : `https://tiktok.com/@creator/video/${videoId}`,
      platform,
      views: Math.floor(Math.random() * 5000000) + 100000,
      engagementScore: Math.floor(Math.random() * 40) + 60,
    });
  }
  
  return videos;
}
