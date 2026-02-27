-- Allow public read access to profiles for the public review page
CREATE POLICY "Anyone can view profiles for public review"
ON public.profiles
FOR SELECT
USING (true);