import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { userId, oldPassword, newPassword } = await req.json();

    if (!userId || !oldPassword || !newPassword) {
      return new Response(
        JSON.stringify({ success: false, message: "Dados incompletos" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return new Response(
        JSON.stringify({ success: false, message: "Nova senha deve ter pelo menos 6 caracteres" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    if (newPassword === 'admin') {
      return new Response(
        JSON.stringify({ success: false, message: "Escolha uma senha diferente de 'admin'" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });

    // Verify the old password in admin_credentials
    const { data: adminCred, error: credError } = await supabaseAdmin
      .from('admin_credentials')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (credError || !adminCred) {
      return new Response(
        JSON.stringify({ success: false, message: "Credenciais não encontradas" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 404 }
      );
    }

    if (adminCred.password_hash !== oldPassword) {
      return new Response(
        JSON.stringify({ success: false, message: "Senha atual incorreta" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 401 }
      );
    }

    // Update password in auth
    const { error: updateAuthError } = await supabaseAdmin.auth.admin.updateUserById(userId, {
      password: newPassword
    });

    if (updateAuthError) {
      console.error('Error updating auth password:', updateAuthError);
      return new Response(
        JSON.stringify({ success: false, message: "Erro ao atualizar senha" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
      );
    }

    // Update admin_credentials
    const { error: updateCredError } = await supabaseAdmin
      .from('admin_credentials')
      .update({ 
        password_hash: newPassword, 
        must_change_password: false,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', userId);

    if (updateCredError) {
      console.error('Error updating admin credentials:', updateCredError);
    }

    // Update profile
    await supabaseAdmin
      .from('profiles')
      .update({ must_change_password: false })
      .eq('user_id', userId);

    // Get user email
    const { data: authUser } = await supabaseAdmin.auth.admin.getUserById(userId);

    return new Response(
      JSON.stringify({ 
        success: true, 
        email: authUser?.user?.email,
        message: "Senha alterada com sucesso" 
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error('Admin change password error:', error);
    return new Response(
      JSON.stringify({ success: false, message: "Erro interno do servidor" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
