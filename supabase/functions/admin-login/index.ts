import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import * as bcrypt from "https://deno.land/x/bcrypt@v0.4.1/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { username, password } = await req.json();

    if (!username || !password) {
      return new Response(
        JSON.stringify({ success: false, message: "Usuário e senha são obrigatórios" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    // Basic input validation
    if (typeof username !== 'string' || username.length > 50 || typeof password !== 'string' || password.length > 128) {
      return new Response(
        JSON.stringify({ success: false, message: "Dados inválidos" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });

    // Check admin credentials table
    const { data: adminCred, error: credError } = await supabaseAdmin
      .from('admin_credentials')
      .select('*')
      .eq('username', username)
      .single();

    // If no admin exists yet and credentials are admin/admin, create initial admin with hashed password
    if (credError && username === 'admin' && password === 'admin') {
      // Hash the initial password
      const hashedPassword = await bcrypt.hash('admin', 10);
      
      // Create admin user in auth
      const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email: 'admin@viralcut.local',
        password: 'admin',
        email_confirm: true,
        user_metadata: { full_name: 'Administrador' }
      });

      if (authError && !authError.message.includes('already been registered')) {
        console.error('Error creating admin auth user:', authError);
        return new Response(
          JSON.stringify({ success: false, message: "Erro ao criar usuário admin" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
        );
      }

      // Get the user ID (either from creation or existing)
      let userId = authUser?.user?.id;
      
      if (!userId) {
        const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
        const existingAdmin = existingUsers?.users?.find(u => u.email === 'admin@viralcut.local');
        userId = existingAdmin?.id;
      }

      if (!userId) {
        return new Response(
          JSON.stringify({ success: false, message: "Erro ao obter ID do admin" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
        );
      }

      // Ensure profile exists
      await supabaseAdmin.from('profiles').upsert({
        user_id: userId,
        status: 'approved',
        plan: 'free',
        must_change_password: true,
        full_name: 'Administrador'
      }, { onConflict: 'user_id' });

      // Ensure admin role exists
      await supabaseAdmin.from('user_roles').upsert({
        user_id: userId,
        role: 'admin'
      }, { onConflict: 'user_id, role' });

      // Create admin credentials entry with hashed password
      await supabaseAdmin.from('admin_credentials').insert({
        username: 'admin',
        password_hash: hashedPassword,
        user_id: userId,
        must_change_password: true
      });

      return new Response(
        JSON.stringify({ 
          success: true, 
          mustChangePassword: true,
          userId: userId,
          email: 'admin@viralcut.local',
          message: "Admin inicial criado. Altere a senha."
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!adminCred) {
      // Perform a dummy bcrypt compare to normalize response timing and prevent username enumeration
      try {
        await bcrypt.compare(password, "$2a$10$CwTycUXWue0Thq9StjUM0uJ8.dC1l5d5pLDBn8m1Vh5K0Yd6Y1Kqu");
      } catch (_) {
        // ignore
      }
      return new Response(
        JSON.stringify({ success: false, message: "Credenciais inválidas" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 401 }
      );
    }

    // Verify password using bcrypt or plaintext (migration support)
    let isValid = false;
    
    // Check if password_hash looks like a bcrypt hash (starts with $2a$, $2b$, or $2y$)
    const isBcryptHash = adminCred.password_hash?.startsWith('$2a$') || 
                         adminCred.password_hash?.startsWith('$2b$') || 
                         adminCred.password_hash?.startsWith('$2y$');
    
    if (isBcryptHash) {
      // Compare using bcrypt
      try {
        isValid = await bcrypt.compare(password, adminCred.password_hash);
      } catch (e) {
        console.error('bcrypt compare error:', e);
        isValid = false;
      }
    } else {
      // Plaintext password - compare directly and migrate if match
      if (adminCred.password_hash === password) {
        isValid = true;
        // Migrate plaintext password to bcrypt hash
        try {
          const hashedPassword = await bcrypt.hash(password, 10);
          await supabaseAdmin
            .from('admin_credentials')
            .update({ password_hash: hashedPassword })
            .eq('id', adminCred.id);
          console.log(`Migrated plaintext password for admin ${adminCred.username} to bcrypt hash`);
        } catch (e) {
          console.error('Failed to migrate password:', e);
        }
      }
    }

    if (!isValid) {
      return new Response(
        JSON.stringify({ success: false, message: "Credenciais inválidas" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 401 }
      );
    }

    // Get user email for auth
    const { data: authUser } = await supabaseAdmin.auth.admin.getUserById(adminCred.user_id);

    if (!authUser?.user) {
      return new Response(
        JSON.stringify({ success: false, message: "Usuário não encontrado" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 404 }
      );
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        mustChangePassword: adminCred.must_change_password,
        userId: adminCred.user_id,
        email: authUser.user.email,
        message: adminCred.must_change_password ? "Altere a senha antes de continuar" : "Login realizado"
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error('Admin login error:', error);
    return new Response(
      JSON.stringify({ success: false, message: "Erro interno do servidor" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
