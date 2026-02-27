import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Check, Shield, Ban, MessageCircle } from "lucide-react";
import { Switch } from "@/components/ui/switch";

const PRICE_IDS = {
  basic: {
    monthly: "price_1STIU87i8kc8PuwZLvCw6yB8",
    yearly: "price_1STkOs7i8kc8PuwZv3EItlER",
  },
  premium: {
    monthly: "price_1STIVa7i8kc8PuwZbTk5LxmU",
    yearly: "price_1STkPc7i8kc8PuwZPuhLPJ1U",
  },
  enterprise: {
    monthly: "price_1STIVa7i8kc8PuwZbTk5LxmV",
    yearly: "price_1STIWR7i8kc8PuwZouqTOBdb",
  },
};

const Onboard = () => {
  const { profile, updateProfile, session } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [isYearly, setIsYearly] = useState(true);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: profile?.name || "",
    description: profile?.description || "",
  });

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      ...formData,
    });
    setCurrentStep(2);
  };

  const handleCheckout = async (priceId: string) => {
    if (!session) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to subscribe.",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: { priceId, withTrial: true },
      });

      if (error) throw error;

      if (data?.url) {
        window.open(data.url, "_blank");
        toast({
          title: "Redirecting to checkout",
          description: "Complete your subscription to activate your account.",
        });
      } else {
        throw new Error("No checkout URL received");
      }
    } catch (error) {
      console.error("Error creating checkout:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to start checkout. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteOnboarding = async () => {
    setLoading(true);
    try {
      await updateProfile({ onboarding_complete: true });
      toast({
        title: "Welcome!",
        description: "Your account is ready. Let's get started!",
      });
      navigate("/dashboard", { replace: true });
    } catch (error) {
      console.error("Error completing onboarding:", error);
      toast({
        title: "Error",
        description: "Failed to complete onboarding. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { number: 1, label: "Register", completed: true },
    { number: 2, label: "Personalize", completed: currentStep > 1, active: currentStep === 1 },
    { number: 3, label: "Confirm", completed: currentStep > 2, active: currentStep === 2 },
    { number: 4, label: "Setup", completed: false, active: false },
  ];

  return (
    <div className="min-h-screen bg-muted/30 p-4 py-12">
      {/* Timeline Stepper */}
      <div className="max-w-4xl mx-auto mb-12">
        <div className="flex items-center justify-between relative">
          {steps.map((step, index) => (
            <div key={step.number} className="flex-1 flex flex-col items-center relative">
              {index < steps.length - 1 && (
                <div
                  className={`absolute top-5 left-1/2 w-full h-0.5 ${step.completed ? "bg-primary" : "bg-border"}`}
                  style={{ zIndex: 0 }}
                />
              )}
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center relative z-10 transition-all ${
                  step.completed
                    ? "bg-primary text-primary-foreground"
                    : step.active
                      ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                      : "bg-muted text-muted-foreground border-2 border-border"
                }`}
              >
                {step.completed ? <Check className="w-5 h-5" /> : step.number}
              </div>
              <span className={`mt-2 text-sm font-medium ${step.active ? "text-foreground" : "text-muted-foreground"}`}>
                {step.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Step Content */}
      {currentStep === 1 && (
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Complete Your Profile</CardTitle>
              <CardDescription>Tell us about yourself to get started</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleProfileSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">About You</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Tell visitors about yourself..."
                    rows={5}
                  />
                </div>
                <Button type="submit" className="w-full">
                  Continue to Pricing
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {currentStep === 2 && (
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-4">Choose Your Plan</h1>
            <p className="text-muted-foreground text-lg mb-6">Start your 14-day free trial.</p>

            {/* Billing Toggle */}
            <div className="flex items-center justify-center gap-3 mb-8">
              <span className={!isYearly ? "font-medium" : "text-muted-foreground"}>Monthly</span>
              <Switch checked={isYearly} onCheckedChange={setIsYearly} />
              <span className={isYearly ? "font-medium" : "text-muted-foreground"}>
                Annually <span className="text-primary">Save 21-25%</span>
              </span>
            </div>

            {/* Guarantees Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 max-w-4xl mx-auto">
              <div className="flex items-start gap-3 text-left">
                <Shield className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold mb-1">Money-back guarantee</h3>
                  <p className="text-sm text-muted-foreground">Full refunds within 14 days of account activation</p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-left">
                <Ban className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold mb-1">Cancel Anytime</h3>
                  <p className="text-sm text-muted-foreground">No strings attached cancellations</p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-left">
                <MessageCircle className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold mb-1">21/5 Livechat support</h3>
                  <p className="text-sm text-muted-foreground">Access support Mon-Fri 5am - 5pm</p>
                </div>
              </div>
            </div>
          </div>

          {/* Continue Button */}
          <div className="max-w-md mx-auto mb-8">
            <Button onClick={handleCompleteOnboarding} disabled={loading} className="w-full" size="lg">
              Continue to Dashboard
            </Button>
            <p className="text-center text-sm text-muted-foreground mt-2">
              You can subscribe later from your dashboard
            </p>
          </div>

          {/* Pricing Cards */}
          <div className="grid md:grid-cols-3 gap-8 max-w-7xl mx-auto">
            <Card className="relative">
              <CardHeader>
                <CardTitle className="text-2xl">Basic</CardTitle>
                <CardDescription>Best for individuals or small teams exploring review collection</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-6">
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold">{isYearly ? "€7" : "€9"}</span>
                    <span className="text-muted-foreground">/month</span>
                  </div>
                  {isYearly && <p className="text-sm text-muted-foreground mt-1">charged yearly (€84)</p>}
                </div>
                <Button
                  onClick={() => handleCheckout(isYearly ? PRICE_IDS.basic.yearly : PRICE_IDS.basic.monthly)}
                  disabled={loading}
                  className="w-full mb-6"
                  variant="outline"
                >
                  Start 14-Day Free Trial
                </Button>
                <ul className="space-y-3">
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Up to 200 reviews per month</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Reward system integration</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Email notifications</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Public review page</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Basic analytics</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="relative border-primary shadow-lg">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-medium">
                  Most Popular
                </span>
              </div>
              <CardHeader>
                <CardTitle className="text-2xl">Premium</CardTitle>
                <CardDescription>Ideal for growing businesses ready to scale review collection</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-6">
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold">{isYearly ? "€9" : "€12"}</span>
                    <span className="text-muted-foreground">/month</span>
                  </div>
                  {isYearly && <p className="text-sm text-muted-foreground mt-1">charged yearly (€108)</p>}
                </div>
                <Button
                  onClick={() => handleCheckout(isYearly ? PRICE_IDS.premium.yearly : PRICE_IDS.premium.monthly)}
                  disabled={loading}
                  className="w-full mb-6"
                >
                  Start 14-Day Free Trial
                </Button>
                <ul className="space-y-3">
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Everything in Basic</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Unlimited reviews</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Advanced analytics</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Priority support</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-sm">AI monthly report</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Personalized AI Google review responses</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="relative">
              <CardHeader>
                <CardTitle className="text-2xl">Enterprise</CardTitle>
                <CardDescription>
                  Designed for large organizations with complex review management needs.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-6">
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold">Custom Pricing</span>
                  </div>
                </div>
                <Button
                  onClick={() => window.open("mailto:contact@quickavis.fr", "_blank")}
                  disabled={loading}
                  className="w-full mb-6"
                  variant="outline"
                >
                  Contact Sales
                </Button>
                <ul className="space-y-3">
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Everything in Premium</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Unlimited team members</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Dedicated account manager</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-sm">Onboarding & training sessions</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

export default Onboard;
