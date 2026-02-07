-- Enable pgcrypto extension for encryption
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Create a secure function to encrypt tokens before storage
CREATE OR REPLACE FUNCTION encrypt_token(token TEXT)
RETURNS TEXT AS $$
BEGIN
  IF token IS NULL THEN
    RETURN NULL;
  END IF;
  -- Use pgcrypto to encrypt with a server-side key derived from a secret
  RETURN encode(
    pgp_sym_encrypt(
      token,
      current_setting('app.encryption_key', true)
    ),
    'base64'
  );
EXCEPTION WHEN OTHERS THEN
  -- If encryption fails (e.g., key not set), return null for safety
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create a secure function to decrypt tokens (only accessible via service role)
CREATE OR REPLACE FUNCTION decrypt_token(encrypted_token TEXT)
RETURNS TEXT AS $$
BEGIN
  IF encrypted_token IS NULL THEN
    RETURN NULL;
  END IF;
  RETURN pgp_sym_decrypt(
    decode(encrypted_token, 'base64'),
    current_setting('app.encryption_key', true)
  );
EXCEPTION WHEN OTHERS THEN
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Drop existing policies on social_credentials
DROP POLICY IF EXISTS "Users can view own credentials" ON social_credentials;
DROP POLICY IF EXISTS "Users can insert own credentials" ON social_credentials;
DROP POLICY IF EXISTS "Users can update own credentials" ON social_credentials;
DROP POLICY IF EXISTS "Users can delete own credentials" ON social_credentials;

-- Create a secure view that hides the raw tokens from users
CREATE OR REPLACE VIEW public.social_credentials_safe AS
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

-- Create new restrictive RLS policies
-- Users can only see if they have a connection (not the actual tokens)
CREATE POLICY "Users can view own credentials metadata"
ON social_credentials
FOR SELECT
USING (auth.uid() = user_id);

-- Only allow inserts through a secure function (to be created)
CREATE POLICY "No direct inserts"
ON social_credentials
FOR INSERT
WITH CHECK (false);

-- Only allow updates through a secure function
CREATE POLICY "No direct updates"
ON social_credentials
FOR UPDATE
USING (false);

-- Users can delete their own credentials
CREATE POLICY "Users can delete own credentials"
ON social_credentials
FOR DELETE
USING (auth.uid() = user_id);

-- Create a secure function for upserting credentials (encrypts tokens)
CREATE OR REPLACE FUNCTION upsert_social_credential(
  p_platform social_platform,
  p_access_token TEXT,
  p_refresh_token TEXT DEFAULT NULL,
  p_expires_at TIMESTAMPTZ DEFAULT NULL,
  p_account_name TEXT DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  v_user_id UUID;
  v_credential_id UUID;
  v_encrypted_access TEXT;
  v_encrypted_refresh TEXT;
BEGIN
  -- Get current user
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  
  -- Encrypt tokens
  v_encrypted_access := encrypt_token(p_access_token);
  v_encrypted_refresh := encrypt_token(p_refresh_token);
  
  -- Upsert the credential
  INSERT INTO social_credentials (
    user_id,
    platform,
    access_token,
    refresh_token,
    expires_at,
    account_name
  ) VALUES (
    v_user_id,
    p_platform,
    v_encrypted_access,
    v_encrypted_refresh,
    p_expires_at,
    p_account_name
  )
  ON CONFLICT (user_id, platform) 
  DO UPDATE SET
    access_token = v_encrypted_access,
    refresh_token = v_encrypted_refresh,
    expires_at = p_expires_at,
    account_name = COALESCE(p_account_name, social_credentials.account_name),
    updated_at = now()
  RETURNING id INTO v_credential_id;
  
  RETURN v_credential_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Add unique constraint for upsert to work
ALTER TABLE social_credentials 
ADD CONSTRAINT social_credentials_user_platform_unique 
UNIQUE (user_id, platform);

-- Grant execute permission on the upsert function
GRANT EXECUTE ON FUNCTION upsert_social_credential TO authenticated;

-- Revoke direct access to encryption/decryption functions from regular users
REVOKE EXECUTE ON FUNCTION encrypt_token FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION decrypt_token FROM PUBLIC;

-- Only service role should be able to decrypt (for edge functions)
GRANT EXECUTE ON FUNCTION decrypt_token TO service_role;