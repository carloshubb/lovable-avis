import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface PublicPagePreviewProps {
  name: string;
  description: string;
  avatar?: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
  starColor: string;
  ratingStyle?: string;
  cardShadow?: string;
  cardBorderRadius?: string;
}

const PublicPagePreview = ({
  name,
  description,
  avatar,
  backgroundColor,
  textColor,
  fontFamily,
  starColor,
  ratingStyle = "stars",
  cardShadow = "0 4px 6px -1px rgb(0 0 0 / 0.1)",
  cardBorderRadius = "1rem",
}: PublicPagePreviewProps) => {
  const emojis = ["😡", "😟", "😐", "😊", "😍"];
  
  return (
    <div 
      className="w-full h-full min-h-[500px] flex items-center justify-center p-4 rounded-lg border-2 border-dashed border-muted-foreground/20"
      style={{ backgroundColor }}
    >
      <div 
        className="w-full max-w-md"
        style={{
          fontFamily,
        }}
      >
        <Card 
          className="backdrop-blur-sm bg-card/95"
          style={{
            boxShadow: cardShadow,
            borderRadius: cardBorderRadius,
          }}
        >
          <CardHeader className="text-center p-4">
            {avatar && (
              <div className="w-16 h-16 rounded-full mx-auto mb-3 overflow-hidden">
                <img src={avatar} alt={name} className="w-full h-full object-cover" />
              </div>
            )}
            <CardTitle 
              className="text-xl mb-2"
              style={{ color: textColor }}
            >
              {name || "Your Business Name"}
            </CardTitle>
            <CardDescription 
              className="text-sm"
              style={{ color: textColor, opacity: 0.8 }}
            >
              {description || "Your description here"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 p-4">
            <div className="text-center">
              <p className="text-xs text-muted-foreground mb-3">Rate your experience</p>
              {ratingStyle === "faces" ? (
                <div className="flex justify-center gap-2">
                  {emojis.map((emoji, index) => (
                    <button
                      key={index}
                      className="text-4xl transition-transform hover:scale-110 cursor-pointer"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex justify-center gap-1">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <svg
                      key={num}
                      className="h-8 w-8 cursor-pointer transition-transform hover:scale-110"
                      viewBox="0 0 24 24"
                      fill="transparent"
                      stroke={starColor}
                      strokeWidth="2"
                    >
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PublicPagePreview;
