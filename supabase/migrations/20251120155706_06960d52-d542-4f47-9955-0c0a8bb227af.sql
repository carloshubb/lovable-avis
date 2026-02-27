-- Fix the game_type check constraint to allow 'slot' value
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_game_type_check;

ALTER TABLE public.profiles 
ADD CONSTRAINT profiles_game_type_check 
CHECK (game_type IN ('wheel', 'slot', 'scratch'));