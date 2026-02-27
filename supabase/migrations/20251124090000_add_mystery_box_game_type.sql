-- Allow the profiles.game_type constraint to include the Mystery Box variant
ALTER TABLE public.profiles
DROP CONSTRAINT IF EXISTS profiles_game_type_check;

ALTER TABLE public.profiles
ADD CONSTRAINT profiles_game_type_check
CHECK (game_type IN ('wheel', 'slot', 'scratch', 'mystery'));

