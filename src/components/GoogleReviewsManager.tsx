import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { RefreshCw, Link as LinkIcon, MessageSquare, Send, Sparkles } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ManualReviewResponse from "./ManualReviewResponse";

interface GoogleReview {
  id: string;
  reviewer_name: string;
  rating: number;
  comment: string | null;
  review_time: string;
  response_text: string | null;
  response_time: string | null;
  business_locations: {
    location_name: string;
  };
}

const GoogleReviewsManager = () => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<GoogleReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [selectedReview, setSelectedReview] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [generating, setGenerating] = useState(false);
  const [ratingFilter, setRatingFilter] = useState<string>("all");
  const [locationFilter, setLocationFilter] = useState<string>("all");

  useEffect(() => {
    checkConnection();
    fetchReviews();
  }, [user]);

  const checkConnection = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("google_accounts")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();

    setIsConnected(!!data && !error);
  };

  const fetchReviews = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("google_reviews")
        .select(`
          *,
          business_locations!inner(location_name)
        `)
        .eq("user_id", user.id)
        .order("review_time", { ascending: false });

      if (error) throw error;
      setReviews(data || []);
    } catch (error: any) {
      toast.error("Failed to fetch reviews: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async () => {
    try {
      const { data, error } = await supabase.functions.invoke("google-auth");
      
      if (error) throw error;
      
      if (data.authUrl) {
        window.location.href = data.authUrl;
      }
    } catch (error: any) {
      toast.error("Failed to connect: " + error.message);
    }
  };

  const handleSyncLocations = async () => {
    setSyncing(true);
    try {
      const { data, error } = await supabase.functions.invoke("sync-locations");
      
      if (error) throw error;
      
      toast.success(`Synced ${data.locationsCount} locations`);
    } catch (error: any) {
      toast.error("Failed to sync locations: " + error.message);
    } finally {
      setSyncing(false);
    }
  };

  const handleSyncReviews = async () => {
    setSyncing(true);
    try {
      const { data, error } = await supabase.functions.invoke("sync-reviews");
      
      if (error) throw error;
      
      toast.success(`Synced ${data.reviewsCount} reviews`);
      fetchReviews();
    } catch (error: any) {
      toast.error("Failed to sync reviews: " + error.message);
    } finally {
      setSyncing(false);
    }
  };

  const handleGenerateReply = async (reviewId: string, reviewText: string, rating: number) => {
    setGenerating(true);
    setSelectedReview(reviewId);
    
    try {
      const { data, error } = await supabase.functions.invoke("generate-reply", {
        body: { reviewId, reviewText, rating }
      });
      
      if (error) throw error;
      
      setReplyText(data.reply);
      toast.success("Reply generated!");
    } catch (error: any) {
      toast.error("Failed to generate reply: " + error.message);
    } finally {
      setGenerating(false);
    }
  };

  const handlePublishReply = async (reviewId: string) => {
    try {
      const { error } = await supabase.functions.invoke("publish-reply", {
        body: { reviewId, replyText }
      });
      
      if (error) throw error;
      
      toast.success("Reply published to Google!");
      setSelectedReview(null);
      setReplyText("");
      fetchReviews();
    } catch (error: any) {
      toast.error("Failed to publish reply: " + error.message);
    }
  };

  const renderStars = (rating: number) => {
    return "⭐".repeat(rating);
  };

  const filteredReviews = reviews.filter(review => {
    if (ratingFilter !== "all" && review.rating !== parseInt(ratingFilter)) return false;
    if (locationFilter !== "all" && review.business_locations.location_name !== locationFilter) return false;
    return true;
  });

  const uniqueLocations = [...new Set(reviews.map(r => r.business_locations.location_name))];

  if (!isConnected) {
    return (
      <div className="max-w-6xl mx-auto space-y-6 p-6">
        <ManualReviewResponse />
        
        <Card>
          <CardHeader>
            <CardTitle>Google Business Reviews</CardTitle>
            <CardDescription>
              Connect your Google Business account to manage reviews
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={handleConnect} className="w-full max-w-md" size="lg">
              <LinkIcon className="mr-2 h-5 w-5" />
              Connect Google Business Account
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 p-6">
      <ManualReviewResponse />
      
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <CardTitle>Google Business Reviews</CardTitle>
              <CardDescription>
                Manage and respond to your Google Business reviews
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSyncLocations} disabled={syncing} variant="outline" size="sm">
                <RefreshCw className={`mr-2 h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
                Sync Locations
              </Button>
              <Button onClick={handleSyncReviews} disabled={syncing} size="sm">
                <RefreshCw className={`mr-2 h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
                Sync Reviews
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-4">
            <Select value={ratingFilter} onValueChange={setRatingFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by rating" />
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

            <Select value={locationFilter} onValueChange={setLocationFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filter by location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                {uniqueLocations.map(loc => (
                  <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {loading ? (
            <div className="text-center py-8">Loading reviews...</div>
          ) : filteredReviews.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No reviews found. Click "Sync Reviews" to fetch reviews from Google.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reviewer</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Comment</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Response</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredReviews.map((review) => (
                  <>
                    <TableRow key={review.id}>
                      <TableCell className="font-medium">{review.reviewer_name}</TableCell>
                      <TableCell>{review.business_locations.location_name}</TableCell>
                      <TableCell>{renderStars(review.rating)}</TableCell>
                      <TableCell className="max-w-xs truncate">
                        {review.comment || <span className="text-muted-foreground">No comment</span>}
                      </TableCell>
                      <TableCell>
                        {new Date(review.review_time).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {review.response_text ? (
                          <Badge variant="secondary">Replied</Badge>
                        ) : (
                          <Badge variant="outline">Not replied</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {!review.response_text && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setSelectedReview(review.id);
                              handleGenerateReply(review.id, review.comment || "", review.rating);
                            }}
                            disabled={generating && selectedReview === review.id}
                          >
                            <Sparkles className="mr-2 h-4 w-4" />
                            Generate Reply
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                    {selectedReview === review.id && (
                      <TableRow>
                        <TableCell colSpan={7}>
                          <div className="space-y-2 p-4 bg-muted/50 rounded-lg">
                            <div className="flex items-center gap-2">
                              <MessageSquare className="h-4 w-4" />
                              <span className="font-medium">Reply</span>
                            </div>
                            <Textarea
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              placeholder="Write your reply..."
                              rows={3}
                            />
                            <div className="flex gap-2 justify-end">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setSelectedReview(null);
                                  setReplyText("");
                                }}
                              >
                                Cancel
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => handlePublishReply(review.id)}
                                disabled={!replyText.trim()}
                              >
                                <Send className="mr-2 h-4 w-4" />
                                Publish to Google
                              </Button>
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default GoogleReviewsManager;
