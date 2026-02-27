-- Fix: Add DELETE and UPDATE policies to reviews table
-- This allows business owners to manage reviews they received

CREATE POLICY "Users can delete reviews they received"
ON reviews FOR DELETE
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their reviews metadata"
ON reviews FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);