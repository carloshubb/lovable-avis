-- Add custom text fields for thank you page
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS thankyou_heading text DEFAULT 'Thank You!',
ADD COLUMN IF NOT EXISTS thankyou_message text DEFAULT 'Your review has been submitted successfully',
ADD COLUMN IF NOT EXISTS thankyou_additional_text text DEFAULT 'We appreciate your feedback and will use it to improve our services';