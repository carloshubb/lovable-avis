-- Create tables for Google Reviews management

-- Table for storing Google account credentials
CREATE TABLE IF NOT EXISTS public.google_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  access_token TEXT NOT NULL,
  refresh_token TEXT NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id)
);

-- Table for storing Google Business locations
CREATE TABLE IF NOT EXISTS public.business_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  google_account_id UUID NOT NULL REFERENCES google_accounts(id) ON DELETE CASCADE,
  location_id TEXT NOT NULL,
  location_name TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, location_id)
);

-- Table for storing Google Reviews
CREATE TABLE IF NOT EXISTS public.google_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  location_id UUID NOT NULL REFERENCES business_locations(id) ON DELETE CASCADE,
  review_id_google TEXT NOT NULL,
  reviewer_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  review_time TIMESTAMP WITH TIME ZONE NOT NULL,
  response_text TEXT,
  response_time TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(review_id_google)
);

-- Table for auto-reply settings
CREATE TABLE IF NOT EXISTS public.auto_reply_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  enabled BOOLEAN DEFAULT false,
  reply_tone TEXT DEFAULT 'professional',
  auto_reply_positive BOOLEAN DEFAULT false,
  auto_reply_negative BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable RLS
ALTER TABLE public.google_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.google_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auto_reply_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for google_accounts
CREATE POLICY "Users can manage their own Google accounts"
  ON public.google_accounts
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for business_locations
CREATE POLICY "Users can manage their own locations"
  ON public.business_locations
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for google_reviews
CREATE POLICY "Users can view their own reviews"
  ON public.google_reviews
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own reviews"
  ON public.google_reviews
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "System can insert reviews"
  ON public.google_reviews
  FOR INSERT
  WITH CHECK (true);

-- RLS Policies for auto_reply_settings
CREATE POLICY "Users can manage their own auto-reply settings"
  ON public.auto_reply_settings
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX idx_google_accounts_user_id ON public.google_accounts(user_id);
CREATE INDEX idx_business_locations_user_id ON public.business_locations(user_id);
CREATE INDEX idx_google_reviews_user_id ON public.google_reviews(user_id);
CREATE INDEX idx_google_reviews_location_id ON public.google_reviews(location_id);
CREATE INDEX idx_google_reviews_rating ON public.google_reviews(rating);
CREATE INDEX idx_google_reviews_review_time ON public.google_reviews(review_time DESC);

-- Trigger for updated_at
CREATE TRIGGER update_google_accounts_updated_at
  BEFORE UPDATE ON public.google_accounts
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER update_auto_reply_settings_updated_at
  BEFORE UPDATE ON public.auto_reply_settings
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();