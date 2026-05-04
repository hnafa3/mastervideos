-- 1. Remove direct SELECT on admin_credentials (password verification happens only in edge function with service role)
DROP POLICY IF EXISTS "Only admins can view admin credentials" ON public.admin_credentials;

-- 2. Restrict access to encrypted token columns on social_credentials
-- Users keep RLS-based access to their row metadata, but cannot read the encrypted token columns from the client
REVOKE SELECT (access_token, refresh_token) ON public.social_credentials FROM anon, authenticated;

-- 3. Add explicit UPDATE policy for generated_content
CREATE POLICY "Users can update their own content"
ON public.generated_content
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);