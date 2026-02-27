import React, { useState, useEffect } from "react";
import { GameReward } from "@/types";

// --- 1. Custom SVG Icons (Fixed for React) ---
// Converted attributes like fill-opacity -> fillOpacity to ensure they render locally.

const IconOrange = ({ className }) => (
  <svg width="54" height="54" viewBox="0 0 54 54" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path
      fill="rgb(245,143,0)"
      fillOpacity="1"
      d="M11.8,14.52C11.26,14.52 10.73,14.36 10.28,14.06C9.83,13.76 9.49,13.34 9.28,12.84C9.07,12.34 9.02,11.8 9.13,11.27C9.24,10.74 9.49,10.25 9.87,9.87C10.25,9.49 10.74,9.24 11.27,9.13C11.8,9.02 12.34,9.07 12.84,9.28C13.34,9.49 13.76,9.83 14.06,10.28C14.36,10.73 14.52,11.26 14.52,11.8C14.52,12.52 14.23,13.21 13.72,13.72C13.21,14.23 12.52,14.52 11.8,14.52ZM47.94,23.59C47.94,23.59 25.41,1.06 25.41,1.06C25.07,0.72 24.67,0.45 24.23,0.27C23.79,0.09 23.32,0 22.84,0C22.84,0 1.81,0 1.81,0C1.33,0 0.87,0.19 0.53,0.53C0.19,0.87 0,1.33 0,1.81C0,1.81 0,22.84 0,22.84C0,23.32 0.09,23.79 0.27,24.23C0.45,24.67 0.72,25.07 1.06,25.41C1.06,25.41 23.59,47.94 23.59,47.94C23.93,48.28 24.33,48.54 24.77,48.72C25.21,48.9 25.68,49 26.16,49C26.64,49 27.11,48.9 27.55,48.72C27.99,48.54 28.39,48.28 28.73,47.94C28.73,47.94 47.94,28.73 47.94,28.73C48.28,28.39 48.54,27.99 48.72,27.55C48.9,27.11 49,26.64 49,26.16C49,25.68 48.9,25.21 48.72,24.77C48.54,24.33 48.28,23.93 47.94,23.59Z"
      transform="translate(2 2)"
    />
  </svg>
);

const IconPink = ({ className }) => (
  <svg width="54" height="54" viewBox="0 0 54 54" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path
      fill="rgb(255,37,89)"
      fillOpacity="1"
      d="M46.56,16.64C46.55,16.65 46.53,16.66 46.52,16.66C46.51,16.67 46.5,16.67 46.48,16.67H42.19V4.47C42.19,4.47 50.61,9.01 50.61,9.01C50.61,9.01 46.56,16.64 46.56,16.64ZM7.52,16.67C7.49,16.67 7.46,16.66 7.44,16.64C7.44,16.64 3.39,9.01 3.39,9.01C3.39,9.01 11.81,4.47 11.81,4.47V16.67H7.52ZM52.23,6.09C52.23,6.09 41.31,0.21 41.31,0.21C41.06,0.07 40.78,0 40.5,0H33.75C33.3,0 32.88,0.18 32.56,0.49C32.24,0.8 32.06,1.23 32.06,1.67V3C32.06,3 31.53,4.26 30.58,5.2C29.63,6.14 28.34,6.67 27,6.67C25.66,6.67 24.37,6.14 23.42,5.2C22.47,4.26 21.94,3 21.94,1.67V3C21.94,1.23 21.76,0.8 21.44,0.49C21.12,0.18 20.7,0 20.25,0H13.5C13.22,0 12.94,0.07 12.69,0.21C12.69,0.21 1.77,6.09 1.77,6.09C0.99,6.5 0.41,7.19 0.15,8.02C-0.11,8.85 -0.03,9.75 0.38,10.52C0.38,10.52 4.45,18.19 4.45,18.19C4.75,18.74 5.19,19.2 5.73,19.52C6.27,19.84 6.89,20 7.52,20H11.81V36.67C11.81,37.55 12.17,38.39 12.8,39.02C13.43,39.65 14.29,40 15.19,40H38.81C39.71,40 40.57,39.65 41.2,39.02C41.83,38.39 42.19,37.55 42.19,36.67V20H46.48C47.11,20 47.73,19.84 48.27,19.52C48.81,19.2 49.25,18.74 49.55,18.19C49.55,18.19 53.62,10.52 53.62,10.52C54.03,9.75 54.11,8.85 53.85,8.02C53.59,7.19 53.01,6.5 52.23,6.09Z"
    />
  </svg>
);

