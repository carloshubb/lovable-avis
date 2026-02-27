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
    const { reviewsData, period } = await req.json();

    if (!reviewsData) {
      throw new Error('Reviews data is required');
    }

    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
    if (!OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY not configured');
    }

    // Prepare data summary for the AI
    const dataSummary = {
      totalReviews: reviewsData.stats?.totalReviews || 0,
      averageRating: reviewsData.stats?.averageRating || 0,
      uniqueVisitors: reviewsData.stats?.uniqueVisitors || 0,
      ratingDistribution: reviewsData.ratingDistribution || [],
      reviewTrend: reviewsData.reviewTrend || [],
      period: period || 'last month'
    };

    const systemPrompt = `You are an expert data analyst specializing in customer feedback and review analytics. 
Generate a comprehensive monthly report based on the provided review data. 
Your report should include:
1. Executive Summary - Key highlights and overall performance
2. Rating Analysis - Breakdown of ratings and what they indicate
3. Trends - Notable patterns in review submissions over time
4. Insights - Actionable insights and recommendations
5. Customer Sentiment - Overall customer satisfaction analysis

Keep the report professional, data-driven, and actionable. Use clear headings and bullet points.
Format the report in markdown for easy reading.`;

    const userPrompt = `Please analyze the following review data for ${dataSummary.period} and generate a comprehensive monthly report:

Total Reviews: ${dataSummary.totalReviews}
Average Rating: ${dataSummary.averageRating.toFixed(2)}/5
Unique Visitors: ${dataSummary.uniqueVisitors}

Rating Distribution:
${dataSummary.ratingDistribution.map((r: any) => `${r.name}: ${r.value} reviews`).join('\n')}

Review Trend (last 7 days):
${dataSummary.reviewTrend.map((r: any) => `${r.name}: ${r.value} reviews`).join('\n')}

Generate a detailed monthly report with insights and recommendations.`;

    console.log('Calling OpenAI API for monthly report generation...');

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-5-2025-08-07',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_completion_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API error:', response.status, errorText);
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    console.log('OpenAI response received');
    
    const generatedReport = data.choices?.[0]?.message?.content || '';

    if (!generatedReport) {
      console.error('No report generated from OpenAI');
      throw new Error('Failed to generate report');
    }

    return new Response(JSON.stringify({
      success: true,
      report: generatedReport,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in generate-monthly-report:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
