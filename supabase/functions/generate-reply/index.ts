import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      throw new Error('Missing authorization header');
    }

    const { reviewId, reviewText, rating } = await req.json();

    if (!reviewId) {
      throw new Error('Missing reviewId');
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

    console.log('Generating reply for review:', reviewId);

    // Get auto-reply settings
    const { data: settings, error: settingsError } = await supabase
      .from('auto_reply_settings')
      .select('*')
      .eq('user_id', user.id)
      .single();

    const tone = settings?.reply_tone || 'professional';
    const isPositive = rating >= 4;

    // Generate AI reply using Lovable AI
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    const systemPrompt = `You are a helpful assistant that generates professional responses to customer reviews. 
Generate a ${tone} reply to the review. Keep it concise (2-3 sentences), genuine, and appropriate for the rating.
${isPositive ? 'Thank them for their positive feedback.' : 'Acknowledge their concerns and show willingness to improve.'}`;

    const userPrompt = `Review rating: ${rating}/5\nReview text: ${reviewText || 'No comment provided'}`;

    console.log('Calling Lovable AI...');

    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error('Lovable AI error:', errorText);
      throw new Error('Failed to generate AI reply');
    }

    const aiData = await aiResponse.json();
    const generatedReply = aiData.choices[0].message.content;

    console.log('AI reply generated successfully');

    return new Response(JSON.stringify({
      success: true,
      reply: generatedReply,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in generate-reply:', error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
