import { useEffect, useRef, useState } from "react";
import { GameReward } from "@/types";

interface ScratchCardProps {
  rewards: GameReward[];
  onRewardSelected: (reward: GameReward) => void;
  isPreview?: boolean;
}

const ScratchCard = ({ rewards, onRewardSelected, isPreview = false }: ScratchCardProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isScratching, setIsScratching] = useState(false);
  const [selectedReward, setSelectedReward] = useState<GameReward | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const [scratchProgress, setScratchProgress] = useState(0);

  useEffect(() => {
    // Select reward based on probability
    const random = Math.random() * 100;
    let cumulative = 0;

    for (const reward of rewards) {
      cumulative += reward.probability;
      if (random <= cumulative) {
        setSelectedReward(reward);
        break;
      }
    }
  }, [rewards]);

  useEffect(() => {
    if (!canvasRef.current || !selectedReward) return;

    // Skip scratch layer in preview mode
    if (isPreview) {
      setIsRevealed(true);
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * 2; // Higher resolution for smoother scratching
    canvas.height = rect.height * 2;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;

    // Draw scratch-off layer with silver metallic effect
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, "#d4d4d8");
    gradient.addColorStop(0.25, "#a1a1aa");
    gradient.addColorStop(0.5, "#71717a");
    gradient.addColorStop(0.75, "#a1a1aa");
    gradient.addColorStop(1, "#d4d4d8");
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add scratch texture pattern
    for (let i = 0; i < 50; i++) {
      ctx.strokeStyle = `rgba(255, 255, 255, ${Math.random() * 0.1})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.stroke();
    }

    // Add text
    ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
    ctx.font = "bold 48px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    ctx.fillText("Scratch Here!", canvas.width / 2, canvas.height / 2);

    // Set composite operation for scratching
    ctx.globalCompositeOperation = "destination-out";
  }, [selectedReward]);

  const scratch = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || isRevealed) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let x, y;

    if ("touches" in e) {
      x = (e.touches[0].clientX - rect.left) * 2; // Account for higher resolution
      y = (e.touches[0].clientY - rect.top) * 2;
    } else {
      x = (e.clientX - rect.left) * 2;
      y = (e.clientY - rect.top) * 2;
    }

    // Create realistic scratch effect with brush strokes
    ctx.lineWidth = 50;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    
    if (isScratching) {
      ctx.beginPath();
      ctx.arc(x, y, 25, 0, 2 * Math.PI);
      ctx.fill();
    }

    // Check if enough has been scratched
    checkScratchProgress();
  };

  const checkScratchProgress = () => {
    if (!canvasRef.current || isRevealed) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;
    let transparent = 0;

    // Sample pixels for performance (check every 10th pixel)
    for (let i = 3; i < pixels.length; i += 40) {
      if (pixels[i] < 128) transparent++;
    }

    const scratchedPercentage = (transparent / (pixels.length / 40)) * 100;
    setScratchProgress(Math.min(scratchedPercentage, 100));

    // Show reward after 20% scratched, fully reveal at 70%
    if (scratchedPercentage > 20 && selectedReward && !isRevealed) {
      onRewardSelected(selectedReward);
    }

    if (scratchedPercentage > 70 && !isRevealed) {
      setIsRevealed(true);
      
      // Clear the canvas with smooth fade animation
      ctx.globalCompositeOperation = "source-over";
      let alpha = 1;
      const fadeOut = setInterval(() => {
        alpha -= 0.05;
        if (alpha <= 0) {
          clearInterval(fadeOut);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        } else {
          const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
          gradient.addColorStop(0, `rgba(212, 212, 216, ${alpha})`);
          gradient.addColorStop(0.5, `rgba(113, 113, 122, ${alpha})`);
          gradient.addColorStop(1, `rgba(212, 212, 216, ${alpha})`);
          ctx.fillStyle = gradient;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
      }, 50);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-6 py-8">
      <div className="relative w-full max-w-md px-4">
        {/* Progress indicator */}
        {!isRevealed && scratchProgress > 0 && (
          <div className="mb-4">
            <div className="flex justify-between text-sm text-muted-foreground mb-2">
              <span>Scratching Progress</span>
              <span>{Math.round(scratchProgress)}%</span>
            </div>
            <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${scratchProgress}%` }}
              />
            </div>
          </div>
        )}

        <div className="relative bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-900/20 dark:to-yellow-800/20 rounded-lg p-8 shadow-2xl border-4 border-yellow-600/20">
          {/* Reward content (behind scratch layer) */}
          <div className="text-center space-y-4">
            <div className="text-6xl mb-4">🎁</div>
            <h2 className="text-3xl sm:text-4xl font-bold text-primary">
              {selectedReward?.title || "Loading..."}
            </h2>
            <p className="text-lg sm:text-xl text-muted-foreground">
              {selectedReward?.description || ""}
            </p>
            {isRevealed && (
              <div className="text-5xl animate-bounce mt-4">🎉</div>
            )}
          </div>

          {/* Scratch canvas overlay */}
          {!isRevealed && (
            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full rounded-lg cursor-crosshair touch-none"
              onMouseDown={() => setIsScratching(true)}
              onMouseUp={() => setIsScratching(false)}
              onMouseMove={(e) => isScratching && scratch(e)}
              onMouseLeave={() => setIsScratching(false)}
              onTouchStart={(e) => {
                e.preventDefault();
                setIsScratching(true);
              }}
              onTouchEnd={(e) => {
                e.preventDefault();
                setIsScratching(false);
              }}
              onTouchMove={(e) => {
                e.preventDefault();
                if (isScratching) scratch(e);
              }}
            />
          )}
        </div>

        {!isRevealed && scratchProgress === 0 && (
          <div className="text-center mt-4 space-y-2">
            <p className="text-sm text-muted-foreground">
              🖱️ Use your mouse or finger to scratch away the silver coating
            </p>
            <p className="text-xs text-muted-foreground">
              Scratch at least 20% to see your prize!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ScratchCard;
