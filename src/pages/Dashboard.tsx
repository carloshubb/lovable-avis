import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LogOut, QrCode, Search, Filter, Download, Calendar } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useState } from "react";
import StarConfig from "@/components/StarConfig";
import GameConfig from "@/components/GameConfig";
import ProfileSettings from "@/components/ProfileSettings";
import ReviewsManager from "@/components/ReviewsManager";
import GoogleReviewsManager from "@/components/GoogleReviewsManager";
import DashboardOverview from "@/components/DashboardOverview";
import SubscriptionOverlay from "@/components/SubscriptionOverlay";
import SubscriptionManager from "@/components/SubscriptionManager";
import QRCodeModal from "@/components/QRCodeModal";
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Input } from "@/components/ui/input";

const Dashboard = () => {
  const { user, profile, logout, isAdmin, subscription } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const currentTab = searchParams.get("tab") || "overview";

  if (!user || !profile) {
    navigate("/auth");
    return null;
  }

  const hasPremiumAccess = subscription.subscribed || subscription.inTrial;

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const publicPageUrl = `${window.location.origin}/review/${user.id}`;

  const renderContent = () => {
    // Restrict Google Reviews tab to premium users
    if (currentTab === "google-reviews" && !hasPremiumAccess) {
      return (
        <Card className="max-w-2xl mx-auto mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span>🔒</span> Premium Feature
            </CardTitle>
            <CardDescription>
              Google Reviews management is available exclusively for Premium plan subscribers
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Upgrade to Premium to unlock:
            </p>
            <ul className="list-disc list-inside space-y-2 text-sm mb-6">
              <li>Google Business Reviews integration</li>
              <li>Personalized AI review responses</li>
              <li>Advanced analytics</li>
              <li>Priority support</li>
            </ul>
            <Button onClick={() => navigate("/dashboard?tab=subscription")} className="w-full">
              View Premium Plans
            </Button>
          </CardContent>
        </Card>
      );
    }

    switch (currentTab) {
      case "reviews":
        return <ReviewsManager />;
      case "google-reviews":
        return <GoogleReviewsManager />;
      case "stars":
        return <StarConfig />;
      case "rewards":
        return <GameConfig />;
      case "subscription":
        return <SubscriptionManager />;
      case "profile":
        return <ProfileSettings />;
      default:
        return <DashboardOverview />;
    }
  };

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="min-h-screen flex w-full bg-secondary/30">
        <SubscriptionOverlay />
        <QRCodeModal 
          open={qrModalOpen} 
          onOpenChange={setQrModalOpen}
          url={publicPageUrl}
        />
        
        <AppSidebar />

        <div className="flex-1 flex flex-col">
          {/* Header */}
          <header className="border-b bg-card sticky top-0 z-10">
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-4">
                <SidebarTrigger />
                <h1 className="text-xl md:text-2xl font-playfair font-semibold text-primary">
                  {currentTab.charAt(0).toUpperCase() + currentTab.slice(1)}
                </h1>
              </div>
              
              <div className="flex items-center gap-2">
                <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-muted/50 rounded-lg">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/review/${user.id}`)}
                >
                  View Page
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setQrModalOpen(true)}
                >
                  <QrCode className="h-4 w-4" />
                </Button>
                
                <Button variant="ghost" size="icon" onClick={handleLogout}>
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 overflow-auto p-4 md:p-6">
            {renderContent()}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Dashboard;