const IconBlue = ({ className }) => (
  <svg width="50" height="54" viewBox="0 0 50 54" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path
      fill="rgb(63,93,250)"
      fillOpacity="1"
      d="M46.15,38.54C46.15,38.54 26.92,49.1 26.92,49.1C26.92,49.1 26.92,28.41 26.92,28.41C26.92,28.41 34.62,24.19 34.62,24.19C34.62,24.19 34.62,32.79 34.62,32.79C34.62,33.3 34.82,33.79 35.18,34.15C35.54,34.51 36.03,34.72 36.54,34.72C37.05,34.72 37.54,34.51 37.9,34.15C38.26,33.79 38.46,33.3 38.46,32.79V22.07C38.46,22.07 46.15,17.85 46.15,17.85V38.53C46.15,38.53 46.15,38.54 46.15,38.54ZM25,25.07C25,25.07 5.69,14.46 5.69,14.46C5.69,14.46 13.84,9.99 13.84,9.99C13.84,9.99 33.15,20.6 33.15,20.6C33.15,20.6 25,25.07 25,25.07ZM25,3.85C25,3.85 44.31,14.46 44.31,14.46C44.31,14.46 37.16,18.39 37.16,18.39C37.16,18.39 17.84,7.78 17.84,7.78C17.84,7.78 25,3.85 25,3.85ZM48,12.09C48,12.09 26.85,0.48 26.85,0.48C26.28,0.17 25.65,0 25,0C24.35,0 23.72,0.17 23.15,0.48C23.15,0.48 2,12.09 2,12.09C1.4,12.42 0.89,12.92 0.54,13.51C0.19,14.1 0,14.78 0,15.47V38.53C0,39.22 0.19,39.9 0.54,40.49C0.89,41.08 1.4,41.58 2,41.91C2,41.91 23.15,53.52 23.15,53.52C23.72,53.83 24.35,54 25,54C25.65,54 26.28,53.83 26.85,53.52C26.85,53.52 48,41.91 48,41.91C48.6,41.58 49.11,41.08 49.46,40.49C49.81,39.9 50,39.22 50,38.53V15.47C50,14.78 49.81,14.1 49.46,13.5C49.11,12.9 48.61,12.42 48,12.09Z"
    />
  </svg>
);

const IconPurple = ({ className }) => (
  <svg width="50" height="42" viewBox="0 0 50 42" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path
      fill="rgb(84,0,163)"
      fillOpacity="1"
      d="M25,22.91C21.94,22.91 19,21.7 16.84,19.55C14.68,17.4 13.46,14.49 13.46,11.45C13.46,10.94 13.66,10.46 14.02,10.1C14.38,9.74 14.87,9.55 15.38,9.55C15.89,9.55 16.38,9.74 16.74,10.1C17.1,10.46 17.31,10.94 17.31,11.45C17.31,13.48 18.12,15.42 19.56,16.85C21,18.28 22.96,19.09 25,19.09C27.04,19.09 29,18.28 30.44,16.85C31.88,15.42 32.69,13.48 32.69,11.45C32.69,10.94 32.9,10.46 33.26,10.1C33.62,9.74 34.11,9.55 34.62,9.55C35.13,9.55 35.62,9.74 35.98,10.1C36.34,10.46 36.54,10.94 36.54,11.45C36.54,14.49 35.32,17.4 33.16,19.55C31,21.7 28.06,22.91 25,22.91ZM46.15,0H3.85C2.83,0 1.85,0.4 1.13,1.12C0.41,1.84 0,2.81 0,3.82V38.18C0,39.19 0.41,40.16 1.13,40.88C1.85,41.6 2.83,42 3.85,42H46.15C47.17,42 48.15,41.6 48.87,40.88C49.59,40.16 50,39.19 50,38.18V3.82C50,2.81 49.59,1.84 48.87,1.12C48.15,0.4 47.17,0 46.15,0Z"
    />
  </svg>
);

