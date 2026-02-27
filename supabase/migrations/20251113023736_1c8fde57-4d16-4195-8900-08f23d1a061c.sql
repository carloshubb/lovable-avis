-- Add color field to game_rewards table
ALTER TABLE public.game_rewards
ADD COLUMN color TEXT DEFAULT '#3b82f6';

-- Add game_type field to profiles table
ALTER TABLE public.profiles
ADD COLUMN game_type TEXT DEFAULT 'wheel' CHECK (game_type IN ('wheel', 'scratch'));