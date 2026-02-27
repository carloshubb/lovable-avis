-- Add rating_text column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN rating_text text DEFAULT 'Rate your experience';