const IconGreen = ({ className }) => (
  <svg width="54" height="40" viewBox="0 0 54 40" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path
      fill="rgb(99,226,0)"
      fillOpacity="1"
      d="M43.77,32.89C43.6,33.06 43.39,33.2 43.17,33.29C42.95,33.38 42.7,33.43 42.46,33.43C42.22,33.43 41.97,33.38 41.75,33.29C41.53,33.2 41.33,33.06 41.16,32.89L35.62,27.31C35.27,26.96 35.08,26.49 35.08,26C35.08,25.51 35.27,25.04 35.62,24.69C35.97,24.34 36.43,24.14 36.92,24.14C37.41,24.14 37.88,24.34 38.23,24.69L43.77,30.26C43.94,30.43 44.08,30.63 44.17,30.86C44.26,31.09 44.31,31.33 44.31,31.57C44.31,31.81 44.26,32.05 44.17,32.28C44.08,32.51 43.94,32.72 43.77,32.89ZM16.08,32.89C15.91,33.06 15.7,33.2 15.48,33.29C15.26,33.38 15.01,33.43 14.77,33.43C14.53,33.43 14.28,33.38 14.06,33.29C13.84,33.2 13.63,33.06 13.46,32.89L7.92,27.31C7.57,26.96 7.38,26.49 7.38,26C7.38,25.51 7.57,25.04 7.92,24.69C8.27,24.34 8.74,24.14 9.23,24.14C9.72,24.14 10.19,24.34 10.54,24.69L16.08,30.26C16.25,30.43 16.39,30.63 16.48,30.86C16.57,31.09 16.62,31.33 16.62,31.57C16.62,31.81 16.57,32.05 16.48,32.28C16.39,32.51 16.25,32.72 16.08,32.89ZM40.62,0C40.13,0 39.66,0.19 39.31,0.54C38.96,0.89 38.77,1.37 38.77,1.86C38.77,2.35 38.96,2.82 39.31,3.17C39.66,3.52 40.13,3.71 40.62,3.71C41.6,3.71 42.54,4.1 43.23,4.8C43.92,5.5 44.31,6.44 44.31,7.43V20.43H3.69V7.43C3.69,6.44 4.08,5.5 4.77,4.8C5.46,4.1 6.4,3.71 7.38,3.71C7.87,3.71 8.34,3.52 8.69,3.17C9.04,2.82 9.23,2.35 9.23,1.86C9.23,1.37 9.04,0.89 8.69,0.54C8.34,0.19 7.87,0 7.38,0C5.42,0 3.54,0.79 2.16,2.18C0.78,3.57 0,5.46 0,7.43V28.79C0,31.5 1.07,34.09 2.97,36.01C4.87,37.93 7.46,39 10.15,39H15.43C17.33,36.01 19.23,34.09 20.31,31.5V28.79V24.14H27.69V28.79C27.69,31.5 28.77,34.09 30.67,36.01C32.57,37.93 35.16,39 37.85,39H43.13C45.03,36.01 46.93,34.09 48,31.5V28.79V7.43C48,5.46 47.22,3.57 45.84,2.18C44.46,0.79 42.58,0 40.62,0Z"
    />
  </svg>
);

// Map icons to the new SVGs
const ICONS = [
  { id: "orange", component: IconOrange },
  { id: "pink", component: IconPink },
  { id: "blue", component: IconBlue },
  { id: "purple", component: IconPurple },
  { id: "green", component: IconGreen },
];

interface SlotMachineProps {
  rewards?: GameReward[];
  onRewardSelected?: (reward: GameReward) => void;
  isPreview?: boolean;
}

