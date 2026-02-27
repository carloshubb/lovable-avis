-- Add custom_domain field to profiles table
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS custom_domain TEXT;

-- Add a comment to explain the field
COMMENT ON COLUMN public.profiles.custom_domain IS 'Custom domain for public review page (e.g., www.quickavis.fr)';