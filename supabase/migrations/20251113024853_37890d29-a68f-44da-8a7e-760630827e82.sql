-- Add reward_won field to reviews table to store which reward the customer won
ALTER TABLE public.reviews
ADD COLUMN reward_won TEXT;