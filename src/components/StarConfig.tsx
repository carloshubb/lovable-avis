import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Star } from "lucide-react";

interface StarConfig {
  id: string;
  user_id: string;
  star_number: number;
  action: string;
  message?: string;
  button_text?: string;
  redirect_link?: string;
  form_fields?: string[];
}

const StarConfigComponent = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [stars, setStars] = useState<StarConfig[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchStarConfigs();
    }
  }, [user]);

  const fetchStarConfigs = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("star_configs")
      .select("*")
      .eq("user_id", user.id)
      .order("star_number");

    if (error) {
      console.error("Error fetching star configs:", error);
      toast({
        title: "Error",
        description: "Failed to load star configurations",
        variant: "destructive",
      });
    } else {
      // Cast form_fields from Json to string[]
      const typedData = (data || []).map((star) => ({
        ...star,
        form_fields: (star.form_fields as unknown as string[]) || [],
      }));
      setStars(typedData);
    }
    setLoading(false);
  };

  const updateStar = async (starNumber: number, updates: Partial<StarConfig>) => {
    if (!user) return;

    const { error } = await supabase
      .from("star_configs")
      .update(updates)
      .eq("user_id", user.id)
      .eq("star_number", starNumber);

    if (error) {
      console.error("Error updating star config:", error);
      toast({
        title: "Error",
        description: "Failed to update configuration",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Saved",
        description: `Star ${starNumber} configuration updated`,
      });
      fetchStarConfigs();
    }
  };

  if (!user || loading) return null;

  return (
    <div className="space-y-4">
      {stars.map((star) => (
        <Card key={star.star_number}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 fill-primary text-primary" />
              Star {star.star_number}
            </CardTitle>
            <CardDescription>Configure what happens when visitors click this star</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Action Type</Label>
              <Select
                value={star.action}
                onValueChange={(value) => updateStar(star.star_number, { action: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="message">Show Message</SelectItem>
                  <SelectItem value="form">Show Form</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {star.action === "message" && (
              <>
                <div className="space-y-2">
                  <Label>Message</Label>
                  <Textarea
                    value={star.message || ""}
                    onChange={(e) =>
                      setStars(
                        stars.map((s) =>
                          s.star_number === star.star_number ? { ...s, message: e.target.value } : s
                        )
                      )
                    }
                    onBlur={() => updateStar(star.star_number, { message: star.message })}
                    placeholder="Enter message to display..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>Button Text</Label>
                  <Input
                    value={star.button_text || "Continue"}
                    onChange={(e) =>
                      setStars(
                        stars.map((s) =>
                          s.star_number === star.star_number ? { ...s, button_text: e.target.value } : s
                        )
                      )
                    }
                    onBlur={() => updateStar(star.star_number, { button_text: star.button_text })}
                    placeholder="e.g., Continue, Learn More"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Redirect Link (optional)</Label>
                  <Input
                    value={star.redirect_link || ""}
                    onChange={(e) =>
                      setStars(
                        stars.map((s) =>
                          s.star_number === star.star_number ? { ...s, redirect_link: e.target.value } : s
                        )
                      )
                    }
                    onBlur={() => updateStar(star.star_number, { redirect_link: star.redirect_link })}
                    placeholder="https://..."
                  />
                </div>
              </>
            )}

            {star.action === "form" && (
              <div className="space-y-2">
                <Label>Form Fields (comma-separated)</Label>
                <Input
                  value={star.form_fields?.join(", ") || ""}
                  onChange={(e) => {
                    const fields = e.target.value.split(",").map((f) => f.trim());
                    setStars(
                      stars.map((s) =>
                        s.star_number === star.star_number ? { ...s, form_fields: fields } : s
                      )
                    );
                  }}
                  onBlur={() => updateStar(star.star_number, { form_fields: star.form_fields })}
                  placeholder="name, email, phone"
                />
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default StarConfigComponent;