// --- Reel Component ---
// Displays 3 icons vertically: Prev, Target, Next.
// When spinning, uses a seamless CSS animation to simulate downward flow.
const Reel = ({ targetIndex, spinning, delay, icons }) => {
  // Helper to get cyclic index
  const getIcon = (i) => icons[(i + icons.length) % icons.length];

  // Create a long strip of icons for the animation: 3 sets of icons
  // This ensures enough content to scroll through seamlessly.
  const spinStrip = [...icons, ...icons, ...icons];

  return (
    <div className="relative h-[194px] w-full overflow-hidden">
      {/* Inline Styles for smooth vertical spinning animation */}
      <style>{`
          @keyframes spin-vertical-down {
            0% { transform: translateY(-66.66%); }
            100% { transform: translateY(-33.33%); }
          }
          .animate-spin-vertical {
            animation: spin-vertical-down 0.3s linear infinite;
          }
        `}</style>

      {spinning ? (
        // Spinning State: A tall strip moving downwards
        // We animate from showing the 3rd set (top) to the 2nd set (middle) to create a seamless loop
        <div className="flex flex-col w-full animate-spin-vertical" style={{ animationDelay: `${delay}ms` }}>
          {spinStrip.map((icon, i) => {
            const IconComponent = icon.component;
            return (
              <div key={`spin-${i}`} className="h-[65px] flex items-center justify-center w-full shrink-0">
                <IconComponent className="w-10 h-10 blur-[1px] opacity-80" />
              </div>
            );
          })}
        </div>
      ) : (
        // Stationary State: 3 distinct icons in the column
        <div className="flex flex-col h-full w-full">
          {/* Top Icon (Previous) */}
          <div className="h-[65px] flex items-center justify-center w-full shrink-0">
            {React.createElement(getIcon(targetIndex - 1).component, { className: "w-10 h-10 opacity-60 scale-90" })}
          </div>
          {/* Middle Icon (Target - Highlighted) */}
          <div className="h-[65px] flex items-center justify-center w-full shrink-0 z-10">
            {React.createElement(getIcon(targetIndex).component, { className: "w-12 h-12 drop-shadow-md scale-110" })}
          </div>
          {/* Bottom Icon (Next) */}
          <div className="h-[65px] flex items-center justify-center w-full shrink-0">
            {React.createElement(getIcon(targetIndex + 1).component, { className: "w-10 h-10 opacity-60 scale-90" })}
          </div>
        </div>
      )}
    </div>
  );
};

