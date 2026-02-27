import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Users, MessageSquare, Star, Gift, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { exportToCSV } from "@/lib/exportUtils";
import { useToast } from "@/hooks/use-toast";

interface UserData {
  id: string;
  email: string;
  name: string;
  created_at: string;
  onboarding_complete: boolean;
  subscription_active: boolean;
}

interface ReviewData {
  id: string;
  user_id: string;
  visitor_name: string;
  rating: number;
  message: string | null;
  created_at: string;
  profiles: { name: string; email: string };
}

interface StarConfigData {
  id: string;
  user_id: string;
  star_number: number;
  action: string;
  message: string | null;
  profiles: { name: string; email: string };
}

interface GameRewardData {
  id: string;
  user_id: string;
  title: string;
  description: string;
  probability: number;
  profiles: { name: string; email: string };
}

const AdminDashboard = () => {
  const { isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [users, setUsers] = useState<UserData[]>([]);
  const [reviews, setReviews] = useState<ReviewData[]>([]);
  const [starConfigs, setStarConfigs] = useState<StarConfigData[]>([]);
  const [gameRewards, setGameRewards] = useState<GameRewardData[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!loading && !isAdmin) {
      toast({
        title: "Access Denied",
        description: "You don't have permission to access the admin dashboard.",
        variant: "destructive",
      });
      navigate("/dashboard");
    }
  }, [isAdmin, loading, navigate, toast]);

  useEffect(() => {
    if (isAdmin) {
      fetchAllData();
    }
  }, [isAdmin]);

  const fetchAllData = async () => {
    setDataLoading(true);
    try {
      const [usersRes, reviewsRes, starConfigsRes, gameRewardsRes] = await Promise.all([
        supabase.from("profiles").select("id, email, name, created_at, onboarding_complete, subscription_active").order("created_at", { ascending: false }),
        supabase.from("reviews").select("*, profiles(name, email)").order("created_at", { ascending: false }),
        supabase.from("star_configs").select("*, profiles(name, email)").order("user_id, star_number"),
        supabase.from("game_rewards").select("*, profiles(name, email)").order("user_id"),
      ]);

      if (usersRes.data) setUsers(usersRes.data);
      if (reviewsRes.data) setReviews(reviewsRes.data as ReviewData[]);
      if (starConfigsRes.data) setStarConfigs(starConfigsRes.data as StarConfigData[]);
      if (gameRewardsRes.data) setGameRewards(gameRewardsRes.data as GameRewardData[]);
    } catch (error) {
      console.error("Error fetching admin data:", error);
      toast({
        title: "Error",
        description: "Failed to load admin data",
        variant: "destructive",
      });
    } finally {
      setDataLoading(false);
    }
  };

  const exportReviewsToCSV = () => {
    const csvData = reviews.map((review) => ({
      User: review.profiles.name,
      Email: review.profiles.email,
      Visitor: review.visitor_name,
      Rating: review.rating,
      Message: review.message || "",
      Date: format(new Date(review.created_at), "PPP"),
    }));
    exportToCSV(csvData, "all-reviews");
    toast({
      title: "Export Successful",
      description: "Reviews exported to CSV",
    });
  };

  if (loading || dataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  const totalReviews = reviews.length;
  const avgRating = reviews.length > 0 
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : "0";

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold">Admin Dashboard</h1>
              <p className="text-muted-foreground">Manage and monitor all application data</p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Reviews</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalReviews}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgRating} / 5</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
              <Gift className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {users.filter((u) => u.subscription_active).length}
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="users" className="space-y-4">
          <TabsList>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
            <TabsTrigger value="stars">Star Configs</TabsTrigger>
            <TabsTrigger value="rewards">Game Rewards</TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>All Users</CardTitle>
                <CardDescription>Complete list of registered users</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead>Onboarding</TableHead>
                      <TableHead>Subscription</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">{user.name}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>{format(new Date(user.created_at), "PP")}</TableCell>
                        <TableCell>
                          <Badge variant={user.onboarding_complete ? "default" : "secondary"}>
                            {user.onboarding_complete ? "Complete" : "Incomplete"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={user.subscription_active ? "default" : "outline"}>
                            {user.subscription_active ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reviews" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>All Reviews</CardTitle>
                  <CardDescription>Reviews across all users</CardDescription>
                </div>
                <Button onClick={exportReviewsToCSV} size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Visitor</TableHead>
                      <TableHead>Rating</TableHead>
                      <TableHead>Message</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reviews.map((review) => (
                      <TableRow key={review.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{review.profiles.name}</div>
                            <div className="text-sm text-muted-foreground">{review.profiles.email}</div>
                          </div>
                        </TableCell>
                        <TableCell>{review.visitor_name}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span>{review.rating}</span>
                          </div>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">{review.message}</TableCell>
                        <TableCell>{format(new Date(review.created_at), "PP")}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="stars" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Star Configurations</CardTitle>
                <CardDescription>How users configured their star interactions</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Star #</TableHead>
                      <TableHead>Action</TableHead>
                      <TableHead>Message</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {starConfigs.map((config) => (
                      <TableRow key={config.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{config.profiles.name}</div>
                            <div className="text-sm text-muted-foreground">{config.profiles.email}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge>{config.star_number} ⭐</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{config.action}</Badge>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">{config.message}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="rewards" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Game Rewards</CardTitle>
                <CardDescription>All game rewards configured by users</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Probability</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {gameRewards.map((reward) => (
                      <TableRow key={reward.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{reward.profiles.name}</div>
                            <div className="text-sm text-muted-foreground">{reward.profiles.email}</div>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{reward.title}</TableCell>
                        <TableCell className="max-w-xs truncate">{reward.description}</TableCell>
                        <TableCell>
                          <Badge>{reward.probability}%</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;
