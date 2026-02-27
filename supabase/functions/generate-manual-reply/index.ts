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
    const { reviewText, tone, responseLength } = await req.json();

    if (!reviewText) {
      throw new Error('Review text is required');
    }

    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
    if (!OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY not configured');
    }

    // Define tone prompts
    const tonePrompts: Record<string, string> = {
      professional: 'Respond in a professional, courteous manner. Be respectful and business-like.',
      friendly: 'Respond in a warm, friendly, and approachable manner. Be personable and kind.',
      empathetic: 'Respond with empathy and understanding. Show genuine care for their experience.',
      grateful: 'Respond with gratitude and appreciation. Express sincere thanks for their feedback.',
    };

    const toneInstruction = tonePrompts[tone] || tonePrompts.professional;

    const lengthInstructions: Record<string, string> = {
      short: 'Keep your response very brief (1-2 sentences).',
      medium: 'Keep your response concise (2-4 sentences).',
      long: 'Provide a more detailed response (4-6 sentences).',
    };

    const lengthInstruction = lengthInstructions[responseLength] || lengthInstructions.medium;

    const systemPrompt = `You are a helpful assistant that generates professional responses to customer reviews. 
${toneInstruction}
${lengthInstruction}
Be genuine and appropriate for the review content.
Be human-friendly and natural. Do not use overly formal language unless the tone is professional.`;

    console.log('Calling OpenAI GPT-5 nano...');

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-5-nano-2025-08-07',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Generate a response to this review:\n\n${reviewText}` }
        ],
        max_completion_tokens: 1000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API error:', response.status, errorText);
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    console.log('OpenAI response:', JSON.stringify(data, null, 2));
    
    const generatedReply = data.choices?.[0]?.message?.content || '';

    if (!generatedReply) {
      console.error('No reply generated from OpenAI');
      throw new Error('Failed to generate reply');
    }

    console.log('Reply generated successfully:', generatedReply);

    return new Response(JSON.stringify({
      success: true,
      reply: generatedReply,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in generate-manual-reply:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
