import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

const SubscriptionManager = () => {
  const { subscription, session, checkSubscription } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleManageSubscription = async () => {
    if (!session) return;

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('customer-portal', {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (error) {
        console.error('Supabase function error:', error);
        throw error;
      }

      if (data?.url) {
        window.open(data.url, '_blank');
        toast({
          title: "Success",
          description: "Opening subscription management portal...",
        });
      } else if (data?.error) {
        console.error('Portal error:', data.error);
        toast({
          title: "Unable to Open Portal",
          description: data.error.includes('configuration') 
            ? "Please contact support to activate the customer portal."
            : data.error,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error opening customer portal:', error);
      toast({
        title: "Error",
        description: "Unable to open subscription management. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getStatusBadge = () => {
    if (subscription.inTrial) {
      return <Badge variant="secondary">Free Trial</Badge>;
    }
    if (subscription.subscribed) {
      return <Badge className="bg-green-500">Active</Badge>;
    }
    return <Badge variant="destructive">Inactive</Badge>;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Subscription Status</CardTitle>
          <CardDescription>Manage your subscription and billing</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Status:</span>
            {getStatusBadge()}
          </div>

          {subscription.inTrial && (
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Trial Ends:</span>
              <span className="text-sm">{formatDate(subscription.trialEnd)}</span>
            </div>
          )}

          {subscription.subscribed && subscription.subscriptionEnd && (
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Next Billing Date:</span>
              <span className="text-sm">{formatDate(subscription.subscriptionEnd)}</span>
            </div>
          )}

          {!subscription.subscribed && !subscription.inTrial && (
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">
                You don't have an active subscription. Subscribe now to access all features.
              </p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-4">
            {(subscription.subscribed || subscription.inTrial) && (
              <Button
                onClick={handleManageSubscription}
                disabled={loading}
                variant="outline"
                className="w-full sm:w-auto"
              >
                {loading ? "Loading..." : "Manage Subscription"}
              </Button>
            )}
            <Button
              onClick={() => navigate("/pricing")}
              className="w-full sm:w-auto"
            >
              {subscription.subscribed ? "Upgrade Plan" : "View Plans"}
            </Button>
            <Button
              onClick={checkSubscription}
              variant="ghost"
              className="w-full sm:w-auto"
            >
              Refresh Status
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Features</CardTitle>
          <CardDescription>
            {subscription.subscribed || subscription.inTrial
              ? "You have access to all premium features"
              : "Subscribe to unlock these features"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            <li className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              <span className="text-sm">Public review page</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              <span className="text-sm">Unlimited reviews</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              <span className="text-sm">Custom branding</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              <span className="text-sm">Reward system</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              <span className="text-sm">Advanced analytics</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default SubscriptionManager;
