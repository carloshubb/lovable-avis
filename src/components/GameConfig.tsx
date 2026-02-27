import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import GamePreview from "./GamePreview";

interface GameReward {
  id: string;
  user_id: string;
  title: string;
  description: string;
  probability: number;
  color: string;
}

const GameConfig = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [rewards, setRewards] = useState<GameReward[]>([]);
  const [loading, setLoading] = useState(true);
  const [gameType, setGameType] = useState<string>("wheel");
  const [gameEnabled, setGameEnabled] = useState<boolean>(true);
  const [wheelButtonColor, setWheelButtonColor] = useState<string>("#FF6B35");
  const [wheelTextOrientation, setWheelTextOrientation] = useState<string>("horizontal");

  useEffect(() => {
    if (user) {
      fetchRewards();
      fetchGameType();
      fetchGameEnabled();
      fetchWheelSettings();
    }
  }, [user]);

  const fetchRewards = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("game_rewards")
      .select("*")
      .eq("user_id", user.id);

    if (error) {
      console.error("Error fetching rewards:", error);
      toast({
        title: "Error",
        description: "Failed to load rewards",
        variant: "destructive",
      });
    } else {
      setRewards(data || []);
    }
    setLoading(false);
  };

  const fetchGameType = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("profiles")
      .select("game_type")
      .eq("id", user.id)
      .single();

    if (error) {
      console.error("Error fetching game type:", error);
    } else {
      setGameType(data?.game_type || "wheel");
    }
  };

  const fetchGameEnabled = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("profiles")
      .select("game_enabled")
      .eq("id", user.id)
      .single();

    if (error) {
      console.error("Error fetching game enabled:", error);
    } else {
      setGameEnabled(data?.game_enabled ?? true);
    }
  };

  const fetchWheelSettings = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("profiles")
      .select("wheel_button_color, wheel_text_orientation")
      .eq("id", user.id)
      .single();

    if (error) {
      console.error("Error fetching wheel settings:", error);
    } else {
      setWheelButtonColor(data?.wheel_button_color || "#FF6B35");
      setWheelTextOrientation(data?.wheel_text_orientation || "horizontal");
    }
  };

  const updateWheelSettings = async (buttonColor: string, textOrientation: string) => {
    if (!user) return;

    const { error } = await supabase
      .from("profiles")
      .update({ 
        wheel_button_color: buttonColor,
        wheel_text_orientation: textOrientation
      })
      .eq("id", user.id);

    if (error) {
      console.error("Error updating wheel settings:", error);
      toast({
        title: "Error",
        description: "Failed to update wheel settings",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Wheel settings updated",
      });
    }
  };

  const updateGameType = async (type: string) => {
    if (!user) return;

    const { error } = await supabase
      .from("profiles")
      .update({ game_type: type })
      .eq("id", user.id);

    if (error) {
      console.error("Error updating game type:", error);
      toast({
        title: "Error",
        description: "Failed to update game type",
        variant: "destructive",
      });
    } else {
      setGameType(type);
      toast({
        title: "Success",
        description: "Game type updated",
      });
    }
  };

  const updateGameEnabled = async (enabled: boolean) => {
    if (!user) return;

    const { error } = await supabase
      .from("profiles")
      .update({ game_enabled: enabled })
      .eq("id", user.id);

    if (error) {
      console.error("Error updating game enabled:", error);
      toast({
        title: "Error",
        description: "Failed to update game setting",
        variant: "destructive",
      });
    } else {
      setGameEnabled(enabled);
      toast({
        title: "Success",
        description: enabled ? "Game activated" : "Game deactivated",
      });
    }
  };

  const addReward = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("game_rewards")
      .insert({
        user_id: user.id,
        title: "New Reward",
        description: "Description",
        probability: 10,
        color: "#3b82f6",
      })
      .select()
      .single();

    if (error) {
      console.error("Error adding reward:", error);
      toast({
        title: "Error",
        description: "Failed to add reward",
        variant: "destructive",
      });
    } else {
      setRewards([...rewards, data]);
      toast({
        title: "Reward added",
        description: "New reward has been created",
      });
    }
  };

  const updateReward = async (id: string, updates: Partial<GameReward>) => {
    const { error } = await supabase
      .from("game_rewards")
      .update(updates)
      .eq("id", id);

    if (error) {
      console.error("Error updating reward:", error);
      toast({
        title: "Error",
        description: "Failed to update reward",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Saved",
        description: "Reward updated successfully",
      });
      fetchRewards();
    }
  };

  const deleteReward = async (id: string) => {
    const { error } = await supabase
      .from("game_rewards")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error deleting reward:", error);
      toast({
        title: "Error",
        description: "Failed to delete reward",
        variant: "destructive",
      });
    } else {
      setRewards(rewards.filter((r) => r.id !== id));
      toast({
        title: "Deleted",
        description: "Reward has been removed",
      });
    }
  };

  if (!user || loading) return null;

  const totalProbability = rewards.reduce((sum, r) => sum + r.probability, 0);

  return (
    <div className="grid lg:grid-cols-[1fr_400px] gap-6">
      {/* Left Column - Configuration */}
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Game Configuration</CardTitle>
            <CardDescription>
              Configure your rewards and game type
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="game-enabled">Enable Game</Label>
                  <p className="text-sm text-muted-foreground">
                    When disabled, users go directly to thank you page
                  </p>
                </div>
                <Switch
                  id="game-enabled"
                  checked={gameEnabled}
                  onCheckedChange={updateGameEnabled}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="game-type">Game Type</Label>
                <Select value={gameType} onValueChange={updateGameType} disabled={!gameEnabled}>
                  <SelectTrigger id="game-type">
                    <SelectValue placeholder="Select game type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="wheel">Spin Wheel 🎡</SelectItem>
                    <SelectItem value="slot">Slot Machine 🎰</SelectItem>
                    <SelectItem value="scratch">Scratch Card 🎫</SelectItem>
                    <SelectItem value="mystery">Mystery Box 🎁</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {gameType === "wheel" && gameEnabled && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="wheel-button-color">Spin Button Color</Label>
                    <div className="flex gap-2 items-center">
                      <Input
                        id="wheel-button-color"
                        type="color"
                        value={wheelButtonColor}
                        onChange={(e) => setWheelButtonColor(e.target.value)}
                        onBlur={() => updateWheelSettings(wheelButtonColor, wheelTextOrientation)}
                        className="w-20 h-10 cursor-pointer"
                      />
                      <Input
                        type="text"
                        value={wheelButtonColor}
                        onChange={(e) => setWheelButtonColor(e.target.value)}
                        onBlur={() => updateWheelSettings(wheelButtonColor, wheelTextOrientation)}
                        placeholder="#FF6B35"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="text-orientation">Text Orientation</Label>
                    <Select 
                      value={wheelTextOrientation} 
                      onValueChange={(value) => {
                        setWheelTextOrientation(value);
                        updateWheelSettings(wheelButtonColor, value);
                      }}
                    >
                      <SelectTrigger id="text-orientation">
                        <SelectValue placeholder="Select orientation" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="horizontal">Horizontal</SelectItem>
                        <SelectItem value="vertical">Vertical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {gameEnabled && totalProbability !== 100 && (
          <Card className="border-destructive">
            <CardContent className="pt-6">
              <p className="text-sm text-destructive">
                Total probability should equal 100%. Current total: {totalProbability}%
              </p>
            </CardContent>
          </Card>
        )}

        {gameEnabled && rewards.map((reward) => (
          <Card key={reward.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <CardTitle className="text-lg">{reward.title}</CardTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => deleteReward(reward.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Reward Title</Label>
                <Input
                  value={reward.title}
                  onChange={(e) =>
                    setRewards(rewards.map((r) => (r.id === reward.id ? { ...r, title: e.target.value } : r)))
                  }
                  onBlur={() => updateReward(reward.id, { title: reward.title })}
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Input
                  value={reward.description}
                  onChange={(e) =>
                    setRewards(rewards.map((r) => (r.id === reward.id ? { ...r, description: e.target.value } : r)))
                  }
                  onBlur={() => updateReward(reward.id, { description: reward.description })}
                />
              </div>
              <div className="space-y-2">
                <Label>Probability (%)</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={reward.probability}
                  onChange={(e) =>
                    setRewards(
                      rewards.map((r) =>
                        r.id === reward.id ? { ...r, probability: parseInt(e.target.value) || 0 } : r
                      )
                    )
                  }
                  onBlur={() => updateReward(reward.id, { probability: reward.probability })}
                />
              </div>
              {gameType === "wheel" && (
                <div className="space-y-2">
                  <Label>Color</Label>
                  <div className="flex gap-2">
                    <Input
                      type="color"
                      value={reward.color}
                      onChange={(e) =>
                        setRewards(rewards.map((r) => (r.id === reward.id ? { ...r, color: e.target.value } : r)))
                      }
                      onBlur={() => updateReward(reward.id, { color: reward.color })}
                      className="w-20 h-10 cursor-pointer"
                    />
                    <Input
                      type="text"
                      value={reward.color}
                      onChange={(e) =>
                        setRewards(rewards.map((r) => (r.id === reward.id ? { ...r, color: e.target.value } : r)))
                      }
                      onBlur={() => updateReward(reward.id, { color: reward.color })}
                      placeholder="#3b82f6"
                      className="flex-1"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}

        {gameEnabled && (
          <Button onClick={addReward} className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            Add Reward
          </Button>
        )}
      </div>

      {/* Right Column - Preview */}
      <div className="hidden lg:block sticky top-4 h-fit">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Live Preview</CardTitle>
            <CardDescription className="text-sm">See how your game will look</CardDescription>
          </CardHeader>
          <CardContent>
            <GamePreview
              gameType={gameType as "wheel" | "scratch" | "slot" | "mystery"}
              rewards={rewards}
              gameEnabled={gameEnabled}
              wheelButtonColor={wheelButtonColor}
              wheelTextOrientation={wheelTextOrientation as "horizontal" | "vertical"}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default GameConfig;
