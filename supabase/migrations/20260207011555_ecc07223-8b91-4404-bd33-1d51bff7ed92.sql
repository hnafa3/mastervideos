-- Fix plan_limits public exposure: restrict to authenticated users only
DROP POLICY IF EXISTS "Everyone can view plan limits" ON plan_limits;
CREATE POLICY "Authenticated users can view plan limits" 
ON plan_limits FOR SELECT 
USING (auth.uid() IS NOT NULL);

-- Also update the social_credentials_token_exposure issue by ensuring
-- the RLS policies properly block direct access to tokens
-- (Already implemented: users must use social_credentials_safe view or upsert_social_credential function)