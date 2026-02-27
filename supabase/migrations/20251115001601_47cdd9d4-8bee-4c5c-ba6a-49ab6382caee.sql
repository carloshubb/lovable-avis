-- Add spin wheel customization columns to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS wheel_button_color text DEFAULT '#FF6B35',
ADD COLUMN IF NOT EXISTS wheel_text_orientation text DEFAULT 'horizontal';