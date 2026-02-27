-- Add detailed color customization for thank you page
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS thankyou_icon_color text DEFAULT '#10b981',
ADD COLUMN IF NOT EXISTS thankyou_heading_color text DEFAULT NULL,
ADD COLUMN IF NOT EXISTS thankyou_message_color text DEFAULT NULL,
ADD COLUMN IF NOT EXISTS thankyou_card_background text DEFAULT NULL,
ADD COLUMN IF NOT EXISTS thankyou_border_color text DEFAULT NULL;