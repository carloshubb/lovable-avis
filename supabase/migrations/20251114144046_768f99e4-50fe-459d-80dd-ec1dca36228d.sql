-- Create a function to check if a user has an active subscription
-- This can be called from RLS policies
CREATE OR REPLACE FUNCTION public.has_active_subscription(target_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  profile_email text;
  has_subscription boolean := false;
BEGIN
  -- Get user email from profiles
  SELECT email INTO profile_email
  FROM profiles
  WHERE id = target_user_id;
  
  IF profile_email IS NULL THEN
    RETURN false;
  END IF;
  
  -- For now, we'll add a subscription_active field to profiles
  -- that edge functions can update when subscription status changes
  -- This is more efficient than calling Stripe on every request
  
  RETURN false; -- Will be updated by edge functions
END;
$$;

-- Add subscription_active field to profiles table
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS subscription_active boolean DEFAULT false;

-- Update the get_public_review_config function to check subscription
CREATE OR REPLACE FUNCTION public.get_public_review_config(target_user_id uuid)
RETURNS TABLE(star_number integer, action text, message text, button_text text, form_fields jsonb)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT star_number, action, message, button_text, form_fields
  FROM star_configs sc
  JOIN profiles p ON p.id = sc.user_id
  WHERE sc.user_id = target_user_id
  AND p.subscription_active = true
  ORDER BY star_number;
$$;

-- Update the get_public_game_rewards function to check subscription
CREATE OR REPLACE FUNCTION public.get_public_game_rewards(target_user_id uuid)
RETURNS TABLE(id uuid, title text, description text, probability integer, color text)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT gr.id, gr.title, gr.description, gr.probability, gr.color
  FROM game_rewards gr
  JOIN profiles p ON p.id = gr.user_id
  WHERE gr.user_id = target_user_id
  AND p.subscription_active = true;
$$;