export default function SlotMachine({ rewards = [], onRewardSelected, isPreview = false }: SlotMachineProps) {
  const [spinning, setSpinning] = useState(false);
  const [reels, setReels] = useState([0, 1, 2]); // Target indices for the 3 reels
  const [selectedReward, setSelectedReward] = useState<GameReward | null>(null);
  const [hasSpun, setHasSpun] = useState(false);
  const [animateLever, setAnimateLever] = useState(false);

  // Use rewards from props, or fallback to empty array
  const activeRewards = rewards && rewards.length > 0 ? rewards : [];
  
  // Map each reward to an icon by index (cycling through icons if needed)
  // This creates a mapping: reward[0] -> icon[0], reward[1] -> icon[1], etc.
  const rewardToIconMap = activeRewards.map((_, index) => index % ICONS.length);
  
  // Get the icons that will be used based on rewards
  const activeIcons = activeRewards.length > 0 
    ? activeRewards.map((_, index) => ICONS[index % ICONS.length])
    : ICONS;

  const handleSpin = () => {
    if (spinning || hasSpun || activeRewards.length === 0) return;

    setSpinning(true);
    setAnimateLever(true);
    setHasSpun(true);
    setSelectedReward(null);

    // Reset lever animation visual
    setTimeout(() => setAnimateLever(false), 500);

    // Determine outcome using probability from dashboard rewards
    const totalProbability = activeRewards.reduce((sum, reward) => sum + (reward.probability || 0), 0) || 100;
    const random = Math.random() * totalProbability;
    let cumulative = 0;
    let selectedRewardIndex = 0;

    for (let i = 0; i < activeRewards.length; i++) {
      cumulative += activeRewards[i].probability || 0;
      if (random <= cumulative) {
        selectedRewardIndex = i;
        break;
      }
    }

    // Get the icon index for the selected reward
    const targetIconIndex = rewardToIconMap[selectedRewardIndex];

    // Stop spinning after delay
    setTimeout(() => {
      // Set all reels to the target icon for a "match" visual
      setReels([targetIconIndex, targetIconIndex, targetIconIndex]);
      setSpinning(false);

      setTimeout(() => {
        const wonReward = activeRewards[selectedRewardIndex];
        setSelectedReward(wonReward);
        if (onRewardSelected && !isPreview) {
          onRewardSelected(wonReward);
        }
      }, 500);
    }, 2500); // 2.5s spin time
  };

  const resetGame = () => {
    setHasSpun(false);
    setSelectedReward(null);
    // Reset to distinct icons, ensuring valid indices (cycling if needed)
    const iconCount = activeIcons.length;
    if (iconCount === 0) {
      setReels([0, 1, 2]);
    } else {
      setReels([
        0 % iconCount,
        1 % iconCount,
        2 % iconCount
      ]);
    }
  };

  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen p-4 font-sans overflow-hidden"
      style={{ backgroundColor: "rgb(241, 227, 255)" }}
    >
      <div className="w-full flex flex-col items-center">
        {/* --- Header Typography --- */}
        <div className="mb-12 text-center relative flex flex-col items-center z-10">
          <div className="absolute -left-16 top-1/2 -translate-y-1/2 flex gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="relative w-5 h-5">
                <div className="absolute inset-0 bg-[#5B21B6] w-full h-[5px] top-1/2 -translate-y-1/2 rotate-45 rounded-full"></div>
                <div className="absolute inset-0 bg-[#5B21B6] w-full h-[5px] top-1/2 -translate-y-1/2 -rotate-45 rounded-full"></div>
              </div>
            ))}
          </div>

          <h1 className="text-[3.5rem] font-[900] italic uppercase tracking-tighter text-[#1A1A1A] leading-[0.9] transform -skew-x-6">
            MACHINE
          </h1>
          <h2 className="text-[3.5rem] font-[900] italic uppercase tracking-tighter text-[#6B21A8] leading-[0.9] transform -skew-x-6">
            A? SOUS
          </h2>
        </div>

        {/* --- The Machine Wrapper --- */}
        <div className="relative mt-4 transform scale-[0.85] sm:scale-100 origin-top">
          {/* Top Gear/Tabs */}
          <div className="absolute -top-[40px] left-1/2 -translate-x-1/2 w-56 h-12 z-0">
            {[...Array(9)].map((_, i) => {
              const angle = -70 + i * 17.5;
              return (
                <div
                  key={i}
                  className="absolute bottom-0 left-1/2 w-6 h-12 bg-[#FF9F1C] border-2 border-[#E08D16] rounded-t-sm origin-bottom"
                  style={{
                    transform: `translateX(-50%) rotate(${angle}deg) translateY(-80px)`,
                  }}
                />
              );
            })}
          </div>

          {/* --- Machine Body --- */}
          <div className="relative z-10 w-[341px]">
            {/* Top Arch */}
            <div className="absolute -top-[70px] left-[30px] w-[281px] h-[80px] bg-[#3F5DFA] rounded-t-full border-4 border-b-0 border-[#2A4DCB] z-10 flex items-end justify-center pb-4">
              <div className="flex gap-3">
                {[...Array(7)].map((_, i) => (
                  <div
                    key={i}
                    className="w-[12px] h-[12px] rounded-full bg-white border-2 border-gray-200 shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)]"
                  />
                ))}
              </div>
            </div>

            {/* --- REELS SCREEN AREA --- */}
            <div
              className="absolute z-10 bg-gradient-to-b from-[#E0E7FF] to-[#F5F3FF] flex overflow-hidden shadow-inner"
              style={{
                top: "33px",
                left: "28px",
                width: "284px",
                height: "194px",
                borderRadius: "4px",
              }}
            >
              {/* Center Payline Arrow */}
              <div className="absolute -top-[2px] left-1/2 -translate-x-1/2 z-40 filter drop-shadow-sm">
                <div className="w-0 h-0 border-l-[16px] border-l-transparent border-r-[16px] border-r-transparent border-t-[24px] border-t-[#FF9F1C]"></div>
              </div>

              {/* The 3 Reels - Each reel is a separate column */}
              <div className="flex-1 border-r-[2px] border-[#8BA7FF]">
                <Reel targetIndex={reels[0]} spinning={spinning} delay={0} icons={activeIcons} />
              </div>
              <div className="flex-1 border-r-[2px] border-[#8BA7FF]">
                <Reel targetIndex={reels[1]} spinning={spinning} delay={150} icons={activeIcons} />
              </div>
              <div className="flex-1">
                <Reel targetIndex={reels[2]} spinning={spinning} delay={300} icons={activeIcons} />
              </div>

              {/* Shine Overlay */}
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/40 to-transparent pointer-events-none z-30"></div>
            </div>

            {/* --- SVG Frame (Body) --- */}
            <div className="relative z-20 pointer-events-none drop-shadow-2xl">
              <svg width="341" height="270" viewBox="0 0 341 270" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M38.41999816894531,33 C32.900001525878906,33 28.420000076293945,37.47999954223633 28.420000076293945,43 C28.420000076293945,43 28.420000076293945,227 28.420000076293945,227 C28.420000076293945,232.52000427246094 32.900001525878906,237 38.41999816894531,237 C38.41999816894531,237 302.5799865722656,237 302.5799865722656,237 C308.1000061035156,237 312.5799865722656,232.52000427246094 312.5799865722656,227 C312.5799865722656,227 312.5799865722656,43 312.5799865722656,43 C312.5799865722656,37.47999954223633 308.1000061035156,33 302.5799865722656,33 C302.5799865722656,33 38.41999816894531,33 38.41999816894531,33 38.41999816894531,33 38.41999816894531,33 38.41999816894531,33z M30,0 C13.430000305175781,0 0,13.430000305175781 0,30 C0,30 0,240 0,240 C0,256.57000732421875 13.430000305175781,270 30,270 C30,270 311,270 311,270 C327.57000732421875,270 341,256.57000732421875 341,240 C341,240 341,30 341,30 C341,13.430000305175781 327.57000732421875,0 311,0 C311,0 30,0 30,0 C30,0 30,0 30,0 C30,0 30,0 30,0z"
                  fill="rgb(63,93,250)"
                  fillOpacity="1"
                />
              </svg>

              {/* Stitching */}
              <div className="absolute inset-[8px] border-[3px] border-dashed border-white/80 rounded-[22px] pointer-events-none"></div>
            </div>

            {/* Side Lever */}
            <div className="absolute top-[130px] -right-[48px] z-0">
              <div className="w-[56px] h-[90px] bg-[#3F5DFA] rounded-r-2xl border-4 border-l-0 border-[#2A4DCB] shadow-lg flex items-center justify-center relative">
                <div className="w-8 h-14 bg-[#2A4DCB] rounded-lg shadow-inner"></div>
                <div className="absolute w-6 h-6 bg-[#3F5DFA] rounded-full border-2 border-[#5A82F9] z-20 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"></div>
              </div>

              {/* Animated Arm */}
              <div
                className={`absolute top-1/2 left-4 w-4 h-32 origin-top transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] z-30 -mt-2 ${
                  animateLever ? "-rotate-90" : "rotate-0"
                }`}
              >
                <button
                  onClick={handleSpin}
                  disabled={spinning || hasSpun || activeRewards.length === 0}
                  className="absolute -top-6 -left-3 group focus:outline-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ width: "33px", height: "146px" }}
                >
                  {/* Reconstructed Lever based on visual description from SVG data provided */}
                  <svg
                    width="35"
                    height="150"
                    viewBox="0 0 35 150"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="drop-shadow-xl"
                  >
                    {/* Stick */}
                    <rect
                      x="11"
                      y="0"
                      width="13"
                      height="130"
                      rx="6.5"
                      fill="rgb(245,143,0)"
                      stroke="#D67D00"
                      strokeWidth="1"
                    />
                    {/* Handle */}
                    <g transform="translate(0, 100)">
                      <rect x="0" y="0" width="35" height="50" rx="8" fill="rgb(255,37,89)" />
                      {/* Ribs */}
                      <rect x="4" y="10" width="27" height="4" rx="2" fill="rgb(228,0,54)" opacity="0.5" />
                      <rect x="4" y="22" width="27" height="4" rx="2" fill="rgb(228,0,54)" opacity="0.5" />
                      <rect x="4" y="34" width="27" height="4" rx="2" fill="rgb(228,0,54)" opacity="0.5" />
                    </g>
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* Shadow */}
          <div className="absolute -bottom-4 left-6 w-[300px] h-8 bg-black/10 rounded-[100%] blur-md z-0"></div>
        </div>

        {/* --- Results --- */}
        <div className="mt-16 h-20 flex flex-col items-center justify-center relative z-50">
          {activeRewards.length === 0 ? (
            <div className="text-[#5B21B6]/60 font-black italic tracking-widest">No rewards configured</div>
          ) : selectedReward ? (
            <div className="animate-in slide-in-from-bottom-4 text-center bg-white/80 backdrop-blur-sm p-4 rounded-xl border-2 border-purple-200 shadow-xl">
              <h3 className="text-xl font-black text-[#5B21B6] uppercase italic">{selectedReward.title}</h3>
              {selectedReward.description && (
                <p className="text-sm text-gray-600 mt-1">{selectedReward.description}</p>
              )}
            </div>
          ) : !spinning && hasSpun ? (
            <div className="text-[#5B21B6]/60 font-black italic tracking-widest">Game Over</div>
          ) : (
            <div className="text-[#5B21B6]/60 font-black italic tracking-widest animate-pulse">PULL TO PLAY</div>
          )}
        </div>
      </div>
    </div>
  );
}
