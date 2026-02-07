-- Fix system_logs insert abuse: replace permissive INSERT with controlled function

-- 1. Drop the permissive INSERT policy
DROP POLICY IF EXISTS "Authenticated users can insert logs" ON system_logs;

-- 2. Create a controlled logging function with action whitelist
CREATE OR REPLACE FUNCTION public.log_action(
  p_action TEXT,
  p_details JSONB DEFAULT NULL
) RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE 
  v_log_id UUID;
  v_allowed_actions TEXT[] := ARRAY[
    'login', 'logout', 'signup',
    'video_create', 'video_update', 'video_delete',
    'project_create', 'project_update', 'project_delete',
    'schedule_create', 'schedule_update', 'schedule_delete',
    'profile_update', 'password_change',
    'admin_user_approve', 'admin_user_reject', 'admin_user_block',
    'admin_role_change', 'content_generate', 'transcription_request'
  ];
BEGIN
  -- Validate action from whitelist
  IF NOT (p_action = ANY(v_allowed_actions)) THEN
    RAISE EXCEPTION 'Invalid action: %', p_action;
  END IF;
  
  -- Limit details size (max 10KB)
  IF p_details IS NOT NULL AND length(p_details::text) > 10240 THEN
    RAISE EXCEPTION 'Details payload too large';
  END IF;
  
  INSERT INTO system_logs (user_id, action, details, ip_address)
  VALUES (
    auth.uid(), 
    p_action, 
    p_details, 
    current_setting('request.headers', true)::json->>'x-forwarded-for'
  )
  RETURNING id INTO v_log_id;
  
  RETURN v_log_id;
END;
$$;

-- 3. Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.log_action(TEXT, JSONB) TO authenticated;

-- 4. Revoke direct INSERT on system_logs from public (extra safety)
REVOKE INSERT ON system_logs FROM public;
REVOKE INSERT ON system_logs FROM authenticated;