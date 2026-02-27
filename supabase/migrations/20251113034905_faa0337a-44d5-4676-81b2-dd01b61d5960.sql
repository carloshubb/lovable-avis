-- Drop the public SELECT policies that expose business data
DROP POLICY IF EXISTS "Anyone can view star configs" ON star_configs;
DROP POLICY IF EXISTS "Anyone can view rewards" ON game_rewards;

-- Create a security definer function to return only necessary star config data for public review pages
CREATE OR REPLACE FUNCTION public.get_public_review_config(target_user_id uuid)
RETURNS TABLE (
  star_number integer,
  action text,
  message text,
  button_text text,
  form_fields jsonb
)
SECURITY DEFINER
SET search_path = public
LANGUAGE sql
STABLE
AS $$
  SELECT star_number, action, message, button_text, form_fields
  FROM star_configs
  WHERE user_id = target_user_id
  ORDER BY star_number;
$$;

-- Create a security definer function to return only necessary game rewards for public review pages
CREATE OR REPLACE FUNCTION public.get_public_game_rewards(target_user_id uuid)
RETURNS TABLE (
  id uuid,
  title text,
  description text,
  probability integer,
  color text
)
SECURITY DEFINER
SET search_path = public
LANGUAGE sql
STABLE
AS $$
  SELECT id, title, description, probability, color
  FROM game_rewards
  WHERE user_id = target_user_id;
$$;