-- Drop the insecure view and recreate with security_invoker
DROP VIEW IF EXISTS public.social_credentials_safe;

-- Recreate view with security_invoker (uses caller's permissions, not definer's)
CREATE VIEW public.social_credentials_safe
WITH (security_invoker = on) AS
SELECT 
  id,
  user_id,
  platform,
  CASE 
    WHEN access_token IS NOT NULL THEN '********'
    ELSE NULL 
  END as access_token_masked,
  CASE 
    WHEN refresh_token IS NOT NULL THEN '********'
    ELSE NULL 
  END as refresh_token_masked,
  expires_at,
  account_name,
  created_at,
  updated_at,
  (access_token IS NOT NULL) as is_connected
FROM social_credentials;