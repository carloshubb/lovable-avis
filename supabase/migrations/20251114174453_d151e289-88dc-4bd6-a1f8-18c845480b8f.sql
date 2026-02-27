-- Add game enabled toggle and thank you page styling options to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS game_enabled boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS thankyou_style_mode text DEFAULT 'default',
ADD COLUMN IF NOT EXISTS thankyou_background_color text,
ADD COLUMN IF NOT EXISTS thankyou_text_color text,
ADD COLUMN IF NOT EXISTS thankyou_font_family text;