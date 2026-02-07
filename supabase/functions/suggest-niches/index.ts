import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { partialInput } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      // Return fallback suggestions
      return new Response(
        JSON.stringify({
          suggestions: [
            "Finanças Pessoais",
            "Marketing Digital",
            "Desenvolvimento Pessoal",
            "Tecnologia e Inovação",
            "Saúde e Bem-estar"
          ]
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const prompt = partialInput && partialInput.trim()
      ? `Based on the partial input "${partialInput}", suggest 5 trending video content niches in Portuguese (Brazil). The niches should be specific, monetizable, and suitable for YouTube/TikTok/Instagram.`
      : "Suggest 5 trending video content niches in Portuguese (Brazil). The niches should be specific, monetizable, and suitable for YouTube/TikTok/Instagram.";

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
            content: "You are a content strategist helping creators find profitable niches. Always respond in Portuguese (Brazil)."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "return_suggestions",
              description: "Return the niche suggestions",
              parameters: {
                type: "object",
                properties: {
                  suggestions: {
                    type: "array",
                    items: { type: "string" },
                    description: "List of 5 niche suggestions in Portuguese"
                  }
                },
                required: ["suggestions"]
              }
            }
          }
        ],
        tool_choice: { type: "function", function: { name: "return_suggestions" } }
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI API error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Credits exhausted. Please add funds." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      throw new Error(`AI API error: ${response.status}`);
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    
    if (toolCall?.function?.arguments) {
      const parsed = JSON.parse(toolCall.function.arguments);
      return new Response(
        JSON.stringify({ suggestions: parsed.suggestions || [] }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Fallback if tool call parsing fails
    return new Response(
      JSON.stringify({
        suggestions: [
          "Finanças Pessoais",
          "Marketing Digital",
          "Desenvolvimento Pessoal",
          "Tecnologia e Inovação",
          "Saúde e Bem-estar"
        ]
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error suggesting niches:", error);
    return new Response(
      JSON.stringify({
        suggestions: [
          "Finanças Pessoais",
          "Marketing Digital",
          "Desenvolvimento Pessoal",
          "Tecnologia e Inovação",
          "Saúde e Bem-estar"
        ],
        error: "Using fallback suggestions"
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
