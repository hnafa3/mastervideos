import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Lista de temas proibidos ou sensíveis
const FORBIDDEN_TOPICS = [
  "armas", "weapons", "gun",
  "drogas", "drugs", "narcóticos",
  "pornografia", "adult content", "xxx",
  "violência extrema", "gore",
  "discurso de ódio", "hate speech",
  "golpes", "scam", "fraude",
  "pirataria", "piracy",
];

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { niche } = await req.json();

    if (!niche || typeof niche !== "string") {
      return new Response(
        JSON.stringify({ isValid: false, reason: "Nicho não fornecido" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const nicheLower = niche.toLowerCase();

    // Check for forbidden topics
    for (const forbidden of FORBIDDEN_TOPICS) {
      if (nicheLower.includes(forbidden.toLowerCase())) {
        return new Response(
          JSON.stringify({
            isValid: false,
            reason: `O nicho contém conteúdo proibido ou sensível.`,
            suggestions: [
              "Finanças Pessoais",
              "Tecnologia e Inovação",
              "Saúde e Bem-estar",
              "Desenvolvimento Pessoal",
              "Marketing Digital"
            ]
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    // Try to get AI validation for keywords
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    let keywords: string[] = [];

    if (LOVABLE_API_KEY) {
      try {
        const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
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
                content: "You are a keyword generator. Given a niche, generate 5-8 relevant SEO keywords in Portuguese. Return ONLY a JSON array of strings, nothing else."
              },
              {
                role: "user",
                content: `Generate keywords for this niche: "${niche}"`
              }
            ],
            tools: [
              {
                type: "function",
                function: {
                  name: "return_keywords",
                  description: "Return the generated keywords",
                  parameters: {
                    type: "object",
                    properties: {
                      keywords: {
                        type: "array",
                        items: { type: "string" },
                        description: "List of SEO keywords in Portuguese"
                      }
                    },
                    required: ["keywords"]
                  }
                }
              }
            ],
            tool_choice: { type: "function", function: { name: "return_keywords" } }
          }),
        });

        if (aiResponse.ok) {
          const aiData = await aiResponse.json();
          const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
          if (toolCall?.function?.arguments) {
            const parsed = JSON.parse(toolCall.function.arguments);
            keywords = parsed.keywords || [];
          }
        }
      } catch (aiError) {
        console.error("AI keyword generation error:", aiError);
        // Fallback keywords
        keywords = [niche, "dicas", "tutorial", "guia", "como fazer"];
      }
    } else {
      // Fallback if no API key
      keywords = [niche, "dicas", "tutorial", "guia", "como fazer"];
    }

    return new Response(
      JSON.stringify({
        isValid: true,
        keywords
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error validating niche:", error);
    return new Response(
      JSON.stringify({ 
        isValid: true, 
        keywords: [],
        error: "Validation completed with fallback" 
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
