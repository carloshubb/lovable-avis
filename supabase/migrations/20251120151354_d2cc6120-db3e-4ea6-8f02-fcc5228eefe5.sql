-- Add rating style and star customization options to profiles
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS rating_style TEXT DEFAULT 'stars' CHECK (rating_style IN ('stars', 'faces')),
ADD COLUMN IF NOT EXISTS star_thickness TEXT DEFAULT 'normal' CHECK (star_thickness IN ('thin', 'normal', 'thick'));