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

    console.log('Syncing reviews for user:', user.id);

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

    // Get user's business locations
    const { data: locations, error: locationsError } = await supabase
      .from('business_locations')
      .select('*')
      .eq('user_id', user.id);

    if (locationsError || !locations || locations.length === 0) {
      throw new Error('No business locations found. Please sync locations first.');
    }

    console.log(`Found ${locations.length} locations to sync reviews from`);

    let totalReviewsSynced = 0;

    // For each location, fetch reviews
    for (const location of locations) {
      console.log('Fetching reviews for location:', location.location_name);
      
      const reviewsResponse = await fetch(
        `https://mybusiness.googleapis.com/v4/${location.location_id}/reviews`,
        {
          headers: { 'Authorization': `Bearer ${accessToken}` },
        }
      );

      if (!reviewsResponse.ok) {
        console.error('Reviews API error for location:', location.location_id);
        continue;
      }

      const reviewsData = await reviewsResponse.json();
      const reviews = reviewsData.reviews || [];
      console.log(`Found ${reviews.length} reviews for ${location.location_name}`);

      // Save each review
      for (const review of reviews) {
        const { error: insertError } = await supabase
          .from('google_reviews')
          .upsert({
            user_id: user.id,
            location_id: location.id,
            review_id_google: review.reviewId,
            reviewer_name: review.reviewer?.displayName || 'Anonymous',
            rating: review.starRating === 'FIVE' ? 5 :
                    review.starRating === 'FOUR' ? 4 :
                    review.starRating === 'THREE' ? 3 :
                    review.starRating === 'TWO' ? 2 : 1,
            comment: review.comment || null,
            review_time: review.createTime,
            response_text: review.reviewReply?.comment || null,
            response_time: review.reviewReply?.updateTime || null,
          }, {
            onConflict: 'review_id_google'
          });

        if (insertError) {
          console.error('Error saving review:', insertError);
        } else {
          totalReviewsSynced++;
        }
      }
    }

    console.log(`Successfully synced ${totalReviewsSynced} reviews`);

    return new Response(JSON.stringify({
      success: true,
      reviewsCount: totalReviewsSynced,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in sync-reviews:', error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
