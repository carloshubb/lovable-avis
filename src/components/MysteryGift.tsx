import React, { useEffect, useRef, useState, useCallback } from "react";
import { Gift } from "lucide-react";
import { GameReward } from "@/types";

type MysteryStep = "selection" | "animating" | "result";

interface MysteryGiftProps {
  rewards: GameReward[];
  onRewardSelected: (reward: GameReward) => void;
  isPreview?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  swing: number;
  swingCount: number;
}

/**
 * MysteryGift Component
 * Adapted for the rewards flow:
 * - Hover: Blue Box + Dashed Border + Lid Peek.
 * - Click: Zoom + Shake, then lid flies away.
 * - Result: Reward shown with celebration.
 */
export default function MysteryGift({ rewards, onRewardSelected, isPreview = false }: MysteryGiftProps) {
  const [step, setStep] = useState<MysteryStep>("selection");
  const [selectedBox, setSelectedBox] = useState<number | null>(null);
  const [selectedReward, setSelectedReward] = useState<GameReward | null>(null);
  const [hasReported, setHasReported] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const pickReward = useCallback(() => {
    if (!rewards || rewards.length === 0) return null;
    const totalProbability = rewards.reduce((sum, reward) => sum + (reward.probability || 0), 0) || 100;
    const random = Math.random() * totalProbability;
    let cumulative = 0;

    for (const reward of rewards) {
      cumulative += reward.probability || 0;
      if (random <= cumulative) {
        return reward;
      }
    }

    return rewards[rewards.length - 1];
  }, [rewards]);

  const fireConfetti = useCallback(() => {
    if (isPreview) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: Particle[] = [];
    const particleCount = 120;
    const colors = ["#2E3192", "#FF9F1C", "#E71D36", "#2EC4B6"];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: -20,
        vx: (Math.random() - 0.5) * 5,
        vy: Math.random() * 5 + 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 8 + 4,
        swing: Math.random() * 0.2,
        swingCount: Math.random() * Math.PI * 2,
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let activeParticles = 0;
      particles.forEach((p) => {
        if (p.y < canvas.height) {
          p.x += Math.sin(p.swingCount) * p.swing;
          p.y += p.vy;
          p.swingCount += 0.1;

          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();

          activeParticles++;
        }
      });

      if (activeParticles > 0) {
        requestAnimationFrame(render);
      }
    };
    render();
  }, [isPreview]);

  const handleBoxClick = (index: number) => {
    if (step !== "selection") return;
    const reward = pickReward();
    if (!reward) return;
    setSelectedReward(reward);
    setSelectedBox(index);
    setHasReported(false);
    setStep("animating");

    setTimeout(() => {
      fireConfetti();
      setStep("result");
    }, 2000);
  };

  const resetGame = () => {
    setStep("selection");
    setSelectedBox(null);
    setSelectedReward(null);
    setHasReported(false);
  };

  useEffect(() => {
    if (step === "result" && selectedReward && !hasReported) {
      onRewardSelected(selectedReward);
      setHasReported(true);
    }
  }, [step, selectedReward, hasReported, onRewardSelected]);

  if (!rewards || rewards.length === 0) {
    return (
      <div className="w-full min-h-[320px] flex items-center justify-center rounded-xl border-2 border-dashed border-muted-foreground/30 bg-muted/10">
        <p className="text-muted-foreground text-sm">Add rewards to use the Mystery Box</p>
      </div>
    );
  }

  return (
    <div
      className="w-full bg-white font-sans text-gray-800 flex flex-col items-center py-6 px-4 md:py-8 relative overflow-hidden select-none rounded-2xl"
      style={{ minHeight: isPreview ? "440px" : "560px" }}
    >
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-50" />

      <div
        className={`text-center mb-4 md:mb-8 z-10 transition-all duration-500 ease-out ${
          step !== "selection" ? "opacity-0 scale-95 -translate-y-5" : "opacity-100"
        }`}
      >
        <h1
          className="text-3xl md:text-4xl font-bold text-[#2E3192] mb-2 md:mb-4 tracking-tight"
          style={{ fontFamily: '"Arial Black", sans-serif' }}
        >
          Cadeau Mystère!
        </h1>
        <p className="text-base md:text-lg text-gray-700 max-w-2xl mx-auto leading-snug font-medium px-4">
          Cliquez sur un cadeau pour découvrir votre gain.
          <br className="hidden md:block" />
          Choisissez judicieusement et profitez de la surprise qui vous attend!
        </p>

        <div className="mt-6 mb-3 flex justify-center transform scale-90 md:scale-100">
          <div className="relative flex flex-col items-center">
            <span className="text-4xl font-black text-[#2E3192] tracking-tighter" style={{ fontFamily: "Impact, sans-serif" }}>
              THE
            </span>
            <div className="bg-[#FF6B00] text-white px-2 py-0 rounded-lg transform -rotate-6 -mt-2 border-2 border-white shadow-lg">
              <span
                className="text-2xl font-black tracking-widest"
                style={{ fontFamily: '"Comic Sans MS", cursive, sans-serif' }}
              >
                CLUB
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full max-w-4xl flex-grow flex flex-col items-center justify-center relative min-h-[360px] z-20">
        <div
          className={`
            flex flex-col md:flex-row gap-6 md:gap-10 items-center justify-center w-full transition-all duration-700
            ${step === "selection" ? "" : "h-full"}
          `}
        >
          {[0, 1, 2].map((i) => {
            if (step !== "selection" && selectedBox !== i) return null;

            return (
              <div
                key={i}
                className={`
                  transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)]
                  ${step === "animating" || step === "result" ? "scale-[1.5] sm:scale-[1.8] -translate-y-8 sm:-translate-y-12" : ""}
                `}
              >
                <GiftBox
                  index={i}
                  onClick={() => handleBoxClick(i)}
                  state={step === "selection" ? "idle" : step === "animating" ? "shaking" : "open"}
                  isForcedOrange={step !== "selection"}
                  compact={isPreview}
                />
              </div>
            );
          })}
        </div>

        {step === "result" && selectedReward && (
          <div className="absolute inset-0 flex items-center justify-center z-40 animate-in fade-in duration-700 px-4">
            <div className="w-full max-w-md p-6 md:p-8 text-center bg-white/95 backdrop-blur rounded-2xl shadow-2xl">
              <div className="w-20 h-20 bg-gray-100 rounded-full mx-auto mb-4 shadow-inner flex items-center justify-center">
                <Gift className="h-10 w-10 text-[#2E3192]" />
              </div>

              <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-3">
                Félicitations ! Vous avez remporté{" "}
                <span className="text-[#2E3192] relative inline-block">
                  {selectedReward.title}
                  <svg className="absolute w-full h-2 bottom-0 left-0 text-[#FF6B00]" viewBox="0 0 100 10" preserveAspectRatio="none">
                    <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="3" fill="none" strokeDasharray="5,5" />
                  </svg>
                </span>
                !
              </h2>

              <p className="text-sm md:text-base text-gray-600 mb-6">{selectedReward.description}</p>

              <button
                className="w-full bg-[#2E3192] hover:bg-[#1f236f] text-white font-semibold text-base py-3 px-6 rounded-md shadow-md transition-all duration-300"
                onClick={resetGame}
              >
                Rejouer
              </button>
            </div>
          </div>
        )}
      </div>

      <div
        className={`mt-auto mb-4 flex gap-10 text-3xl font-black opacity-80 transition-opacity duration-300 ${
          step === "selection" ? "opacity-100" : "opacity-0"
        }`}
      >
        <span className="text-[#2E3192]">x</span>
        <span className="text-[#FF9F1C] animate-bounce">?</span>
        <span className="text-[#2E3192]">x</span>
      </div>

      <div
        className={`mb-2 text-center text-gray-400 text-[10px] font-bold tracking-widest uppercase flex items-center justify-center gap-2 ${
          step === "selection" ? "opacity-60" : "opacity-0"
        }`}
      >
        <Gift size={12} /> Powered by TheGiftsClub.io
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(8deg); }
          75% { transform: rotate(-8deg); }
        }
        .animate-shake-box {
          animation: shake 0.3s ease-in-out infinite;
          animation-delay: 0.6s; 
        }
      `}</style>
    </div>
  );
}

interface GiftBoxProps {
  index: number;
  onClick: () => void;
  state: "idle" | "shaking" | "open";
  isForcedOrange: boolean;
  compact?: boolean;
}

function GiftBox({ onClick, state, isForcedOrange, compact }: GiftBoxProps) {
  const boxSize = compact ? "w-28 h-28 md:w-40 md:h-40" : "w-32 h-32 md:w-48 md:h-48";

  return (
    <div
      onClick={state === "idle" ? onClick : undefined}
      className={`
        group relative flex flex-col items-center justify-center p-6 rounded-[2rem] transition-all duration-300
        ${state === "idle" ? "cursor-pointer" : ""}
      `}
    >
      <div
        className={`
          absolute inset-0 border-[6px] border-dashed rounded-[2.5rem] transition-opacity duration-200 -m-4 pointer-events-none
          ${state === "idle" && !isForcedOrange ? "opacity-0 group-hover:opacity-100 bg-[#EEF0FF] border-[#4361EE]" : "opacity-0"}
        `}
      />

      <div className={`relative ${boxSize} transition-transform duration-500 ${state === "shaking" ? "animate-shake-box" : ""}`}>
        <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-2xl overflow-visible">
          <ellipse cx="100" cy="180" rx="70" ry="10" fill="#000" opacity="0.15" />

          <g className="transition-colors duration-300">
            <path
              d="M40 90 H160 V170 A10 10 0 0 1 150 180 H50 A10 10 0 0 1 40 170 Z"
              className={`transition-fill duration-300 ${
                !isForcedOrange ? "fill-[#FF9F1C] group-hover:fill-[#4361EE]" : "fill-[#FF9F1C]"
              }`}
            />
            <path
              d="M88 90 H112 V180 H88 Z"
              className={`transition-fill duration-300 ${
                !isForcedOrange ? "fill-[#FFD166] group-hover:fill-[#4CC9F0]" : "fill-[#FFD166]"
              }`}
            />
          </g>

          <g
            className={`transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] origin-[100px_90px]
              ${state === "idle" && !isForcedOrange ? "group-hover:-translate-y-3 group-hover:-rotate-3" : ""}
            `}
            style={{
              transform: state === "open" ? "translate(-80px, -200px) rotate(-60deg)" : undefined,
            }}
          >
            <path
              d="M30 50 H170 V90 H30 Z"
              className={`transition-fill duration-300 ${
                !isForcedOrange ? "fill-[#FF9F1C] group-hover:fill-[#4361EE]" : "fill-[#FF9F1C]"
              }`}
            />
            <path d="M30 85 H170 V90 H30 Z" fillOpacity="0.2" fill="#000" />

            <path
              d="M30 65 H170 V75 H30 Z"
              className={`transition-fill duration-300 ${
                !isForcedOrange ? "fill-[#FFD166] group-hover:fill-[#4CC9F0]" : "fill-[#FFD166]"
              }`}
            />
            <path
              d="M88 50 H112 V90 H88 Z"
              className={`transition-fill duration-300 ${
                !isForcedOrange ? "fill-[#FFD166] group-hover:fill-[#4CC9F0]" : "fill-[#FFD166]"
              }`}
            />

            <path
              d="M100 50 C80 20, 40 30, 60 60 C80 55, 95 55, 100 50 Z"
              className={`transition-fill duration-300 ${
                !isForcedOrange ? "fill-[#FFD166] group-hover:fill-[#4CC9F0]" : "fill-[#FFD166]"
              }`}
            />
            <path
              d="M100 50 C120 20, 160 30, 140 60 C120 55, 105 55, 100 50 Z"
              className={`transition-fill duration-300 ${
                !isForcedOrange ? "fill-[#FFD166] group-hover:fill-[#4CC9F0]" : "fill-[#FFD166]"
              }`}
            />
            <circle
              cx="100"
              cy="50"
              r="8"
              className={`transition-fill duration-300 ${
                !isForcedOrange ? "fill-[#F48C06] group-hover:fill-[#3A0CA3]" : "fill-[#F48C06]"
              }`}
            />
          </g>

          <text
            x="100"
            y="155"
            textAnchor="middle"
            fontSize="60"
            fontWeight="800"
            opacity="0.9"
            className={`font-sans transition-all duration-300 ${state === "open" ? "opacity-0" : "opacity-100"} ${
              !isForcedOrange ? "fill-[#F48C06] group-hover:fill-[#4CC9F0]" : "fill-[#F48C06]"
            }`}
          >
            ?
          </text>
        </svg>

        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full z-[100] pointer-events-none transition-transform duration-700 ease-in
            ${state === "open" ? "scale-[250]" : "scale-0"}
          `}
        />
      </div>
    </div>
  );
}

