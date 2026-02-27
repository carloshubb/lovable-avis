import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";

interface ThankYouPreviewProps {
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
  publicBackgroundColor: string;
  publicTextColor: string;
  publicFontFamily: string;
}

const ThankYouPreview = ({
  mode,
  backgroundColor,
  textColor,
  fontFamily,
  heading,
  message,
  additionalText,
  iconColor,
  headingColor,
  messageColor,
  cardBackground,
  borderColor,
  publicBackgroundColor,
  publicTextColor,
  publicFontFamily,
}: ThankYouPreviewProps) => {
  const isDefaultStyle = mode === "default";
  const isMatchPublic = mode === "match_public";

  const finalBgColor = isMatchPublic ? publicBackgroundColor : backgroundColor;
  const finalTextColor = isMatchPublic ? publicTextColor : textColor;
  const finalFontFamily = isMatchPublic ? publicFontFamily : fontFamily;
  const finalIconColor = iconColor || "#10b981";
  const finalHeadingColor = headingColor || finalTextColor;
  const finalMessageColor = messageColor || finalTextColor;
  const finalCardBg = cardBackground || (finalIconColor + "10");
  const finalBorderColor = borderColor || (finalTextColor + "20");

  return (
    <div 
      className="w-full h-full min-h-[500px] flex items-center justify-center p-4 rounded-lg border-2 border-dashed border-muted-foreground/20"
      style={!isDefaultStyle ? {
        backgroundColor: finalBgColor,
        fontFamily: finalFontFamily
      } : undefined}
    >
      {isDefaultStyle ? (
        <div className="w-full h-full bg-gradient-to-br from-primary/10 via-background to-accent/10 flex items-center justify-center rounded-lg">
          <Card className="w-full max-w-sm backdrop-blur-sm bg-card/95 shadow-xl">
            <CardHeader className="text-center space-y-3">
              <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10 text-primary" />
              </div>
              <CardTitle className="text-xl">{heading}</CardTitle>
              <CardDescription className="text-sm">
                {message}
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-3">
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="text-base font-semibold mb-1">You're all set! 🎉</p>
                <p className="text-xs text-muted-foreground">
                  {additionalText}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card 
          className="w-full max-w-sm shadow-xl"
          style={{
            backgroundColor: finalBgColor,
            color: finalTextColor,
            borderColor: finalBorderColor
          }}
        >
          <CardHeader className="text-center space-y-3">
            <div 
              className="mx-auto w-16 h-16 rounded-full flex items-center justify-center"
              style={{
                backgroundColor: finalIconColor + "20"
              }}
            >
              <CheckCircle2 
                className="w-10 h-10"
                style={{ color: finalIconColor }}
              />
            </div>
            <CardTitle 
              className="text-xl"
              style={{ color: finalHeadingColor }}
            >
              {heading}
            </CardTitle>
            <CardDescription 
              className="text-sm"
              style={{ 
                color: finalMessageColor,
                opacity: 0.9
              }}
            >
              {message}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-3">
            <div 
              className="p-4 rounded-lg"
              style={{
                backgroundColor: finalCardBg
              }}
            >
              <p 
                className="text-base font-semibold mb-1"
                style={{ color: finalHeadingColor }}
              >
                You're all set! 🎉
              </p>
              <p 
                className="text-xs"
                style={{ 
                  color: finalTextColor,
                  opacity: 0.7
                }}
              >
                {additionalText}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ThankYouPreview;
