import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { message, conversationHistory } = await req.json();

    if (!message) {
      throw new Error('Message is required');
    }

    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
    if (!OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY not configured');
    }

const systemPrompt = `You are QuickAvis assistant. Answer ONLY QuickAvis questions concisely (1-3 sentences).

ABOUT QUICKAVIS:
QuickAvis is a customer review platform that helps businesses collect authentic reviews with interactive star ratings and gamified rewards. Compatible with TripAdvisor, Google Reviews, and Trustpilot.

KEY FEATURES:
- Interactive star rating system for easy feedback collection
- Gamified rewards (spin wheel, scratch cards) to boost engagement
- Google Reviews management with AI-powered responses
- QR codes for instant review collection
- Real-time analytics and insights dashboard
- Custom branding and public review pages
- Email notifications and export functionality

HOW IT WORKS:
1. Create your personalized review page
2. Share via QR code or link to collect reviews
3. Manage and respond to reviews from your dashboard

PRICING PLANS:
• Basic Plan: €7/month (yearly) or €9/month
  - Up to 200 reviews/month
  - Reward system, email notifications
  - Public review page, basic analytics
  - Custom branding, export reviews

• Premium Plan: €9/month (yearly) or €12/month (MOST POPULAR)
  - Everything in Basic
  - UNLIMITED reviews
  - Advanced analytics, priority support
  - AI monthly reports
  - Personalized AI Google review responses

• Enterprise: Custom pricing
  - Everything in Premium
  - Dedicated account manager
  - Custom integrations, SLA guarantees
  - On-premise deployment, advanced security

Free tier available to start. For non-QuickAvis questions or technical issues, direct to contact@quickavis.fr.`;

    const messages = [
      { role: 'system', content: systemPrompt },
      ...(conversationHistory || []).map((msg: { role: string; content: string }) => ({
        role: msg.role,
        content: msg.content
      })),
      { role: 'user', content: message }
    ];

    console.log('Calling OpenAI API with GPT-4o-mini...');

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: messages,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        console.error('Rate limit exceeded');
        return new Response(
          JSON.stringify({ 
            success: false,
            error: 'Too many requests. Please try again in a moment.' 
          }), 
          {
            status: 429,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          }
        );
      }
      
      if (response.status === 402) {
        console.error('Payment required');
        return new Response(
          JSON.stringify({ 
            success: false,
            error: 'Service temporarily unavailable. Please try again later.' 
          }), 
          {
            status: 402,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          }
        );
      }

      const errorText = await response.text();
      console.error('OpenAI API error:', response.status, errorText);
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    console.log('OpenAI response received');
    
    const generatedReply = data.choices?.[0]?.message?.content || '';

    if (!generatedReply) {
      console.error('No reply generated from OpenAI');
      console.error('Response data:', JSON.stringify(data, null, 2));
      throw new Error('Failed to generate reply - empty response');
    }

    return new Response(JSON.stringify({
      success: true,
      reply: generatedReply,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in landing-chatbot:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error details:', errorMessage);
    return new Response(JSON.stringify({ 
      success: false,
      error: errorMessage
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
