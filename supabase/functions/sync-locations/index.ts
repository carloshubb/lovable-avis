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

    console.log('Syncing locations for user:', user.id);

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
      
      // Update token in database
      await supabase
        .from('google_accounts')
        .update({
          access_token: accessToken,
          expires_at: new Date(Date.now() + 3600 * 1000).toISOString(),
        })
        .eq('user_id', user.id);
    }

    // Get accounts
    console.log('Fetching Google Business accounts...');
    const accountsResponse = await fetch(
      'https://mybusinessaccountmanagement.googleapis.com/v1/accounts',
      {
        headers: { 'Authorization': `Bearer ${accessToken}` },
      }
    );

    if (!accountsResponse.ok) {
      const error = await accountsResponse.text();
      console.error('Accounts API error:', error);
      throw new Error('Failed to fetch Google Business accounts');
    }

    const accountsData = await accountsResponse.json();
    const accounts = accountsData.accounts || [];
    console.log(`Found ${accounts.length} accounts`);

    const locationsSaved: any[] = [];

    // For each account, get locations
    for (const account of accounts) {
      console.log('Fetching locations for account:', account.name);
      
      const locationsResponse = await fetch(
        `https://mybusinessbusinessinformation.googleapis.com/v1/${account.name}/locations?readMask=name,title`,
        {
          headers: { 'Authorization': `Bearer ${accessToken}` },
        }
      );

      if (!locationsResponse.ok) {
        console.error('Locations API error for account:', account.name);
        continue;
      }

      const locationsData = await locationsResponse.json();
      const locations = locationsData.locations || [];
      console.log(`Found ${locations.length} locations for account ${account.name}`);

      // Save each location
      for (const location of locations) {
        const { error: insertError } = await supabase
          .from('business_locations')
          .upsert({
            user_id: user.id,
            google_account_id: googleAccount.id,
            location_id: location.name,
            location_name: location.title || location.name,
            metadata: location,
          }, {
            onConflict: 'user_id,location_id'
          });

        if (insertError) {
          console.error('Error saving location:', insertError);
        } else {
          locationsSaved.push(location);
        }
      }
    }

    console.log(`Successfully synced ${locationsSaved.length} locations`);

    return new Response(JSON.stringify({
      success: true,
      locationsCount: locationsSaved.length,
      locations: locationsSaved,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in sync-locations:', error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
