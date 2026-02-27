import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

async function refreshAccessToken(refreshToken: string) {
  const GOOGLE_CLIENT_ID = Deno.env.get('GOOGLE_CLIENT_ID');
  const GOOGLE_CLIENT_SECRET = Deno.env.get('GOOGLE_CLIENT_SECRET');

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: GOOGLE_CLIENT_ID!,
      client_secret: GOOGLE_CLIENT_SECRET!,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to refresh access token');
  }

  const tokens = await response.json();
  return tokens.access_token;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      throw new Error('Missing authorization header');
    }

    const { reviewId, replyText } = await req.json();

    if (!reviewId || !replyText) {
      throw new Error('Missing reviewId or replyText');
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );

    // Get user from JWT
    const jwt = authHeader.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(jwt);
    
    if (userError || !user) {
      throw new Error('Unauthorized');
    }

    console.log('Publishing reply for review:', reviewId);

    // Get the review
    const { data: review, error: reviewError } = await supabase
      .from('google_reviews')
      .select('*, business_locations!inner(location_id)')
      .eq('id', reviewId)
      .eq('user_id', user.id)
      .single();

    if (reviewError || !review) {
      throw new Error('Review not found');
    }

    // Get user's Google account
    const { data: googleAccount, error: accountError } = await supabase
      .from('google_accounts')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (accountError || !googleAccount) {
      throw new Error('Google account not connected');
    }

    // Check if token is expired and refresh if needed
    let accessToken = googleAccount.access_token;
    const expiresAt = new Date(googleAccount.expires_at);
    
    if (expiresAt < new Date()) {
      console.log('Access token expired, refreshing...');
      accessToken = await refreshAccessToken(googleAccount.refresh_token);
      
      await supabase
        .from('google_accounts')
        .update({
          access_token: accessToken,
          expires_at: new Date(Date.now() + 3600 * 1000).toISOString(),
        })
        .eq('user_id', user.id);
    }

    // Publish reply to Google
    const publishResponse = await fetch(
      `https://mybusiness.googleapis.com/v4/${review.business_locations.location_id}/reviews/${review.review_id_google}/reply`,
      {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          comment: replyText,
        }),
      }
    );

    if (!publishResponse.ok) {
      const errorText = await publishResponse.text();
      console.error('Google API error:', errorText);
      throw new Error('Failed to publish reply to Google');
    }

    console.log('Reply published successfully');

    // Update review in database
    await supabase
      .from('google_reviews')
      .update({
        response_text: replyText,
        response_time: new Date().toISOString(),
      })
      .eq('id', reviewId);

    return new Response(JSON.stringify({
      success: true,
      message: 'Reply published successfully',
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in publish-reply:', error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
