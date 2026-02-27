import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

interface ThankYouStyle {
  mode: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
  heading: string;
  message: string;
  additionalText: string;
  iconColor: string;
  headingColor: string;
  messageColor: string;
  cardBackground: string;
  borderColor: string;
}

const ThankYou = () => {
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [style, setStyle] = useState<ThankYouStyle>({
    mode: "default",
    backgroundColor: "#ffffff",
    textColor: "#000000",
    fontFamily: "Inter",
    heading: "Thank You!",
    message: "Your review has been submitted successfully",
    additionalText: "We appreciate your feedback and will use it to improve our services",
    iconColor: "#10b981",
    headingColor: "",
    messageColor: "",
    cardBackground: "",
    borderColor: "",
  });
  
  // Extract userId from location state if available
  const userId = location.state?.userId;

  useEffect(() => {
    const fetchStyle = async () => {
      if (!userId) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("thankyou_style_mode, thankyou_background_color, thankyou_text_color, thankyou_font_family, thankyou_heading, thankyou_message, thankyou_additional_text, thankyou_icon_color, thankyou_heading_color, thankyou_message_color, thankyou_card_background, thankyou_border_color, background_color, text_color, font_family")
        .eq("id", userId)
        .single();

      if (error) {
        console.error("Error fetching thank you style:", error);
        setLoading(false);
        return;
      }

      if (data) {
        const mode = data.thankyou_style_mode || "default";
        
        if (mode === "match_public") {
          setStyle({
            mode,
            backgroundColor: data.background_color || "#ffffff",
            textColor: data.text_color || "#000000",
            fontFamily: data.font_family || "Inter",
            heading: data.thankyou_heading || "Thank You!",
            message: data.thankyou_message || "Your review has been submitted successfully",
            additionalText: data.thankyou_additional_text || "We appreciate your feedback and will use it to improve our services",
            iconColor: data.thankyou_icon_color || "#10b981",
            headingColor: data.thankyou_heading_color || "",
            messageColor: data.thankyou_message_color || "",
            cardBackground: data.thankyou_card_background || "",
            borderColor: data.thankyou_border_color || "",
          });
        } else if (mode === "custom") {
          setStyle({
            mode,
            backgroundColor: data.thankyou_background_color || "#ffffff",
            textColor: data.thankyou_text_color || "#000000",
            fontFamily: data.thankyou_font_family || "Inter",
            heading: data.thankyou_heading || "Thank You!",
            message: data.thankyou_message || "Your review has been submitted successfully",
            additionalText: data.thankyou_additional_text || "We appreciate your feedback and will use it to improve our services",
            iconColor: data.thankyou_icon_color || "#10b981",
            headingColor: data.thankyou_heading_color || "",
            messageColor: data.thankyou_message_color || "",
            cardBackground: data.thankyou_card_background || "",
            borderColor: data.thankyou_border_color || "",
          });
        }
      }
      setLoading(false);
    };

    fetchStyle();
  }, [userId]);

  const isDefaultStyle = style.mode === "default";

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4"
      style={!isDefaultStyle ? {
        backgroundColor: style.backgroundColor,
        fontFamily: style.fontFamily
      } : undefined}
    >
      {isDefaultStyle ? (
        <div className="w-full min-h-screen bg-gradient-to-br from-primary/10 via-background to-accent/10 flex items-center justify-center p-4">
          <Card className="w-full max-w-md backdrop-blur-sm bg-card/95 shadow-xl">
            <CardHeader className="text-center space-y-4">
              <div className="mx-auto w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center animate-scale-in">
                <CheckCircle2 className="w-12 h-12 text-primary" />
              </div>
              <CardTitle className="text-2xl sm:text-3xl">{style.heading}</CardTitle>
              <CardDescription className="text-base">
                {style.message}
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <div className="p-6 bg-muted/50 rounded-lg">
                <p className="text-lg font-semibold mb-2">You're all set! 🎉</p>
                <p className="text-sm text-muted-foreground">
                  You can now close this page or tab.
                </p>
              </div>
              <p className="text-xs text-muted-foreground">
                {style.additionalText}
              </p>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card 
          className="w-full max-w-md shadow-xl"
          style={{
            backgroundColor: style.backgroundColor,
            color: style.textColor,
            borderColor: style.borderColor || (style.textColor + "20")
          }}
        >
          <CardHeader className="text-center space-y-4">
            <div 
              className="mx-auto w-20 h-20 rounded-full flex items-center justify-center animate-scale-in"
              style={{ backgroundColor: style.iconColor + "20" }}
            >
              <CheckCircle2 
                className="w-12 h-12" 
                style={{ color: style.iconColor }}
              />
            </div>
            <CardTitle 
              className="text-2xl sm:text-3xl"
              style={{ color: style.headingColor || style.textColor }}
            >
              {style.heading}
            </CardTitle>
            <CardDescription 
              className="text-base"
              style={{ color: style.messageColor || (style.textColor + "CC") }}
            >
              {style.message}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <div 
              className="p-6 rounded-lg"
              style={{ backgroundColor: style.cardBackground || (style.iconColor + "10") }}
            >
              <p 
                className="text-lg font-semibold mb-2"
                style={{ color: style.headingColor || style.textColor }}
              >
                You're all set! 🎉
              </p>
              <p 
                className="text-sm"
                style={{ color: style.textColor + "99" }}
              >
                You can now close this page or tab.
              </p>
            </div>
            <p 
              className="text-xs"
              style={{ color: style.textColor + "80" }}
            >
              {style.additionalText}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ThankYou;
