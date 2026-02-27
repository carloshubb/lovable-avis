-- Fix #1: Remove public email exposure from profiles table
-- Drop the overly permissive policy
DROP POLICY IF EXISTS "Anyone can view profiles for public review" ON profiles;

-- Create a secure function that returns only non-sensitive profile data
CREATE OR REPLACE FUNCTION public.get_public_profile(target_user_id uuid)
RETURNS TABLE(
  id uuid,
  name text,
  description text,
  avatar text,
  background_color text,
  text_color text,
  font_family text,
  star_color text,
  button_color text,
  button_text_color text,
  input_border_color text,
  input_background_color text,
  wheel_button_color text,
  wheel_text_orientation text,
  game_enabled boolean,
  game_type text,
  rating_text text,
  thankyou_heading text,
  thankyou_message text,
  thankyou_additional_text text,
  thankyou_icon_color text,
  thankyou_heading_color text,
  thankyou_message_color text,
  thankyou_card_background text,
  thankyou_border_color text,
  thankyou_background_color text,
  thankyou_text_color text,
  thankyou_font_family text,
  thankyou_style_mode text,
  subscription_active boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    id,
    name,
    description,
    avatar,
    background_color,
    text_color,
    font_family,
    star_color,
    button_color,
    button_text_color,
    input_border_color,
    input_background_color,
    wheel_button_color,
    wheel_text_orientation,
    game_enabled,
    game_type,
    rating_text,
    thankyou_heading,
    thankyou_message,
    thankyou_additional_text,
    thankyou_icon_color,
    thankyou_heading_color,
    thankyou_message_color,
    thankyou_card_background,
    thankyou_border_color,
    thankyou_background_color,
    thankyou_text_color,
    thankyou_font_family,
    thankyou_style_mode,
    subscription_active
  FROM profiles
  WHERE id = target_user_id;
$$;

-- Fix #2: Add validation constraints to reviews table to prevent spam
-- Add check constraints for data validation
ALTER TABLE reviews 
DROP CONSTRAINT IF EXISTS valid_rating;

ALTER TABLE reviews 
ADD CONSTRAINT valid_rating CHECK (rating >= 1 AND rating <= 5);

ALTER TABLE reviews 
DROP CONSTRAINT IF EXISTS valid_name_length;

ALTER TABLE reviews 
ADD CONSTRAINT valid_name_length CHECK (length(visitor_name) > 0 AND length(visitor_name) <= 100);

ALTER TABLE reviews 
DROP CONSTRAINT IF EXISTS valid_message_length;

ALTER TABLE reviews 
ADD CONSTRAINT valid_message_length CHECK (message IS NULL OR length(message) <= 1000);

-- Ensure user_id references a valid profile (prevents orphaned reviews)
-- First check if constraint exists before dropping
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'reviews_user_id_fkey' 
    AND table_name = 'reviews'
  ) THEN
    ALTER TABLE reviews DROP CONSTRAINT reviews_user_id_fkey;
  END IF;
END $$;

ALTER TABLE reviews
ADD CONSTRAINT reviews_user_id_fkey 
FOREIGN KEY (user_id) 
REFERENCES profiles(id) 
ON DELETE CASCADE;