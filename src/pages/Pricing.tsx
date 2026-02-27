import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check, X, Shield, Ban, MessageCircle } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

// Stripe Price IDs (Production)
const PRICE_IDS = {
  basic: {
    monthly: "price_1STIU87i8kc8PuwZLvCw6yB8",
    yearly: "price_1STkOs7i8kc8PuwZv3EItlER",
  },
  premium: {
    monthly: "price_1STIVa7i8kc8PuwZbTk5LxmU",
    yearly: "price_1STkQ57i8kc8PuwZOtdIwfqw",
  },
};

const Pricing = () => {
  const navigate = useNavigate();
  const { isAuthenticated, session } = useAuth();
  const [isYearly, setIsYearly] = useState(true);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleCheckout = async (priceId: string, withTrial: boolean = false) => {
    if (!isAuthenticated || !session) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to subscribe.",
      });
      navigate("/auth");
      return;
    }

    setLoading(true);
    try {
      console.log('Starting checkout with priceId:', priceId, 'withTrial:', withTrial);
      
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { priceId, withTrial },
      });

      console.log('Checkout response:', data, error);

      if (error) {
        console.error('Checkout error:', error);
        throw error;
      }

      if (data?.url) {
        console.log('Opening checkout URL:', data.url);
        window.open(data.url, '_blank');
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (error) {
      console.error('Error creating checkout:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to start checkout. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };


  const plans = [
    {
      name: "Basic",
      price: isYearly ? "€7" : "€9",
      period: "month",
      billingNote: isYearly ? "charged yearly (€84)" : null,
      description: "Best for individuals or small teams exploring review collection for the first time.",
      features: [
        "Up to 200 reviews per month",
        "Reward system integration",
        "Email notifications",
        "Public review page",
        "Basic analytics",
        "Email support",
        "Custom branding",
        "Export reviews",
      ],
      cta: "Get Started",
      popular: false,
      priceId: isYearly ? PRICE_IDS.basic.yearly : PRICE_IDS.basic.monthly,
    },
    {
      name: "Premium",
      price: isYearly ? "€9" : "€12",
      period: "month",
      billingNote: isYearly ? "charged yearly (€108)" : null,
      description: "Ideal for growing businesses ready to scale review collection and boost engagement.",
      features: [
        "Everything in Basic",
        "Unlimited reviews",
        "Advanced analytics",
        "Priority support",
        "AI monthly report",
        "Personalized AI Google review responses",
      ],
      cta: "Get Started",
      popular: true,
      priceId: isYearly ? PRICE_IDS.premium.yearly : PRICE_IDS.premium.monthly,
    },
    {
      name: "Enterprise",
      price: "Custom Pricing",
      period: "",
      description: "Designed for large organizations with complex review management needs.",
      features: [
        "Everything in Premium",
        "Unlimited team members",
        "Dedicated account manager",
        "Onboarding & training sessions",
      ],
      cta: "Contact Sales",
      popular: false,
      priceId: null,
      isEnterprise: true,
    },
  ];

  return (
    <div className="min-h-screen bg-background font-inter">
      {/* Navigation */}
      <nav className="container mx-auto px-4 py-4 flex justify-between items-center">
        <h1 
          className="text-xl md:text-2xl font-playfair font-semibold text-primary cursor-pointer"
          onClick={() => navigate("/")}
        >
          QuickAvis©
        </h1>
        <Button
          onClick={() => navigate(isAuthenticated ? "/dashboard" : "/auth")}
          className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-4 md:px-6 text-sm"
        >
          {isAuthenticated ? "Dashboard" : "Start"}
        </Button>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-10 md:py-16 text-center max-w-5xl">
        <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-3">
          Choose a plan that suits better
        </h2>
        <p className="text-sm md:text-base text-muted-foreground mb-10">
          Make your business better
        </p>

        {/* Billing Toggle */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <span className={`text-sm ${!isYearly ? 'text-foreground font-semibold' : 'text-muted-foreground'}`}>
            Monthly
          </span>
          <Switch
            checked={isYearly}
            onCheckedChange={setIsYearly}
            className="data-[state=checked]:bg-foreground"
          />
          <span className={`text-sm ${isYearly ? 'text-foreground font-semibold' : 'text-muted-foreground'}`}>
            Yearly
          </span>
        </div>

        {/* Guarantees Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 max-w-4xl mx-auto">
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

        {/* Premium Trial Button */}
        <div className="text-center mb-10">
          <Button
            onClick={() => handleCheckout(PRICE_IDS.premium.yearly, true)}
            disabled={loading}
            className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-6 py-2.5 text-sm"
          >
            Start 14-Day Free Trial
          </Button>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto">
          {plans.map((plan, idx) => (
            <Card
              key={idx}
              className={`relative overflow-hidden rounded-2xl p-6 text-left transition-all duration-300 hover:-translate-y-1 ${
                plan.popular
                  ? "bg-primary text-primary-foreground border-none shadow-xl"
                  : "bg-card border border-border/50 shadow-md"
              }`}
            >
              {plan.popular && (
                <div className="absolute top-5 right-5">
                  <span className="bg-background text-foreground px-2.5 py-1 rounded-full text-xs font-semibold">
                    Popular
                  </span>
                </div>
              )}

              <div className="mb-5">
                <h4 className={`text-xl font-bold mb-2 ${plan.popular ? 'text-primary-foreground' : 'text-foreground'}`}>
                  {plan.name}
                </h4>
                <p className={`text-xs mb-4 leading-relaxed ${plan.popular ? 'text-primary-foreground/90' : 'text-foreground/70'}`}>
                  {plan.description}
                </p>
                
                <div className="flex items-baseline gap-1 mb-1">
                  <span className={`text-3xl md:text-4xl font-bold ${plan.popular ? 'text-primary-foreground' : 'text-foreground'}`}>
                    {plan.price}
                  </span>
                  {plan.period && (
                    <>
                      <span className={`text-base ${plan.popular ? 'text-primary-foreground/80' : 'text-foreground/60'}`}>
                        /{plan.period}
                      </span>
                    </>
                  )}
                </div>
                {plan.billingNote && (
                  <p className={`text-xs font-medium ${plan.popular ? 'text-primary-foreground/90' : 'text-muted-foreground'}`}>
                    {plan.billingNote}
                  </p>
                )}
              </div>

              <Button
                onClick={() => {
                  if (plan.isEnterprise) {
                    window.open("mailto:contact@quickavis.fr", "_blank");
                  } else if (plan.priceId) {
                    handleCheckout(plan.priceId, false);
                  }
                }}
                disabled={loading}
                variant={plan.popular ? "hero" : "outline"}
                className="w-full mb-5 rounded-full text-sm py-2"
              >
                {loading ? "Loading..." : plan.cta}
              </Button>

              <ul className="space-y-2.5">
                {plan.features.map((feature, fIdx) => (
                  <li key={fIdx} className="flex items-start gap-2.5">
                    <Check className={`w-4 h-4 mt-0.5 flex-shrink-0 ${plan.popular ? 'text-primary-foreground' : 'text-foreground'}`} />
                    <span className={`text-xs leading-relaxed ${plan.popular ? 'text-primary-foreground/90' : 'text-foreground/80'}`}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </section>

      {/* What Do You Get Section */}
      <section className="container mx-auto px-4 py-16 md:py-28 bg-secondary/30 mt-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-4 md:space-y-6 mb-16">
            <h3 className="text-3xl md:text-4xl lg:text-5xl font-playfair font-semibold">
              What Do You Get?
            </h3>
            <p className="text-base md:text-lg text-foreground/70">
              Everything you need to collect, manage, and leverage customer reviews
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 md:gap-12">
            {/* Interactive Review Collection */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <Check className="w-6 h-6 text-primary" />
                <h4 className="text-xl font-playfair font-semibold">Interactive Review Collection</h4>
              </div>
              <ul className="space-y-3">
                {[
                  "Customizable star ratings",
                  "Personalized messages per star",
                  "Dynamic form fields",
                  "Mobile-optimized interface"
                ].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-foreground/70">
                    <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Gamification & Rewards */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <Check className="w-6 h-6 text-primary" />
                <h4 className="text-xl font-playfair font-semibold">Gamification & Rewards</h4>
              </div>
              <ul className="space-y-3">
                {[
                  "Scratch card rewards",
                  "Spin-the-wheel games",
                  "Custom prize configuration",
                  "Engagement tracking"
                ].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-foreground/70">
                    <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Analytics & Insights */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <Check className="w-6 h-6 text-primary" />
                <h4 className="text-xl font-playfair font-semibold">Analytics & Insights</h4>
              </div>
              <ul className="space-y-3">
                {[
                  "Real-time dashboard",
                  "Review performance metrics",
                  "Customer sentiment analysis",
                  "Export capabilities"
                ].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-foreground/70">
                    <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Customization & Branding */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <Check className="w-6 h-6 text-primary" />
                <h4 className="text-xl font-playfair font-semibold">Customization & Branding</h4>
              </div>
              <ul className="space-y-3">
                {[
                  "Custom color schemes",
                  "Brand logo integration",
                  "Font customization",
                  "Personalized messages"
                ].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-foreground/70">
                    <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* QR & Sharing */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <Check className="w-6 h-6 text-primary" />
                <h4 className="text-xl font-playfair font-semibold">QR & Sharing</h4>
              </div>
              <ul className="space-y-3">
                {[
                  "QR code generation",
                  "Unique review links",
                  "Easy sharing options",
                  "Multiple touchpoints"
                ].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-foreground/70">
                    <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Support & Security */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <Check className="w-6 h-6 text-primary" />
                <h4 className="text-xl font-playfair font-semibold">Support & Security</h4>
              </div>
              <ul className="space-y-3">
                {[
                  "7/7 customer support",
                  "Secure data encryption",
                  "GDPR compliant",
                  "Regular backups"
                ].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-foreground/70">
                    <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-12 border-t border-border/30 mt-20">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-foreground/60">© 2025 QuickAvis. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="/privacy" className="text-sm text-foreground/60 hover:text-foreground transition-colors">Privacy</a>
            <a href="/terms" className="text-sm text-foreground/60 hover:text-foreground transition-colors">Terms</a>
            <a href="/contact" className="text-sm text-foreground/60 hover:text-foreground transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Pricing;
