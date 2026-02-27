-- Add customization fields to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS background_color text DEFAULT '#ffffff',
ADD COLUMN IF NOT EXISTS text_color text DEFAULT '#000000',
ADD COLUMN IF NOT EXISTS font_family text DEFAULT 'Inter';