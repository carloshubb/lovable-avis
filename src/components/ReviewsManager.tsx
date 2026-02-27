import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Star, Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { exportReviewsToCSV, exportReviewsToPDF } from "@/lib/exportUtils";

interface Review {
  id: string;
  visitor_name: string;
  rating: number;
  message: string | null;
  form_data: any;
  reward_won: string | null;
  created_at: string;
}

const ReviewsManager = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [starFilter, setStarFilter] = useState<string>("all");
  const [timelineFilter, setTimelineFilter] = useState<string>("all");

  useEffect(() => {
    if (user) {
      fetchReviews();
    }
  }, [user]);

  const fetchReviews = async () => {
    try {
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .eq("user_id", user?.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setReviews(data || []);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      toast({
        title: "Error",
        description: "Failed to load reviews",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating ? "fill-yellow-400 text-yellow-400" : "text-muted"
            }`}
          />
        ))}
      </div>
    );
  };

  const formatFormData = (formData: any) => {
    if (!formData) return null;
    const entries = Object.entries(formData);
    if (entries.length === 0) return null;
    return entries;
  };

  const filteredReviews = reviews.filter((review) => {
    const matchesStar = starFilter === "all" || review.rating === parseInt(starFilter);
    
    let matchesTimeline = true;
    if (timelineFilter !== "all") {
      const reviewDate = new Date(review.created_at);
      const now = new Date();
      const daysDiff = Math.floor((now.getTime() - reviewDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (timelineFilter === "7days") matchesTimeline = daysDiff <= 7;
      else if (timelineFilter === "30days") matchesTimeline = daysDiff <= 30;
      else if (timelineFilter === "90days") matchesTimeline = daysDiff <= 90;
    }
    
    return matchesStar && matchesTimeline;
  });

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Client Reviews</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Loading...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <CardTitle>Client Reviews & Submissions</CardTitle>
            <CardDescription>
              View all customer feedback and form submissions
            </CardDescription>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => exportReviewsToCSV(filteredReviews)}>
                Export as CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportReviewsToPDF(filteredReviews)}>
                Export as PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mt-4">
          <Select value={starFilter} onValueChange={setStarFilter}>
            <SelectTrigger className="w-full sm:w-[180px]">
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
            <SelectTrigger className="w-full sm:w-[180px]">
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
      </CardHeader>
      <CardContent>
        {filteredReviews.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">
            {reviews.length === 0 
              ? "No reviews yet. Share your review link to start collecting feedback."
              : "No reviews match your current filters."}
          </p>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Reward Won</TableHead>
                    <TableHead>Message</TableHead>
                    <TableHead>Submitted Information</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredReviews.map((review) => {
                    const formEntries = formatFormData(review.form_data);
                    return (
                      <TableRow key={review.id}>
                        <TableCell className="whitespace-nowrap">
                          {new Date(review.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </TableCell>
                        <TableCell className="font-medium">
                          {review.visitor_name}
                        </TableCell>
                        <TableCell>{renderStars(review.rating)}</TableCell>
                        <TableCell>
                          {review.reward_won ? (
                            <span className="inline-flex items-center px-2 py-1 rounded-md bg-primary/10 text-primary text-sm font-medium">
                              {review.reward_won}
                            </span>
                          ) : (
                            <span className="text-muted-foreground text-sm">—</span>
                          )}
                        </TableCell>
                        <TableCell className="max-w-xs">
                          <div className="line-clamp-2">
                            {review.message || "—"}
                          </div>
                        </TableCell>
                        <TableCell className="max-w-md">
                          {formEntries ? (
                            <div className="space-y-1">
                              {formEntries.map(([key, value]) => (
                                <div key={key} className="text-sm">
                                  <span className="font-medium text-foreground capitalize">
                                    {key}:
                                  </span>{" "}
                                  <span className="text-muted-foreground">{String(value)}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-sm">No form data</span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-4">
              {filteredReviews.map((review) => {
                const formEntries = formatFormData(review.form_data);
                return (
                  <Card key={review.id}>
                    <CardHeader className="p-4 pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <CardTitle className="text-base font-semibold">
                            {review.visitor_name}
                          </CardTitle>
                          <CardDescription className="text-xs mt-1">
                            {new Date(review.created_at).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </CardDescription>
                        </div>
                        {renderStars(review.rating)}
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-2 space-y-3">
                      {review.reward_won && (
                        <div>
                          <p className="text-sm text-muted-foreground font-medium mb-1">Reward Won:</p>
                          <span className="inline-flex items-center px-2 py-1 rounded-md bg-primary/10 text-primary text-sm font-medium">
                            {review.reward_won}
                          </span>
                        </div>
                      )}
                      {review.message && (
                        <div>
                          <p className="text-sm text-muted-foreground font-medium mb-1">Message:</p>
                          <p className="text-sm">{review.message}</p>
                        </div>
                      )}
                      {formEntries && (
                        <div>
                          <p className="text-sm text-muted-foreground font-medium mb-1">Submitted Information:</p>
                          <div className="space-y-1">
                            {formEntries.map(([key, value]) => (
                              <div key={key} className="text-sm">
                                <span className="font-medium capitalize">
                                  {key}:
                                </span>{" "}
                                <span className="text-muted-foreground">{String(value)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default ReviewsManager;
