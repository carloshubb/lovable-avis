import { useState } from "react";
import { GameReward } from "@/types";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import SpinWheel from "./SpinWheel";
import ScratchCard from "./ScratchCard";
import SlotMachine from "./SlotMachine";
import MysteryGift from "./MysteryGift";

type WheelTextOrientation = "horizontal" | "vertical";

interface GameOverlayProps {
  rewards: GameReward[];
  gameType: string;
  onRewardSelected: (reward: GameReward) => void;
  onClose: (reward: GameReward | null) => void;
  wheelButtonColor?: string;
  wheelTextOrientation?: WheelTextOrientation;
}

const GameOverlay = ({ rewards, gameType, onRewardSelected, onClose, wheelButtonColor, wheelTextOrientation }: GameOverlayProps) => {
  const [selectedReward, setSelectedReward] = useState<GameReward | null>(null);

  const handleRewardSelected = (reward: GameReward) => {
    setSelectedReward(reward);
    onRewardSelected(reward);
  };

  const getTitle = () => {
    if (gameType === "wheel") return "Spin to Win!";
    if (gameType === "slot") return "Pull the Lever!";
    if (gameType === "mystery") return "Pick a Mystery Box!";
    return "Scratch to Reveal!";
  };

  return (
    <Dialog open={true} onOpenChange={() => onClose(null)}>
      <DialogContent className="sm:max-w-2xl max-w-[95vw] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-center text-lg sm:text-2xl">
            <Sparkles className="inline h-5 w-5 sm:h-6 sm:w-6 mr-2 text-primary" />
            {getTitle()}
          </DialogTitle>
          <DialogDescription className="text-center text-sm text-muted-foreground">
            Play the mini-game to reveal your reward. Claim it once it appears below.
          </DialogDescription>
        </DialogHeader>

        {gameType === "wheel" ? (
          <SpinWheel 
            rewards={rewards} 
            onRewardSelected={handleRewardSelected}
            buttonColor={wheelButtonColor}
            textOrientation={wheelTextOrientation}
          />
        ) : gameType === "slot" ? (
          <SlotMachine 
            rewards={rewards} 
            onRewardSelected={handleRewardSelected}
          />
        ) : gameType === "mystery" ? (
          <MysteryGift 
            rewards={rewards} 
            onRewardSelected={handleRewardSelected}
          />
        ) : (
          <ScratchCard rewards={rewards} onRewardSelected={handleRewardSelected} />
        )}

        {selectedReward && (
          <div className="text-center space-y-3 sm:space-y-4 px-4 pb-4">
            <Button onClick={() => onClose(selectedReward)} className="w-full text-sm sm:text-base">
              Claim Reward
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default GameOverlay;
