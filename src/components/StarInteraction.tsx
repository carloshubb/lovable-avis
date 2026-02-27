import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import GameOverlay from "./GameOverlay";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { GameReward } from "@/types";
import { useNavigate } from "react-router-dom";

interface StarConfig {
  id: string;
  star_number: number;
  action: string;
  message?: string;
  button_text?: string;
  redirect_link?: string;
  form_fields?: string[];
}

interface StarInteractionProps {
  starNumber: number;
  starConfig?: StarConfig;
  gameRewards: GameReward[];
  gameType: string;
  userId: string;
  gameEnabled: boolean;
  profile: {
    star_color?: string;
    button_color?: string;
    button_text_color?: string;
    input_border_color?: string;
    input_background_color?: string;
  };
  wheelButtonColor?: string;
  wheelTextOrientation?: string;
  onClose: () => void;
}

// Validation schemas
const nameSchema = z.string().trim().min(1, "Name is required").max(100, "Name must be less than 100 characters");
const messageSchema = z.string().max(1000, "Message must be less than 1000 characters").optional();
const formFieldSchema = z.string().trim().min(1, "This field is required").max(200, "Input must be less than 200 characters");

const StarInteraction = ({ starNumber, starConfig, gameRewards, gameType, userId, gameEnabled, profile, wheelButtonColor, wheelTextOrientation, onClose }: StarInteractionProps) => {
  const [showGame, setShowGame] = useState(false);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [wonReward, setWonReward] = useState<GameReward | null>(null);
  const [pendingReviewData, setPendingReviewData] = useState<{name: string, formData?: Record<string, string>} | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [reviewSaved, setReviewSaved] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  if (!starConfig) return null;

  const saveReview = async (visitorName: string, rewardTitle: string | null, additionalFormData?: Record<string, string>) => {
    // Prevent duplicate saves
    if (reviewSaved) {
      return;
    }
    
    setReviewSaved(true);
    
    try {
      const { error } = await supabase
        .from("reviews")
        .insert({
          user_id: userId,
          visitor_name: visitorName,
          rating: starNumber,
          message: message || null,
          form_data: additionalFormData || null,
          reward_won: rewardTitle,
        });

      if (error) throw error;
      
      toast({
        title: "Thank you!",
        description: "Your review has been submitted successfully.",
      });
    } catch (error) {
      console.error("Error saving review:", error);
      setReviewSaved(false); // Reset on error so user can retry
      toast({
        title: "Error",
        description: "Failed to submit review. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleAction = async () => {
    // Prevent multiple submissions
    if (submitting) return;
    
    setSubmitting(true);
    
    // Validate name
    const nameResult = nameSchema.safeParse(formData.name);
    if (!nameResult.success) {
      toast({
        title: "Validation Error",
        description: nameResult.error.errors[0].message,
        variant: "destructive",
      });
      setSubmitting(false);
      return;
    }

    // Validate message
    const messageResult = messageSchema.safeParse(message);
    if (!messageResult.success) {
      toast({
        title: "Validation Error",
        description: messageResult.error.errors[0].message,
        variant: "destructive",
      });
      setSubmitting(false);
      return;
    }

    // If game is disabled, save review and go to thank you page directly
    if (!gameEnabled) {
      await saveReview(nameResult.data, null);
      navigate("/thank-you", { state: { userId } });
      return;
    }

    // Store review data to save after game
    setPendingReviewData({ name: nameResult.data });
    
    if (starConfig.action === "message" && starConfig.redirect_link) {
      window.open(starConfig.redirect_link, "_blank");
    }
    setShowGame(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Prevent multiple submissions
    if (submitting) return;
    
    setSubmitting(true);
    
    // Validate all form fields
    const validatedData: Record<string, string> = {};
    
    for (const [key, value] of Object.entries(formData)) {
      const result = formFieldSchema.safeParse(value);
      if (!result.success) {
        toast({
          title: "Validation Error",
          description: `${key}: ${result.error.errors[0].message}`,
          variant: "destructive",
        });
        setSubmitting(false);
        return;
      }
      validatedData[key] = result.data;
    }
    
    const visitorName = validatedData.name || "Anonymous";
    
    // If game is disabled, save review and go to thank you page directly
    if (!gameEnabled) {
      await saveReview(visitorName, null, validatedData);
      navigate("/thank-you", { state: { userId } });
      return;
    }
    
    // Store review data to save after game
    setPendingReviewData({ name: visitorName, formData: validatedData });
    setShowGame(true);
  };

  const handleGameComplete = async (reward: GameReward | null) => {
    // Save review with the won reward after game is complete
    if (pendingReviewData) {
      await saveReview(pendingReviewData.name, reward?.title || null, pendingReviewData.formData);
    }
    navigate("/thank-you", { state: { userId } });
  };

  const handleRewardSelected = async (reward: GameReward) => {
    setWonReward(reward);
    // Save review immediately when reward is revealed
    if (pendingReviewData) {
      await saveReview(pendingReviewData.name, reward.title, pendingReviewData.formData);
    }
  };

  const handleGameClose = () => {
    // Just navigate to thank you page since review is already saved
    navigate("/thank-you", { state: { userId } });
  };

  if (showGame) {
    return <GameOverlay rewards={gameRewards} gameType={gameType} onRewardSelected={handleRewardSelected} onClose={handleGameClose} wheelButtonColor={wheelButtonColor} wheelTextOrientation={(wheelTextOrientation as "horizontal" | "vertical") || "horizontal"} />;
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md max-w-[95vw] max-h-[90vh] overflow-y-auto">
        <DialogHeader className="space-y-2">
          <DialogTitle className="text-base sm:text-lg">Star {starNumber}</DialogTitle>
          <DialogDescription className="text-sm">
            {starConfig.action === "message" ? "Thank you for your rating!" : "Please fill out the form"}
          </DialogDescription>
        </DialogHeader>

        {starConfig.action === "message" ? (
          <div className="space-y-3 sm:space-y-4">
            {starConfig.message && <p className="text-sm sm:text-base text-foreground">{starConfig.message}</p>}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm">Your Name</Label>
              <Input
                id="name"
                value={formData.name || ""}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter your name"
                maxLength={100}
                required
                className="text-sm sm:text-base"
                style={{
                  borderColor: profile.input_border_color || '#E5E7EB',
                  backgroundColor: profile.input_background_color || '#FFFFFF'
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="message" className="text-sm">Message (Optional)</Label>
              <Textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your thoughts..."
                maxLength={1000}
                rows={3}
                className="text-sm sm:text-base"
                style={{
                  borderColor: profile.input_border_color || '#E5E7EB',
                  backgroundColor: profile.input_background_color || '#FFFFFF'
                }}
              />
            </div>
            <Button 
              onClick={handleAction} 
              disabled={submitting} 
              className="w-full text-sm sm:text-base"
              style={{
                backgroundColor: profile.button_color || '#FF6B35',
                color: profile.button_text_color || '#FFFFFF'
              }}
            >
              {submitting ? "Submitting..." : (starConfig.button_text || "Continue")}
            </Button>
          </div>
        ) : (
          <form onSubmit={handleFormSubmit} className="space-y-3 sm:space-y-4">
            {starConfig.form_fields?.map((field) => (
              <div key={field} className="space-y-2">
                <Label htmlFor={field} className="capitalize text-sm">
                  {field}
                </Label>
                <Input
                  id={field}
                  value={formData[field] || ""}
                  onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                  maxLength={200}
                  required
                  className="text-sm sm:text-base"
                  style={{
                    borderColor: profile.input_border_color || '#E5E7EB',
                    backgroundColor: profile.input_background_color || '#FFFFFF'
                  }}
                />
              </div>
            ))}
            <Button 
              type="submit" 
              disabled={submitting} 
              className="w-full text-sm sm:text-base"
              style={{
                backgroundColor: profile.button_color || '#FF6B35',
                color: profile.button_text_color || '#FFFFFF'
              }}
            >
              {submitting ? "Submitting..." : "Submit"}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default StarInteraction;
