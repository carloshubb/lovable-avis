import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import StarInteraction from "@/components/StarInteraction";
import { EmojiRating } from "@/components/EmojiRating";

interface Profile {
  id: string;
  name: string;
  description: string;
  avatar?: string;
  rating_text?: string;
  background_color?: string;
  text_color?: string;
  font_family?: string;
  star_color?: string;
  button_color?: string;
  button_text_color?: string;
  input_border_color?: string;
  input_background_color?: string;
  rating_style?: string;
  star_thickness?: string;
  card_shadow?: string;
  card_border_radius?: string;
}

interface StarConfig {
  id: string;
  star_number: number;
  action: string;
  message?: string;
  button_text?: string;
  redirect_link?: string;
  form_fields?: string[];
}

interface GameReward {
  id: string;
  title: string;
  description: string;
  probability: number;
  color: string;
}

const PublicReview = () => {
  const { userId } = useParams();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [stars, setStars] = useState<StarConfig[]>([]);
  const [rewards, setRewards] = useState<GameReward[]>([]);
  const [selectedStar, setSelectedStar] = useState<number | null>(null);
  const [hoveredStar, setHoveredStar] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [subscriptionActive, setSubscriptionActive] = useState(false);
  const [checkingSubscription, setCheckingSubscription] = useState(true);
  const [gameType, setGameType] = useState<string>("wheel");
  const [gameEnabled, setGameEnabled] = useState<boolean>(true);
  const [wheelButtonColor, setWheelButtonColor] = useState<string>("#FF6B35");
  const [wheelTextOrientation, setWheelTextOrientation] = useState<string>("horizontal");
  const [ratingStyle, setRatingStyle] = useState<string>("stars");
  const [cardShadow, setCardShadow] = useState<string>("0 4px 6px -1px rgb(0 0 0 / 0.1)");
  const [cardBorderRadius, setCardBorderRadius] = useState<string>("1rem");
  const [starThickness, setStarThickness] = useState<'thin' | 'normal' | 'thick'>("normal");

  useEffect(() => {
    if (userId) {
      fetchUserData();
    }
  }, [userId]);

  const fetchUserData = async () => {
    if (!userId) return;

    try {
      setCheckingSubscription(false);
      setSubscriptionActive(true); // Database will enforce subscription via RLS

      // Fetch profile using secure function (excludes email for privacy)
      const { data: profileData, error: profileError } = await supabase
        .rpc('get_public_profile', { target_user_id: userId })
        .single();

      if (profileError) {
        console.error("Error fetching profile:", profileError);
        console.error("Attempted userId:", userId);
        setLoading(false);
        return;
      }

      if (!profileData) {
        console.error("Profile not found for userId:", userId);
        setLoading(false);
        return;
      }

      // Fetch star configs using secure function
      const { data: starsData, error: starsError } = await supabase
        .rpc("get_public_review_config", { target_user_id: userId });

      // Fetch game rewards using secure function
      const { data: rewardsData, error: rewardsError } = await supabase
        .rpc("get_public_game_rewards", { target_user_id: userId });

      if (starsError) console.error("Error fetching stars:", starsError);
      if (rewardsError) console.error("Error fetching rewards:", rewardsError);

      // If no star configs or rewards are returned, user doesn't have active subscription
      if (!starsData || starsData.length === 0) {
        setSubscriptionActive(false);
        setLoading(false);
        return;
      }

      setProfile(profileData);
      setGameType(profileData?.game_type || "wheel");
      setGameEnabled(profileData?.game_enabled ?? true);
      setWheelButtonColor(profileData?.wheel_button_color || "#FF6B35");
      setWheelTextOrientation(profileData?.wheel_text_orientation || "horizontal");
      setRatingStyle((profileData as any)?.rating_style || "stars");
      setCardShadow((profileData as any)?.card_shadow || "0 4px 6px -1px rgb(0 0 0 / 0.1)");
      setCardBorderRadius((profileData as any)?.card_border_radius || "1rem");
      // Cast form_fields from Json to string[] and add required fields
      const typedStars = (starsData || []).map((star) => ({
        ...star,
        id: crypto.randomUUID(), // Generate temporary ID for React keys
        user_id: userId,
        created_at: new Date().toISOString(),
        form_fields: (star.form_fields as unknown as string[]) || [],
      }));
      setStars(typedStars);
      setRewards(rewardsData || []);
      setLoading(false);
    } catch (error) {
      console.error("Error in fetchUserData:", error);
      setSubscriptionActive(false);
      setCheckingSubscription(false);
      setLoading(false);
    }
  };

  if (loading || checkingSubscription) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <p>Loading...</p>
      </div>
    );
  }

  if (!subscriptionActive) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
        <Card className="w-full max-w-md mx-4">
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="text-lg sm:text-xl">Subscription Required</CardTitle>
            <CardDescription className="text-sm">
              This review page is not available. The owner needs an active subscription or trial period to use this feature.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
        <Card className="w-full max-w-md mx-4">
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="text-lg sm:text-xl">User Not Found</CardTitle>
            <CardDescription className="text-sm">This profile does not exist</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <>
      <div 
        className="min-h-screen p-3 sm:p-4 md:p-8 flex items-center justify-center"
        style={{
          backgroundColor: profile.background_color || '#f3f4f6',
          fontFamily: profile.font_family || 'Inter',
        }}
      >
        <div className="container mx-auto max-w-2xl w-full">
          <Card 
            className="backdrop-blur-sm bg-card/95"
            style={{
              boxShadow: cardShadow,
              borderRadius: cardBorderRadius,
            }}
          >
            <CardHeader className="text-center p-4 sm:p-6">
              {profile.avatar && (
                <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full mx-auto mb-3 sm:mb-4 overflow-hidden">
                  <img src={profile.avatar} alt={profile.name} className="w-full h-full object-cover" />
                </div>
              )}
              <CardTitle 
                className="text-2xl sm:text-3xl mb-2"
                style={{ color: profile.text_color || '#000000' }}
              >
                {profile.name}
              </CardTitle>
              <CardDescription 
                className="text-sm sm:text-base"
                style={{ color: profile.text_color || '#000000', opacity: 0.8 }}
              >
                {profile.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 sm:space-y-8 p-4 sm:p-6">
              <div className="text-center">
                <p className="text-xs sm:text-sm text-muted-foreground mb-6">
                  {profile.rating_text || "Rate your experience"}
                </p>
                {ratingStyle === "faces" ? (
                  <EmojiRating
                    selectedRating={selectedStar}
                    hoveredRating={hoveredStar}
                    onSelect={setSelectedStar}
                    onHover={setHoveredStar}
                    color={profile.star_color}
                  />
                ) : (
                  <div className="flex justify-center gap-2">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        onClick={() => setSelectedStar(num)}
                        onMouseEnter={() => setHoveredStar(num)}
                        onMouseLeave={() => setHoveredStar(null)}
                        className="transition-all duration-200 hover:scale-110 focus:outline-none"
                      >
                        <svg
                          className="h-10 w-10 sm:h-12 sm:w-12 cursor-pointer"
                          viewBox="0 0 24 24"
                          fill={(hoveredStar || selectedStar || 0) >= num ? (profile.star_color || '#FF6B35') : 'transparent'}
                          stroke={profile.star_color || '#FF6B35'}
                          strokeWidth="2"
                        >
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                        </svg>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {selectedStar && userId && (
        <StarInteraction
          starNumber={selectedStar}
          starConfig={stars.find((s) => s.star_number === selectedStar)}
          gameRewards={rewards}
          gameType={gameType}
          userId={userId}
          gameEnabled={gameEnabled}
          profile={profile}
          wheelButtonColor={wheelButtonColor}
          wheelTextOrientation={wheelTextOrientation}
          onClose={() => setSelectedStar(null)}
        />
      )}
    </>
  );
};

export default PublicReview;
