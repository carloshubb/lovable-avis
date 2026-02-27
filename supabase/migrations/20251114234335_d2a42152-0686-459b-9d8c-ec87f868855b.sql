-- Add customization fields for stars, buttons, and input styling
ALTER TABLE public.profiles 
ADD COLUMN star_color TEXT DEFAULT '#FF6B35',
ADD COLUMN button_color TEXT DEFAULT '#FF6B35',
ADD COLUMN button_text_color TEXT DEFAULT '#FFFFFF',
ADD COLUMN input_border_color TEXT DEFAULT '#E5E7EB',
ADD COLUMN input_background_color TEXT DEFAULT '#FFFFFF';