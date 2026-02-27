-- Fix existing functions to have proper search_path set
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', 'User')
  );
  
  -- Create default star configurations
  INSERT INTO public.star_configs (user_id, star_number, action, message, button_text)
  VALUES 
    (NEW.id, 1, 'message', '', 'Continue'),
    (NEW.id, 2, 'message', '', 'Continue'),
    (NEW.id, 3, 'message', '', 'Continue'),
    (NEW.id, 4, 'form', '', 'Submit'),
    (NEW.id, 5, 'message', '', 'Continue');
  
  -- Update star 4 to have form fields
  UPDATE public.star_configs
  SET form_fields = '["name", "email"]'::jsonb
  WHERE user_id = NEW.id AND star_number = 4;
  
  -- Create default game rewards
  INSERT INTO public.game_rewards (user_id, title, description, probability)
  VALUES
    (NEW.id, '10% Discount', 'Get 10% off your next purchase!', 30),
    (NEW.id, 'Free Item', 'Claim a free item!', 20),
    (NEW.id, 'Better Luck Next Time', 'Try again!', 50);
  
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Also fix the admin handler function
CREATE OR REPLACE FUNCTION public.handle_admin_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  -- Check if this is the admin email
  IF NEW.email = 'alanecom2025@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$;