import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Star, Sparkles, Users, Gift, CheckCircle2, Zap, Check } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import tripadvisorLogo from "@/assets/tripadvisor-logo.png";
import googleLogo from "@/assets/google-logo.png";
import trustpilotLogo from "@/assets/trustpilot-logo.png";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import LandingChatbot from "@/components/LandingChatbot";

const Index = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  // Scroll animations for sections
  const statsAnimation = useScrollAnimation();
  const featuresAnimation = useScrollAnimation();
  const howItWorksAnimation = useScrollAnimation();
  const ctaAnimation = useScrollAnimation();
  const testimonialsAnimation = useScrollAnimation();
  const faqAnimation = useScrollAnimation();

  return (
    <div className="min-h-screen bg-secondary/30 font-inter">
      {/* Navigation */}
      <nav className="container mx-auto px-4 py-4 flex justify-between items-center">
        <h1 className="text-xl md:text-2xl font-playfair font-semibold text-primary">QuickAvis©</h1>
        <div className="hidden sm:flex items-center gap-4 md:gap-8">
          <a href="#features" className="text-xs md:text-sm text-foreground/70 hover:text-foreground transition-colors">
            Features
          </a>
          <a
            href="#how-it-works"
            className="text-xs md:text-sm text-foreground/70 hover:text-foreground transition-colors"
          >
            How it Works
          </a>
          <a href="/pricing" className="text-xs md:text-sm text-foreground/70 hover:text-foreground transition-colors">
            Pricing
          </a>
        </div>
        <Button
          onClick={() => navigate(isAuthenticated ? "/dashboard" : "/auth")}
          className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-4 md:px-6 text-sm"
        >
          {isAuthenticated ? "Dashboard" : "Start"}
        </Button>
      </nav>

      {/* Hero Section */}
      <section className="relative container mx-auto px-4 py-10 md:py-20 text-center overflow-hidden">
        {/* Extended Gradient Background - fades from top to bottom */}
        <div className="absolute -top-40 left-0 right-0 h-[150%] bg-gradient-to-b from-primary/8 via-primary/3 via-30% to-transparent pointer-events-none"></div>
        <div className="absolute -top-40 left-0 right-0 h-[150%] bg-[radial-gradient(ellipse_at_top,rgba(255,107,53,0.12),transparent_50%)] pointer-events-none"></div>

        <div className="relative max-w-4xl mx-auto space-y-3 md:space-y-6 animate-fade-in">
          <h2 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-playfair font-semibold leading-tight text-foreground">
            The World's Leading
          </h2>
          <h3 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-playfair italic text-foreground/80 leading-tight">
            Customer Review Platform
          </h3>
          <p className="text-sm md:text-lg text-foreground/70 max-w-2xl mx-auto px-4 py-2">
            Collect authentic reviews with interactive star ratings—engage your customers and build trust with gamified
            rewards.
          </p>
          <Button
            onClick={() => navigate("/auth")}
            size="lg"
            className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-6 md:px-8 py-3 md:py-6 text-sm md:text-lg mt-3 md:mt-8"
          >
            Get Started Free
          </Button>

          {/* Review Platforms */}
          <div className="mt-8 md:mt-16 flex flex-col items-center gap-3 md:gap-4 pb-6 md:pb-0">
            <p className="text-xs md:text-sm text-muted-foreground">Compatible with leading review platforms</p>
            <div className="flex items-center justify-center gap-3 md:gap-8 flex-wrap">
              <img
                src={tripadvisorLogo}
                alt="TripAdvisor"
                className="h-6 md:h-7 w-auto opacity-70 hover:opacity-100 transition-opacity"
              />
              <img
                src={googleLogo}
                alt="Google"
                className="h-8 md:h-11 w-auto opacity-70 hover:opacity-100 transition-opacity"
              />
              <img
                src={trustpilotLogo}
                alt="Trustpilot"
                className="h-7 md:h-8 w-auto opacity-70 hover:opacity-100 transition-opacity"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Stats Cards */}
      <section
        ref={statsAnimation.ref}
        className={`container mx-auto px-4 py-12 md:py-16 transition-all duration-700 ${
          statsAnimation.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 md:gap-6 max-w-6xl mx-auto">
          {/* Card 1 - Revenue */}
          <Card className="relative overflow-hidden bg-card border border-border/50 shadow-lg rounded-3xl p-8 hover:scale-105 transition-transform duration-300">
            <div className="relative z-10">
              <div className="font-playfair text-6xl font-semibold mb-2 text-foreground">5M+</div>
              <p className="text-sm text-muted-foreground">reviews collected</p>
              <div className="font-playfair italic text-lg mt-2 text-muted-foreground">Growth</div>
            </div>
            <div className="absolute bottom-0 right-0 w-40 h-40 bg-primary/5 rounded-full -mr-20 -mb-20" />
          </Card>

          {/* Card 2 - Features */}
          <Card className="bg-card border border-border/50 shadow-lg rounded-3xl p-8 space-y-4 hover:scale-105 transition-transform duration-300">
            <div className="space-y-3">
              {[
                { icon: Zap, text: "One-click integration" },
                { icon: Sparkles, text: "Personalized automation" },
                { icon: CheckCircle2, text: "Complete data sync" },
                { icon: Users, text: "7/7 expert support" },
                { icon: Gift, text: "Easy migration" },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 animate-fade-in"
                  style={{ animationDelay: `${idx * 100}ms` }}
                >
                  <item.icon className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-sm text-foreground">{item.text}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Card 3 - Analytics */}
          <Card className="relative overflow-hidden bg-primary border-none rounded-3xl p-8 text-primary-foreground hover:scale-105 transition-transform duration-300">
            <div className="relative z-10">
              <div className="text-sm mb-4 opacity-90 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Analytics + Conversion Goals
              </div>
              <div className="font-playfair text-5xl font-semibold mb-1">2.5M</div>
              <div className="text-2xl font-playfair text-primary-foreground/90">+88.4%</div>
              <div className="mt-6 flex items-end gap-2 justify-center">
                {[40, 60, 45, 80, 65, 95, 75].map((height, idx) => (
                  <div
                    key={idx}
                    className="w-6 bg-primary-foreground/30 rounded-t transition-all duration-500"
                    style={{ height: `${height}px`, animationDelay: `${idx * 100}ms` }}
                  />
                ))}
              </div>
              <div className="mt-4 text-sm opacity-80">375k</div>
            </div>
          </Card>
        </div>
      </section>

      {/* Proven Results Section */}
      <section
        id="features"
        ref={featuresAnimation.ref}
        className={`container mx-auto px-4 py-14 md:py-20 transition-all duration-700 ${
          featuresAnimation.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <div className="max-w-4xl mx-auto text-center space-y-2 md:space-y-4 mb-6 md:mb-16">
          <h3 className="text-3xl md:text-4xl lg:text-5xl font-playfair font-semibold">
            Proven <span className="italic text-foreground/60">Results</span> & Growth
          </h3>
          <p className="text-base md:text-lg text-foreground/70 max-w-2xl mx-auto px-4">
            How QuickAvis helps businesses grow faster, boost engagement, and achieve measurable results.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto">
          {[
            {
              title: "Interactive Stars",
              description:
                "Each star click reveals personalized messages, forms, or reward games that keep customers engaged",
              icon: Star,
            },
            {
              title: "Reward Games",
              description:
                "Gamified experiences with scratch cards and spin-to-win that delight customers and boost retention",
              icon: Gift,
            },
            {
              title: "Insights & Analytics",
              description: "Track reviews, ratings, and customer engagement with real-time dashboards and reporting",
              icon: Sparkles,
            },
          ].map((feature, idx) => (
            <Card
              key={idx}
              className="border-none bg-card rounded-3xl p-8 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
            >
              <feature.icon className="w-12 h-12 text-muted-foreground mb-4" />
              <h4 className="text-xl font-playfair font-semibold mb-3">{feature.title}</h4>
              <p className="text-foreground/70 leading-relaxed">{feature.description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        ref={howItWorksAnimation.ref}
        className={`bg-card/50 py-14 md:py-20 transition-all duration-700 ${
          howItWorksAnimation.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="text-center space-y-2 md:space-y-4 mb-6 md:mb-12">
              <h3 className="text-3xl md:text-4xl lg:text-5xl font-playfair font-semibold">
                How It <span className="italic text-foreground/60">Works</span>
              </h3>
              <p className="text-sm md:text-base text-foreground/70">Get started in three simple steps</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8 mt-8 md:mt-12">
              {[
                {
                  step: "01",
                  title: "Sign Up",
                  desc: "Create your account and complete the simple onboarding process",
                },
                {
                  step: "02",
                  title: "Customize",
                  desc: "Configure your stars, personalized messages, and rewards to match your brand",
                },
                {
                  step: "03",
                  title: "Share & Collect",
                  desc: "Share your unique review link and start collecting valuable customer feedback",
                },
              ].map((item, idx) => (
                <div key={idx} className="space-y-4 text-center">
                  <div className="w-16 h-16 rounded-full bg-primary/10 border-2 border-primary text-primary flex items-center justify-center text-2xl font-playfair font-semibold mx-auto shadow-sm">
                    {item.step}
                  </div>
                  <h4 className="text-xl font-playfair font-semibold">{item.title}</h4>
                  <p className="text-foreground/70">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section
        id="pricing"
        ref={ctaAnimation.ref}
        className={`container mx-auto px-4 py-14 md:py-20 text-center transition-all duration-700 ${
          ctaAnimation.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <div className="max-w-3xl mx-auto space-y-4 md:space-y-6">
          <h3 className="text-3xl md:text-4xl lg:text-5xl font-playfair font-semibold px-4">
            Ready to <span className="italic text-foreground/60">Transform</span> Your Reviews?
          </h3>
          <p className="text-base md:text-lg text-foreground/70 px-4">
            Join thousands of businesses using QuickAvis to collect authentic customer feedback and boost engagement.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center pt-4 md:pt-8 px-4">
            <Button
              onClick={() => navigate("/auth")}
              size="lg"
              className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-8 py-6 text-lg"
            >
              Start Free Trial
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="rounded-full px-8 py-6 text-lg border-border text-foreground hover:bg-muted/50"
              onClick={() => navigate(isAuthenticated ? "/dashboard" : "/auth")}
            >
              View Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section
        ref={testimonialsAnimation.ref}
        className={`container mx-auto px-4 py-14 md:py-20 transition-all duration-700 ${
          testimonialsAnimation.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <div className="max-w-4xl mx-auto text-center space-y-3 md:space-y-4 mb-12">
          <h3 className="text-3xl md:text-4xl lg:text-5xl font-playfair font-semibold">Trusted by Customers</h3>
          <p className="text-base md:text-lg text-foreground/70">Rated 4.9 stars across review platforms</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {[
            {
              rating: 5.0,
              text: "QuickAvis transformed our customer engagement! Response rates increased by 300%, and our customers love the interactive experience.",
              name: "Sarah Mitchell",
              role: "Marketing Director",
            },
            {
              rating: 5.0,
              text: "We collect authentic reviews effortlessly now. The gamification features keep customers engaged and coming back.",
              name: "James Rodriguez",
              role: "CEO & Founder",
            },
            {
              rating: 5.0,
              text: "The analytics dashboard gives us insights we never had before. It's been a game-changer for our business strategy.",
              name: "Emma Thompson",
              role: "Operations Manager",
            },
          ].map((testimonial, idx) => (
            <Card key={idx} className="border-none bg-card rounded-3xl p-8 hover:shadow-lg transition-all duration-300">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-playfair font-semibold text-foreground">{testimonial.rating}</span>
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-primary text-primary" />
                    ))}
                  </div>
                </div>
                <p className="text-foreground/80 leading-relaxed">{testimonial.text}</p>
                <div className="pt-4 border-t border-border/30">
                  <p className="font-semibold text-foreground">{testimonial.name}</p>
                  <p className="text-sm text-foreground/60">{testimonial.role}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section
        ref={faqAnimation.ref}
        className={`container mx-auto px-4 py-14 md:py-20 transition-all duration-700 ${
          faqAnimation.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <div className="max-w-3xl mx-auto">
          <div className="text-center space-y-2 md:space-y-4 mb-8 md:mb-12">
            <h3 className="text-3xl md:text-4xl lg:text-5xl font-playfair font-semibold">Frequently Asked Questions</h3>
            <p className="text-base md:text-lg text-foreground/70">
              QuickAvis helps you collect authentic reviews and grow your business
            </p>
          </div>

          <Accordion type="single" collapsible className="space-y-4">
            <AccordionItem value="item-1" className="bg-card rounded-3xl border-none px-6 py-2">
              <AccordionTrigger className="text-left text-lg font-semibold hover:no-underline">
                How long does it take to set up QuickAvis?
              </AccordionTrigger>
              <AccordionContent className="text-foreground/70 leading-relaxed">
                Setup is quick and easy! Most businesses are up and running within 15 minutes. Simply create your
                account, customize your star ratings and messages, configure your rewards, and share your review link.
                Our intuitive interface guides you through each step.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2" className="bg-card rounded-3xl border-none px-6 py-2">
              <AccordionTrigger className="text-left text-lg font-semibold hover:no-underline">
                What types of rewards can I offer to customers?
              </AccordionTrigger>
              <AccordionContent className="text-foreground/70 leading-relaxed">
                You have complete flexibility to configure custom rewards through our gamification features. Options
                include discount codes, special offers, free products, exclusive access, and more. Set up scratch cards
                or spin-the-wheel games with personalized prizes that align with your business goals.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-3" className="bg-card rounded-3xl border-none px-6 py-2">
              <AccordionTrigger className="text-left text-lg font-semibold hover:no-underline">
                Is customer data secure and compliant?
              </AccordionTrigger>
              <AccordionContent className="text-foreground/70 leading-relaxed">
                Absolutely. QuickAvis is fully GDPR compliant and uses enterprise-grade encryption to protect all
                customer data. We implement industry-standard security practices, regular backups, and secure data
                storage to ensure your customers' information remains safe and private.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-4" className="bg-card rounded-3xl border-none px-6 py-2">
              <AccordionTrigger className="text-left text-lg font-semibold hover:no-underline">
                Can I customize the look and feel of the review page?
              </AccordionTrigger>
              <AccordionContent className="text-foreground/70 leading-relaxed">
                Yes! QuickAvis offers extensive customization options including custom color schemes, font selection,
                logo integration, and personalized messages for each star rating to create a fully branded review
                experience that matches your company's identity.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-5" className="bg-card rounded-3xl border-none px-6 py-2">
              <AccordionTrigger className="text-left text-lg font-semibold hover:no-underline">
                How quickly can I get started with QuickAvis?
              </AccordionTrigger>
              <AccordionContent className="text-foreground/70 leading-relaxed">
                You can be up and running in minutes! Simply sign up, complete our quick onboarding process, customize
                your star ratings and messages, and generate your unique review link or QR code. No technical expertise
                required—our intuitive interface makes setup fast and easy.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-6" className="bg-card rounded-3xl border-none px-6 py-2">
              <AccordionTrigger className="text-left text-lg font-semibold hover:no-underline">
                What kind of analytics and reporting do you provide?
              </AccordionTrigger>
              <AccordionContent className="text-foreground/70 leading-relaxed">
                Our real-time dashboard provides comprehensive insights including total reviews collected, average
                ratings, customer sentiment analysis, engagement metrics, and reward redemption rates. Export your data
                anytime in multiple formats for deeper analysis or integration with other business tools.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted/20 mt-20">
        <div className="container mx-auto px-4 py-12">
          <div className="flex flex-col items-center gap-6 text-center">
            <div>
              <h4 className="text-2xl font-playfair font-semibold text-foreground mb-2">QuickAvis</h4>
              <p className="text-sm text-foreground/70">The Premier Customer Review & Engagement Platform</p>
            </div>
            <div className="flex flex-wrap justify-center gap-6">
              <a href="#features" className="text-sm text-foreground/60 hover:text-foreground transition-colors">
                Features
              </a>
              <a href="#how-it-works" className="text-sm text-foreground/60 hover:text-foreground transition-colors">
                How It Works
              </a>
              <a href="/pricing" className="text-sm text-foreground/60 hover:text-foreground transition-colors">
                Pricing
              </a>
              <a href="/privacy" className="text-sm text-foreground/60 hover:text-foreground transition-colors">
                Privacy
              </a>
              <a href="/terms" className="text-sm text-foreground/60 hover:text-foreground transition-colors">
                Terms
              </a>
              <a href="/contact" className="text-sm text-foreground/60 hover:text-foreground transition-colors">
                Contact
              </a>
            </div>
            <p className="text-sm text-foreground/60">© 2025 QuickAvis. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* AI Chatbot Assistant */}
      <LandingChatbot />
    </div>
  );
};

export default Index;
