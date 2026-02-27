-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  avatar TEXT,
  onboarding_complete BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Create star configurations table
CREATE TABLE public.star_configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  star_number INTEGER NOT NULL CHECK (star_number BETWEEN 1 AND 5),
  action TEXT NOT NULL CHECK (action IN ('message', 'form')),
  message TEXT,
  button_text TEXT DEFAULT 'Continue',
  redirect_link TEXT,
  form_fields JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, star_number)
);

-- Enable RLS
ALTER TABLE public.star_configs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for star_configs
CREATE POLICY "Users can manage their own star configs"
  ON public.star_configs FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Anyone can view star configs"
  ON public.star_configs FOR SELECT
  USING (true);

-- Create game rewards table
CREATE TABLE public.game_rewards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  probability INTEGER NOT NULL CHECK (probability >= 0 AND probability <= 100),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.game_rewards ENABLE ROW LEVEL SECURITY;

-- RLS Policies for game_rewards
CREATE POLICY "Users can manage their own rewards"
  ON public.game_rewards FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Anyone can view rewards"
  ON public.game_rewards FOR SELECT
  USING (true);

-- Create reviews table
CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  visitor_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  message TEXT,
  form_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- RLS Policies for reviews
CREATE POLICY "Users can view their own reviews"
  ON public.reviews FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Anyone can insert reviews"
  ON public.reviews FOR INSERT
  WITH CHECK (true);

-- Create function to handle new user profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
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

-- Trigger to create profile on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Add updated_at triggers
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();