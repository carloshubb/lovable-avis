import { BarChart3, MessageSquare, Star, Gift, CreditCard, User, Home, Lock } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";

const menuItems = [
  { title: "Overview", url: "/dashboard", icon: Home, value: "overview" },
  { title: "Reviews", url: "/dashboard?tab=reviews", icon: MessageSquare, value: "reviews" },
  { title: "Google Reviews", url: "/dashboard?tab=google-reviews", icon: BarChart3, value: "google-reviews", premium: true },
  { title: "Stars", url: "/dashboard?tab=stars", icon: Star, value: "stars" },
  { title: "Rewards", url: "/dashboard?tab=rewards", icon: Gift, value: "rewards" },
  { title: "Subscription", url: "/dashboard?tab=subscription", icon: CreditCard, value: "subscription" },
  { title: "Profile", url: "/dashboard?tab=profile", icon: User, value: "profile" },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const { subscription } = useAuth();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const currentTab = searchParams.get("tab") || "overview";
  const isCollapsed = state === "collapsed";
  
  const hasPremiumAccess = subscription.subscribed || subscription.inTrial;

  return (
    <Sidebar className="border-r border-border">
      <SidebarContent className="py-6 px-3">
        <SidebarGroup className="mb-8">
          <SidebarGroupLabel className={`px-4 text-xs uppercase tracking-wider mb-3 ${isCollapsed ? "sr-only" : ""}`}>
            Main Menu
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-2">
              {menuItems.map((item) => {
                const isPremiumLocked = item.premium && !hasPremiumAccess;
                
                return (
                  <SidebarMenuItem key={item.value}>
                    <SidebarMenuButton 
                      asChild={!isPremiumLocked} 
                      className="h-11 px-4"
                      disabled={isPremiumLocked}
                    >
                      {isPremiumLocked ? (
                        <div className="flex items-center opacity-50 cursor-not-allowed">
                          <item.icon className="h-5 w-5" />
                          {!isCollapsed && (
                            <>
                              <span className="ml-3 text-sm">{item.title}</span>
                              <Lock className="h-3 w-3 ml-auto" />
                            </>
                          )}
                        </div>
                      ) : (
                        <NavLink
                          to={item.url}
                          className="hover:bg-muted/70 rounded-lg transition-all"
                          activeClassName="bg-muted text-primary font-semibold"
                        >
                          <item.icon className="h-5 w-5" />
                          {!isCollapsed && <span className="ml-3 text-sm">{item.title}</span>}
                        </NavLink>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
