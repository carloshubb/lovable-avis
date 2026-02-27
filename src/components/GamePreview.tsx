import { GameReward } from "@/types";
import SpinWheel from "./SpinWheel";
import ScratchCard from "./ScratchCard";
import SlotMachine from "./SlotMachine";
import MysteryGift from "./MysteryGift";

interface GamePreviewProps {
  gameType: "wheel" | "scratch" | "slot" | "mystery";
  rewards: GameReward[];
  gameEnabled: boolean;
  wheelButtonColor?: string;
  wheelTextOrientation?: "horizontal" | "vertical";
}

const GamePreview = ({ gameType, rewards, gameEnabled, wheelButtonColor, wheelTextOrientation }: GamePreviewProps) => {
  if (!gameEnabled) {
    return (
      <div className="w-full h-full min-h-[500px] flex items-center justify-center p-4 rounded-lg border-2 border-dashed border-muted-foreground/20">
        <p className="text-muted-foreground text-sm">Game is currently disabled</p>
      </div>
    );
  }

  if (rewards.length === 0) {
    return (
      <div className="w-full h-full min-h-[500px] flex items-center justify-center p-4 rounded-lg border-2 border-dashed border-muted-foreground/20">
        <p className="text-muted-foreground text-sm">Add rewards to see preview</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[500px] flex items-center justify-center p-4 rounded-lg border-2 border-dashed border-muted-foreground/20 bg-muted/20">
      <div className="scale-75 origin-center">
        {gameType === "wheel" ? (
          <SpinWheel
            rewards={rewards}
            onRewardSelected={() => {}}
            isPreview={true}
            buttonColor={wheelButtonColor}
            textOrientation={wheelTextOrientation}
          />
        ) : gameType === "slot" ? (
          <SlotMachine
            rewards={rewards}
            onRewardSelected={() => {}}
            isPreview={true}
          />
        ) : gameType === "mystery" ? (
          <MysteryGift
            rewards={rewards}
            onRewardSelected={() => {}}
            isPreview={true}
          />
        ) : (
          <ScratchCard
            rewards={rewards}
            onRewardSelected={() => {}}
            isPreview={true}
          />
        )}
      </div>
    </div>
  );
};

export default GamePreview;
