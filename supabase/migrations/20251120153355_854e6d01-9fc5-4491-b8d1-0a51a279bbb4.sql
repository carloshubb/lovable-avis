-- Add card styling fields to profiles
ALTER TABLE profiles
ADD COLUMN card_shadow TEXT DEFAULT '0 4px 6px -1px rgb(0 0 0 / 0.1)',
ADD COLUMN card_border_radius TEXT DEFAULT '1rem';