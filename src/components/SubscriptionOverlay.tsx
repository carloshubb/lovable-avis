import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { useNavigate } from "react-router-dom";

const SubscriptionOverlay = () => {
  const { subscription } = useAuth();
  const [dismissed, setDismissed] = useState(false);
  const navigate = useNavigate();

  // Reset dismissed state when subscription changes
  useEffect(() => {
    setDismissed(false);
  }, [subscription.subscribed, subscription.inTrial]);

  // Only show for non-subscribed users
  if (!subscription.subscribed && !subscription.inTrial && !dismissed) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm animate-in fade-in">
        <Card className="bg-destructive/10 border-destructive max-w-md w-full mx-4">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
            <div>
              <CardTitle className="text-lg">Subscription Required</CardTitle>
              <CardDescription className="text-destructive-foreground/80">
                Your public review link is disabled
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => setDismissed(true)}
            >
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">
              Subscribe to activate your public review page and access all features.
            </p>
            <Button 
              onClick={() => navigate("/pricing")}
              variant="destructive"
              className="w-full"
              size="sm"
            >
              Subscribe Now
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
};

export default SubscriptionOverlay;
