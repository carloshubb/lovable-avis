-- Update get_public_profile function to include rating_style and star_thickness
DROP FUNCTION IF EXISTS get_public_profile(uuid);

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
  rating_style text,
  star_thickness text,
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
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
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
    rating_style,
    star_thickness,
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
$function$;