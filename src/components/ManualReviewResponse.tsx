import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, Copy, RefreshCw, Sparkles } from "lucide-react";

const ManualReviewResponse = () => {
  const [reviewText, setReviewText] = useState("");
  const [tone, setTone] = useState("professional");
  const [responseLength, setResponseLength] = useState("medium");
  const [generatedResponse, setGeneratedResponse] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async () => {
    if (!reviewText.trim()) {
      toast.error("Please enter a review text");
      return;
    }

    setIsLoading(true);
    setGeneratedResponse(""); // Clear previous response
    try {
      const { data, error } = await supabase.functions.invoke('generate-manual-reply', {
        body: { reviewText, tone, responseLength }
      });

      if (error) throw error;

      if (data.success) {
        setGeneratedResponse(data.reply);
        toast.success("Response generated successfully!");
      } else {
        throw new Error(data.error || "Failed to generate response");
      }
    } catch (error) {
      console.error('Error generating response:', error);
      toast.error("Failed to generate response. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedResponse);
    toast.success("Response copied to clipboard!");
  };

  const handleRegenerate = () => {
    handleGenerate();
  };

  return (
    <Card className="border-primary/20 shadow-lg">
      <CardHeader className="space-y-1">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <CardTitle className="text-xl">AI Review Response Generator</CardTitle>
        </div>
        <CardDescription>
          Paste a Google Maps review to generate a professional response
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="review">Review Text</Label>
          <Textarea
            id="review"
            placeholder="Paste the review text here..."
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            className="min-h-[120px] resize-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="tone">Response Tone</Label>
            <Select value={tone} onValueChange={setTone}>
              <SelectTrigger id="tone">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="professional">Professional</SelectItem>
                <SelectItem value="friendly">Friendly</SelectItem>
                <SelectItem value="empathetic">Empathetic</SelectItem>
                <SelectItem value="grateful">Grateful</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="length">Response Length</Label>
            <Select value={responseLength} onValueChange={setResponseLength}>
              <SelectTrigger id="length">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="short">Short (1-2 sentences)</SelectItem>
                <SelectItem value="medium">Medium (2-4 sentences)</SelectItem>
                <SelectItem value="long">Long (4-6 sentences)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button 
          onClick={handleGenerate} 
          disabled={isLoading || !reviewText.trim()}
          className="w-full"
          size="lg"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating Response...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-4 w-4" />
              Generate Response
            </>
          )}
        </Button>

        {generatedResponse && (
          <div className="space-y-3 animate-in fade-in-50 duration-300">
            <Label>Generated Response</Label>
            <div className="relative">
              <Textarea
                value={generatedResponse}
                readOnly
                className="min-h-[120px] pr-24 bg-muted/50"
              />
              <div className="absolute top-2 right-2 flex gap-2">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={handleRegenerate}
                  disabled={isLoading}
                  title="Regenerate"
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={handleCopy}
                  title="Copy to clipboard"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ManualReviewResponse;
