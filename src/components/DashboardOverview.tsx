import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Star, Users, MessageSquare, TrendingUp, Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { exportOverviewToCSV, exportOverviewToPDF } from "@/lib/exportUtils";

interface Stats {
  totalReviews: number;
  averageRating: number;
  totalVisitors: number;
  recentReviews: number;
}

interface RatingDistribution {
  rating: string;
  count: number;
}

interface ReviewTrend {
  date: string;
  reviews: number;
}

const DashboardOverview = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [stats, setStats] = useState<Stats>({
    totalReviews: 0,
    averageRating: 0,
    totalVisitors: 0,
    recentReviews: 0,
  });
  const [ratingDistribution, setRatingDistribution] = useState<RatingDistribution[]>([]);
  const [reviewTrend, setReviewTrend] = useState<ReviewTrend[]>([]);
  const [rewardStats, setRewardStats] = useState<{ name: string; value: number }[]>([]);
  const [ratingTrend, setRatingTrend] = useState<{ date: string; rating: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [starFilter, setStarFilter] = useState<string>("all");
  const [timelineFilter, setTimelineFilter] = useState<string>("all");
  const [generatingReport, setGeneratingReport] = useState(false);

  useEffect(() => {
    if (user) {
      fetchAnalytics();
    }
  }, [user, starFilter, timelineFilter]);

  const fetchAnalytics = async () => {
    try {
      let query = supabase
        .from("reviews")
        .select("*")
        .eq("user_id", user?.id);

      const { data: allReviews, error } = await query;

      if (error) throw error;

      if (allReviews) {
        // Apply filters
        let reviews = allReviews;
        
        if (starFilter !== "all") {
          reviews = reviews.filter(r => r.rating === parseInt(starFilter));
        }
        
        if (timelineFilter !== "all") {
          const now = new Date();
          reviews = reviews.filter(r => {
            const reviewDate = new Date(r.created_at);
            const daysDiff = Math.floor((now.getTime() - reviewDate.getTime()) / (1000 * 60 * 60 * 24));
            
            if (timelineFilter === "7days") return daysDiff <= 7;
            if (timelineFilter === "30days") return daysDiff <= 30;
            if (timelineFilter === "90days") return daysDiff <= 90;
            return true;
          });
        }
        // Calculate stats
        const total = reviews.length;
        const avgRating = total > 0 
          ? reviews.reduce((sum, r) => sum + r.rating, 0) / total 
          : 0;
        
        const uniqueVisitors = new Set(reviews.map(r => r.visitor_name)).size;
        
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const recent = reviews.filter(r => new Date(r.created_at) >= sevenDaysAgo).length;

        setStats({
          totalReviews: total,
          averageRating: avgRating,
          totalVisitors: uniqueVisitors,
          recentReviews: recent,
        });

        // Calculate rating distribution
        const distribution = [1, 2, 3, 4, 5].map(rating => ({
          rating: `${rating} ★`,
          count: reviews.filter(r => r.rating === rating).length,
        }));
        setRatingDistribution(distribution);

        // Calculate review trend (last 7 days)
        const trend = Array.from({ length: 7 }, (_, i) => {
          const date = new Date();
          date.setDate(date.getDate() - (6 - i));
          const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          const count = reviews.filter(r => {
            const reviewDate = new Date(r.created_at);
            return reviewDate.toDateString() === date.toDateString();
          }).length;
          return { date: dateStr, reviews: count };
        });
        setReviewTrend(trend);

        // Calculate reward distribution
        const rewardCounts: { [key: string]: number } = {};
        reviews.forEach(r => {
          if (r.reward_won) {
            rewardCounts[r.reward_won] = (rewardCounts[r.reward_won] || 0) + 1;
          }
        });
        const rewardData = Object.entries(rewardCounts).map(([name, value]) => ({
          name,
          value
        }));
        setRewardStats(rewardData);

        // Calculate rating trend (last 7 days)
        const ratingTrendData = Array.from({ length: 7 }, (_, i) => {
          const date = new Date();
          date.setDate(date.getDate() - (6 - i));
          const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          
          const dayReviews = reviews.filter(r => {
            const reviewDate = new Date(r.created_at);
            return reviewDate.toDateString() === date.toDateString();
          });
          
          const avgRating = dayReviews.length > 0
            ? dayReviews.reduce((sum, r) => sum + r.rating, 0) / dayReviews.length
            : 0;
          
          return { date: dateStr, rating: avgRating };
        });
        setRatingTrend(ratingTrendData);
      }
    } catch (error) {
      console.error("Error fetching analytics:", error);
      toast({
        title: "Error",
        description: "Failed to load analytics",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateMonthlyReport = async () => {
    setGeneratingReport(true);
    try {
      const now = new Date();
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      // Fetch last month's reviews
      const { data: monthReviews, error } = await supabase
        .from("reviews")
        .select("*")
        .eq("user_id", user?.id)
        .gte("created_at", lastMonth.toISOString())
        .lt("created_at", currentMonth.toISOString());

      if (error) throw error;

      // Prepare data for the report
      const total = monthReviews?.length || 0;
      const avgRating = total > 0 
        ? monthReviews!.reduce((sum, r) => sum + r.rating, 0) / total 
        : 0;
      const uniqueVisitors = new Set(monthReviews?.map(r => r.visitor_name) || []).size;

      const distribution = [1, 2, 3, 4, 5].map(rating => ({
        name: `${rating} ★`,
        value: monthReviews?.filter(r => r.rating === rating).length || 0,
      }));

      // Calculate daily trend for last month
      const trend: { name: string; value: number }[] = [];
      for (let i = 0; i < 30; i++) {
        const date = new Date(lastMonth);
        date.setDate(date.getDate() + i);
        const dateStr = date.toISOString().split('T')[0];
        const count = monthReviews?.filter(r => 
          new Date(r.created_at).toISOString().split('T')[0] === dateStr
        ).length || 0;
        trend.push({ name: dateStr, value: count });
      }

      const reviewsData = {
        stats: {
          totalReviews: total,
          averageRating: avgRating,
          uniqueVisitors: uniqueVisitors,
        },
        ratingDistribution: distribution,
        reviewTrend: trend,
      };

      const { data, error: functionError } = await supabase.functions.invoke('generate-monthly-report', {
        body: { 
          reviewsData,
          period: `${lastMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`
        }
      });

      if (functionError) throw functionError;

      if (data.success) {
        // Create a downloadable file with the report
        const blob = new Blob([data.report], { type: 'text/markdown' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `monthly-report-${lastMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}.md`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

        toast({
          title: "Report generated successfully",
          description: "Your monthly report has been downloaded.",
        });
      }
    } catch (error: any) {
      console.error('Error generating monthly report:', error);
      toast({
        title: "Error generating report",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setGeneratingReport(false);
    }
  };

  const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))', 'hsl(var(--muted))', 'hsl(var(--chart-1))'];

  if (loading) {
    return (
      <div className="space-y-4">
        <p className="text-muted-foreground">Loading analytics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters and Export */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center bg-card border border-border rounded-2xl p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <Select value={starFilter} onValueChange={setStarFilter}>
            <SelectTrigger className="w-full sm:w-[160px]">
              <SelectValue placeholder="Filter by stars" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Ratings</SelectItem>
              <SelectItem value="5">5 Stars</SelectItem>
              <SelectItem value="4">4 Stars</SelectItem>
              <SelectItem value="3">3 Stars</SelectItem>
              <SelectItem value="2">2 Stars</SelectItem>
              <SelectItem value="1">1 Star</SelectItem>
            </SelectContent>
          </Select>
          <Select value={timelineFilter} onValueChange={setTimelineFilter}>
            <SelectTrigger className="w-full sm:w-[160px]">
              <SelectValue placeholder="Filter by time" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Time</SelectItem>
              <SelectItem value="7days">Last 7 Days</SelectItem>
              <SelectItem value="30days">Last 30 Days</SelectItem>
              <SelectItem value="90days">Last 90 Days</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleGenerateMonthlyReport}
            disabled={generatingReport}
          >
            <TrendingUp className="mr-2 h-4 w-4" />
            {generatingReport ? "Generating..." : "AI Monthly Report"}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => exportOverviewToCSV(stats, ratingDistribution, reviewTrend)}>
                Export as CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportOverviewToPDF(stats, ratingDistribution, reviewTrend)}>
                Export as PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-border/50 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Reviews</CardTitle>
            <MessageSquare className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalReviews.toLocaleString()}</div>
            <p className="text-xs text-emerald-600 flex items-center gap-1 mt-1">
              <TrendingUp className="h-3 w-3" />
              +{stats.recentReviews} this week
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Average Rating</CardTitle>
            <Star className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.averageRating.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Out of 5.0 stars
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Unique Visitors</CardTitle>
            <Users className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalVisitors.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Total reviewers
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Charts Row */}
      <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
        <Card className="border-border/50 shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">Rating Distribution</CardTitle>
                <CardDescription className="text-xs mt-1">
                  Breakdown of ratings received
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={ratingDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                <XAxis 
                  dataKey="rating" 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12}
                  tickLine={false}
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "hsl(var(--card))", 
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: "12px"
                  }} 
                />
                <Bar 
                  dataKey="count" 
                  fill="hsl(var(--primary))" 
                  radius={[8, 8, 0, 0]}
                  maxBarSize={60}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">Review Trend</CardTitle>
                <CardDescription className="text-xs mt-1">
                  Reviews over the last 7 days
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={reviewTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                <XAxis 
                  dataKey="date" 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12}
                  tickLine={false}
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "hsl(var(--card))", 
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: "12px"
                  }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="reviews" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={3}
                  dot={{ fill: "hsl(var(--primary))", r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Rating Pie Chart with side chart */}
      {stats.totalReviews > 0 && (
        <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
          {/* Rating Proportions */}
          <Card className="border-border/50 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Rating Proportions</CardTitle>
              <CardDescription className="text-xs mt-1">
                Visual breakdown of star ratings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={ratingDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ rating, percent }) => `${rating}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="hsl(var(--primary))"
                    dataKey="count"
                  >
                    {ratingDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "hsl(var(--card))", 
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      fontSize: "12px"
                    }} 
                  />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Average Rating Trend */}
          <Card className="border-border/50 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Rating Trend</CardTitle>
              <CardDescription className="text-xs mt-1">
                Average rating over last 7 days
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={ratingTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                  <XAxis 
                    dataKey="date" 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={11}
                    tickLine={false}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    domain={[0, 5]}
                    ticks={[0, 1, 2, 3, 4, 5]}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "hsl(var(--card))", 
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      fontSize: "12px"
                    }}
                    formatter={(value: number) => value.toFixed(1)}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="rating" 
                    stroke="hsl(var(--chart-2))" 
                    strokeWidth={2}
                    dot={{ fill: "hsl(var(--chart-2))", r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default DashboardOverview;
