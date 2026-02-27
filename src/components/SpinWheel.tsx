import { useState, useEffect, useRef, useMemo } from "react";
import { Utensils, Tag, Sparkles, Gift, Star, Frown, ShoppingBag, Trophy, Percent } from "lucide-react";
import { GameReward } from "@/types";

// --- Utility Functions ---

type ClassValue = string | number | ClassDictionary | ClassArray | undefined | null | boolean;
type ClassDictionary = { [key: string]: ClassValue };
type ClassArray = ClassValue[];

function cn(...args: ClassValue[]): string {
  const classes = [];
  for (const arg of args) {
    if (typeof arg === "string" || typeof arg === "number") {
      classes.push(arg);
    } else if (Array.isArray(arg)) {
      classes.push(cn(...arg));
    } else if (typeof arg === "object" && arg !== null) {
      for (const key in arg) {
        if (Object.prototype.hasOwnProperty.call(arg, key) && arg[key]) {
          classes.push(key);
        }
      }
    }
  }
  return classes.filter(Boolean).join(" ");
}

// --- Types ---

export type WheelSegment = {
  id: string;
  title: string;
  color: string;
  textColor: string;
  value: number; // Probability weight
  startAngle: number;
  endAngle: number;
  angle: number;
  originalReward: GameReward; // Store reference to full object
};

interface SpinWheelProps {
  rewards?: GameReward[];
  onRewardSelected?: (reward: GameReward) => void;
  isPreview?: boolean;
  buttonColor?: string;
  textOrientation?: "horizontal" | "vertical";
}

// --- Component ---

const SpinWheel = ({
  rewards = [],
  onRewardSelected,
  isPreview = false,
  buttonColor = "#3b64ff", // Default fallback
  textOrientation = "horizontal", // Kept for prop compatibility
}: SpinWheelProps) => {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedSegment, setSelectedSegment] = useState<WheelSegment | null>(null);
  const [hasSpun, setHasSpun] = useState(false);

  // Dynamic text tracking
  const [currentIndicatedTitle, setCurrentIndicatedTitle] = useState<string>("...");
  const wheelRef = useRef<SVGGElement>(null);
  const lastIndexRef = useRef<number>(-1);

  // --- Data Processing: 1-to-1 Mapping with Equal Visuals ---
  const segments: WheelSegment[] = useMemo(() => {
    const list = rewards || [];
    if (list.length === 0) return [];

    // Visually, we want equal slices regardless of probability
    const anglePerSegment = 360 / list.length;
    let currentAngle = -90; // Start at top (12 o'clock)

    return list.map((reward, index) => {
      const startAngle = currentAngle;
      const endAngle = currentAngle + anglePerSegment;

      currentAngle = endAngle;

      return {
        id: `${reward.id || reward.title}-${index}`,
        title: reward.title,
        color: reward.color || "hsl(var(--primary))",
        textColor: "white", // Default text color on panels
        value: reward.probability || 0,
        startAngle: startAngle,
        endAngle: endAngle,
        angle: anglePerSegment,
        originalReward: reward,
      };
    });
  }, [rewards]);

  const totalSegments = segments.length;

  // --- Geometry Constants ---
  const viewBoxSize = 560;
  const center = 280;
  const borderRad = 260;
  const wheelRadius = 235;
  const textTranslateX = "85px";

  const H_CENTER_X = 175;
  const H_PIVOT_Y = 140;
  const H_OUTER_Y = -200;
  const H_WIDTH_X = 75;
  const fixedBlueHighlightPath = `M ${H_CENTER_X} ${H_PIVOT_Y} L ${H_CENTER_X - H_WIDTH_X} ${H_OUTER_Y} A 320 320 0 0 1 ${H_CENTER_X + H_WIDTH_X} ${H_OUTER_Y} Z`;
  const clipPathId = "wedge-clip-path";

  // --- Real-time Rotation Tracking ---
  useEffect(() => {
    let animationFrameId: number;

    const trackRotation = () => {
      if (wheelRef.current && totalSegments > 0) {
        const style = window.getComputedStyle(wheelRef.current);
        const matrix = new DOMMatrix(style.transform);
        let angle = Math.atan2(matrix.b, matrix.a) * (180 / Math.PI);

        const normalizedAngle = angle >= 0 ? angle : 360 + angle;
        const effectiveAngle = (360 - normalizedAngle) % 360;

        // Calculate which segment is currently at the top (pointer position)
        const segmentAngle = 360 / totalSegments;
        const index = Math.floor(effectiveAngle / segmentAngle);

        // Ensure index is within bounds and handles floating point errors
        const safeIndex = ((index % totalSegments) + totalSegments) % totalSegments;

        if (safeIndex !== lastIndexRef.current) {
          lastIndexRef.current = safeIndex;
          if (segments[safeIndex]) {
            setCurrentIndicatedTitle(segments[safeIndex].title);
          }
        }

        if (isSpinning) {
          animationFrameId = requestAnimationFrame(trackRotation);
        }
      }
    };

    if (isSpinning) {
      animationFrameId = requestAnimationFrame(trackRotation);
    } else if (selectedSegment) {
      setCurrentIndicatedTitle(selectedSegment.title);
      cancelAnimationFrame(animationFrameId);
    } else if (segments.length > 0) {
      // Initialize with first segment if not spinning yet
      setCurrentIndicatedTitle(segments[0].title);
    }

    return () => cancelAnimationFrame(animationFrameId);
  }, [isSpinning, totalSegments, segments, selectedSegment]);

  useEffect(() => {
    if (selectedSegment && onRewardSelected) {
      // Pass the full reward object back to the parent (GameOverlay)
      onRewardSelected(selectedSegment.originalReward);
    }
  }, [selectedSegment, onRewardSelected]);

  const handleSpin = () => {
    if (isSpinning || totalSegments === 0 || hasSpun) return;

    setIsSpinning(true);
    setHasSpun(true);
    setSelectedSegment(null);

    // --- Weighted Random Selection Logic ---
    // 1. Calculate total probability weight
    const totalWeight = segments.reduce((sum, segment) => sum + segment.value, 0);

    // 2. Generate random number between 0 and totalWeight
    // Fallback to equal weight if all probabilities are 0 (e.g., new config)
    const effectiveTotalWeight = totalWeight > 0 ? totalWeight : segments.length;
    let random = Math.random() * effectiveTotalWeight;

    // 3. Find the winner
    let selectedIndex = 0;
    for (let i = 0; i < segments.length; i++) {
      const weight = totalWeight > 0 ? segments[i].value : 1;
      if (random < weight) {
        selectedIndex = i;
        break;
      }
      random -= weight;
    }

    // --- Rotation Logic ---
    // Calculate rotation to land exactly on the selected segment's center
    const segmentAngle = 360 / totalSegments;

    // Target angle is the center of the selected segment relative to the start.
    // The visual geometry starts at -90 deg. The logic here aligns the selected index's center to the top.
    const indexCenterAngle = selectedIndex * segmentAngle + segmentAngle / 2;

    const fullSpins = 360 * 5;
    // We subtract from 360 because CSS rotation is clockwise
    const finalRotation = 360 - indexCenterAngle + fullSpins;

    setRotation(finalRotation);

    setTimeout(() => {
      setIsSpinning(false);
      setSelectedSegment(segments[selectedIndex]);
    }, 4000);
  };

  const renderIcon = (title: string, size: string = "w-4 h-4") => {
    const t = title.toLowerCase();
    if (t.includes("star") || t.includes("rating")) return <Star className={size} />;
    if (t.includes("discount") || t.includes("off") || t.includes("sale")) return <Percent className={size} />;
    if (t.includes("free") || t.includes("new")) return <Sparkles className={size} />;
    if (t.includes("voucher") || t.includes("shop")) return <ShoppingBag className={size} />;
    if (t.includes("win") || t.includes("jackpot") || t.includes("bonus")) return <Trophy className={size} />;
    if (t.includes("burger") || t.includes("food")) return <Utensils className={size} />;
    return <Gift className={size} />;
  };

  // --- Layout Classes ---
  const containerClass = cn(
    "relative bg-[#F0F4FF] rounded-t-3xl rounded-b-xl overflow-hidden shadow-2xl flex flex-col items-center select-none border-4 border-opacity-50",
    "w-full max-w-[600px] min-w-[300px] aspect-[4/5] min-h-[400px] transition-all duration-300 ease-in-out",
  );

  const wheelWrapperClass = cn("absolute left-1/2 -translate-x-1/2 pointer-events-none w-[120%] bottom-[-35%]");

  const centerBottomWrapperClass = cn("absolute left-0 w-full flex justify-center pointer-events-none bottom-[5%]");

  const lancePath =
    "M55.58,3 C53.84,-1.01 48.16,-1.01 46.42,3 C46.42,3 14.87,75.48 14.87,75.48 C5.68,84.70 0,97.42 0,111.47 C0,139.64 22.83,162.47 51,162.47 C79.17,162.47 102,139.64 102,111.47 C102,97.42 96.32,84.70 87.13,75.48 C87.13,75.48 55.58,3 55.58,3 Z";

  if (totalSegments === 0) {
    return (
      <div className="w-full h-64 flex items-center justify-center bg-gray-100 rounded-xl">
        <div className="text-gray-400 text-sm">No rewards configured</div>
      </div>
    );
  }

  return (
    <div className={cn("w-full flex flex-col items-center justify-center font-inter py-8 px-4 min-w-[300px]")}>
      <div
        className={containerClass}
        style={{
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.4)",
          borderColor: buttonColor + "80",
          width: isPreview ? "400px" : undefined,
        }}
      >
        {/* Title */}
        <div className="absolute top-6 z-10 text-center w-full px-4">
          <h2 className="font-black uppercase italic text-[#222] tracking-tighter drop-shadow-sm text-2xl sm:text-3xl md:text-4xl">
            ROUE DE LA <span style={{ color: buttonColor }}>FORTUNE</span>
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 mt-1 font-medium">Click the marker to spin!</p>
        </div>

        {/* --- LAYER 1: SPINNING SEGMENTS --- */}
        <div className={wheelWrapperClass} style={{ zIndex: 0 }}>
          <div className="relative w-full aspect-square">
            <svg
              viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
              className="w-full h-full"
              preserveAspectRatio="xMidYMid meet"
            >
              {/* Border Circle */}
              <circle
                cx={center}
                cy={center}
                r={borderRad}
                fill="none"
                stroke={buttonColor}
                strokeWidth="10"
                strokeDasharray="25 25"
                strokeLinecap="round"
                className="opacity-90"
              />
              <g
                ref={wheelRef}
                style={{
                  transform: `rotate(${rotation}deg)`,
                  transformOrigin: `${center}px ${center}px`,
                  transition: isSpinning ? "transform 4s cubic-bezier(0.15, 0, 0.15, 1)" : "none",
                }}
              >
                {segments.map((segment) => {
                  // Convert to radians for geometry calc
                  const startAngleRad = segment.startAngle * (Math.PI / 180);
                  const endAngleRad = segment.endAngle * (Math.PI / 180);
                  const largeArcFlag = segment.angle > 180 ? 1 : 0;
                  const x1 = center + wheelRadius * Math.cos(startAngleRad);
                  const y1 = center + wheelRadius * Math.sin(startAngleRad);
                  const x2 = center + wheelRadius * Math.cos(endAngleRad);
                  const y2 = center + wheelRadius * Math.sin(endAngleRad);
                  const pathData = `M ${center} ${center} L ${x1} ${y1} A ${wheelRadius} ${wheelRadius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;

                  return (
                    <g key={segment.id}>
                      <path d={pathData} fill={segment.color} stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>
        </div>

        {/* --- LAYER 3: SPINNING TEXT --- */}
        <div className={wheelWrapperClass} style={{ zIndex: 10 }}>
          <div className="relative w-full aspect-square">
            <svg
              viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
              className="w-full h-full"
              preserveAspectRatio="xMidYMid meet"
            >
              <g
                style={{
                  transform: `rotate(${rotation}deg)`,
                  transformOrigin: `${center}px ${center}px`,
                  transition: isSpinning ? "transform 4s cubic-bezier(0.15, 0, 0.15, 1)" : "none",
                }}
              >
                {segments.map((segment) => {
                  const midAngle = (segment.startAngle + segment.endAngle) / 2;

                  return (
                    <g key={segment.id}>
                      <foreignObject
                        x={center}
                        y={center}
                        width="140"
                        height="40"
                        style={{
                          transform: `rotate(${midAngle}deg) translate(${textTranslateX}, -20px)`,
                          transformOrigin: `${center}px ${center}px`,
                          pointerEvents: "none",
                        }}
                      >
                        <div
                          className="flex items-center justify-start gap-2 w-full h-full pl-1"
                          style={{ color: segment.textColor }}
                        >
                          <span className="shrink-0">{renderIcon(segment.title, "w-4 h-4")}</span>
                          <span className="font-bold uppercase tracking-wide leading-none whitespace-nowrap overflow-hidden text-ellipsis text-[10px] sm:text-[12px]">
                            {segment.title}
                          </span>
                        </div>
                      </foreignObject>
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>
        </div>

        {/* --- LAYER 2: STATIC WINNING PANEL --- */}
        <div className={centerBottomWrapperClass} style={{ zIndex: 20 }}>
          <svg viewBox="0 -150 350 295" className="h-auto w-[60%]" style={{ overflow: "visible" }}>
            <defs>
              <clipPath id={clipPathId}>
                <path d={fixedBlueHighlightPath} />
              </clipPath>
            </defs>
            {/* This is the fixed wedge that stays at the top (visually bottom in this layout) */}
            <path
              d={fixedBlueHighlightPath}
              fill={buttonColor} // Uses dashboard button color for consistency
              fillOpacity="1"
              stroke="white"
              strokeWidth="5"
              strokeLinejoin="round"
              style={{ filter: `drop-shadow(0px 0px 8px ${buttonColor}B3)` }}
            />
            <g clipPath={`url(#${clipPathId})`}>
              <foreignObject
                x={H_CENTER_X - 50}
                y={-180}
                width="100"
                height="160"
                style={{ transformOrigin: `${H_CENTER_X}px 0px` }}
              >
                <div className="w-full h-full flex flex-col items-center justify-start pt-4">
                  {/* Dynamic winning text inside the wedge */}
                  <div
                    className="flex items-center gap-2"
                    style={{ writingMode: "vertical-rl", textOrientation: "mixed", transform: "rotate(180deg)" }}
                  >
                    <span className="text-white/90 rotate-90 mb-1">{renderIcon(currentIndicatedTitle, "w-4 h-4")}</span>
                    <span
                      className="text-white font-black uppercase tracking-widest whitespace-nowrap text-[12px] sm:text-[14px]"
                      style={{ textShadow: "0 1px 2px rgba(0,0,0,0.3)" }}
                    >
                      {currentIndicatedTitle}
                    </span>
                  </div>
                </div>
              </foreignObject>
            </g>
          </svg>
        </div>

        {/* --- LAYER 4: LANCE BUTTON --- */}
        <div
          onClick={handleSpin}
          className={cn(centerBottomWrapperClass, "z-30 transition-transform duration-100 ease-out", {
            "active:scale-95 hover:scale-105 cursor-pointer": !isSpinning && !hasSpun,
            "opacity-50 cursor-not-allowed": isSpinning || hasSpun,
          })}
          style={{ pointerEvents: isSpinning || hasSpun || isPreview ? "none" : "auto" }}
        >
          <svg viewBox="0 0 102 163" className="drop-shadow-xl h-auto w-[18%]" style={{ overflow: "visible" }}>
            <defs>
              <filter
                id="filter_lance_soft"
                x="0"
                y="0"
                width="110"
                height="170"
                filterUnits="userSpaceOnUse"
                colorInterpolationFilters="sRGB"
              >
                <feFlood floodOpacity="0" result="BackgroundImageFix" />
                <feColorMatrix
                  in="SourceAlpha"
                  type="matrix"
                  values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
                  result="hardAlpha"
                />
                <feOffset dy="4" />
                <feGaussianBlur stdDeviation="3" />
                <feComposite in2="hardAlpha" operator="out" />
                <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0" />
                <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow" />
                <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow" result="shape" />
              </filter>
            </defs>
            <g filter="url(#filter_lance_soft)">
              <path fillRule="evenodd" clipRule="evenodd" d={lancePath} fill="#FAFAFA" />
            </g>

            {/* Inner Circle of the Button */}
            <g transform="translate(10, 70.47)">
              <path
                d="M82,41 C82,63.63 63.64,82 41,82 C18.36,82 0,63.63 0,41 C0,18.36 18.36,0 41,0 C63.64,0 82,18.36 82,41 Z"
                fill={isSpinning || hasSpun ? "#808080" : buttonColor}
                className="transition-colors duration-300"
              />
            </g>

            <g transform="translate(10, 100.47)">
              <path
                fill="#FFFFFF"
                d="M65.94,14.66 C65.94,14.66 72.80,14.66 72.80,14.66 C72.80,14.66 72.80,17 72.80,17 C72.80,17 63.04,17 63.04,17 C63.04,17 63.04,4.40 63.04,4.40 C63.04,4.40 72.56,4.40 72.56,4.40 C72.56,4.40 72.56,6.74 72.56,6.74 C72.56,6.74 65.94,6.74 65.94,6.74 C65.94,6.74 65.94,14.66 65.94,14.66z M65.72,9.48 C65.72,9.48 71.79,9.48 71.79,9.48 C71.79,9.48 71.79,11.74 71.79,11.74 C71.79,11.74 65.72,11.74 65.72,11.74 C65.72,11.74 65.72,9.48 65.72,9.48z M55.69,17.22 C54.72,17.22 53.81,17.06 52.97,16.75 C52.14,16.43 51.42,15.97 50.81,15.38 C50.20,14.79 49.72,14.10 49.37,13.31 C49.03,12.52 48.87,11.65 48.87,10.70 C48.87,9.75 49.03,8.88 49.37,8.09 C49.72,7.30 50.20,6.61 50.81,6.02 C51.43,5.43 52.16,4.98 52.99,4.67 C53.82,4.35 54.73,4.18 55.71,4.18 C56.80,4.18 57.78,4.38 58.66,4.76 C59.55,5.13 60.29,5.69 60.89,6.42 C60.89,6.42 59.02,8.14 59.02,8.14 C58.59,7.65 58.11,7.29 57.58,7.05 C57.05,6.80 56.47,6.67 55.85,6.67 C55.26,6.67 54.72,6.77 54.23,6.96 C53.74,7.15 53.32,7.42 52.96,7.78 C52.60,8.14 52.31,8.57 52.11,9.06 C51.92,9.55 51.82,10.10 51.82,10.70 C51.82,11.30 51.92,11.85 52.11,12.34 C52.31,12.83 52.60,13.26 52.96,13.62 C53.32,13.98 53.74,14.25 54.23,14.44 C54.72,14.63 55.26,14.73 55.85,14.73 C56.47,14.73 57.05,14.61 57.58,14.37 C58.11,14.12 58.59,13.74 59.02,13.24 C59.02,13.24 60.89,14.97 60.89,14.97 C60.29,15.70 59.55,16.26 58.66,16.64 C57.78,17.02 56.79,17.22 55.69,17.22z M34.94,17 C34.94,17 34.94,4.40 34.94,4.40 C34.94,4.40 37.36,4.40 37.36,4.40 C37.36,4.40 44.79,13.47 44.79,13.47 C44.79,13.47 43.62,13.47 43.62,13.47 C43.62,13.47 43.62,4.40 43.62,4.40 C43.62,4.40 46.5,4.40 46.5,4.40 C46.5,4.40 46.5,17 46.5,17 C46.5,17 44.11,17 44.11,17 C44.11,17 36.65,7.93 36.65,7.93 C36.65,7.93 37.82,7.93 37.82,7.93 C37.82,7.93 37.82,17 37.82,17 C37.82,17 34.94,17 34.94,17 C34.94,17 34.94,17 34.94,17z M22.13,14.30 C22.13,14.30 22.91,12.09 22.91,12.09 C22.91,12.09 29.39,12.09 29.39,12.09 C29.39,12.09 30.18,14.30 30.18,14.30 C30.18,14.30 22.13,14.30 22.13,14.30z M19.33,17 C19.33,17 24.94,4.40 24.94,4.40 C24.94,4.40 27.82,4.40 27.82,4.40 C27.82,4.40 33.46,17 33.46,17 C33.46,17 30.40,17 30.40,17 C30.40,17 25.79,5.88 25.79,5.88 C25.79,5.88 26.94,5.88 26.94,5.88 C26.94,5.88 22.31,17 22.31,17 C22.31,17 19.33,17 19.33,17z M9.87,17 C9.87,17 9.87,4.40 9.87,4.40 C9.87,4.40 12.79,4.40 12.79,4.40 C12.79,4.40 12.79,14.62 12.79,14.62 C12.79,14.62 19.10,14.62 19.10,14.62 C19.10,14.62 19.10,17 19.10,17 C19.10,17 9.87,17 9.87,17z"
              />
            </g>
          </svg>
        </div>

        {/* --- RESULTS DISPLAY --- */}
        <div
          className={cn(
            "absolute bottom-0 w-full p-4 bg-white/90 backdrop-blur-sm border-t border-opacity-50 transition-all duration-500 shadow-inner",
            isSpinning || hasSpun ? "h-1/4 sm:h-1/5" : "h-0",
          )}
          style={{ zIndex: 40, height: isSpinning || hasSpun ? "25%" : "0", borderColor: buttonColor }}
        >
          <div className="flex flex-col items-center justify-center h-full">
            <div className="text-center w-full">
              <h3
                className={cn(
                  "text-2xl sm:text-3xl font-black uppercase transition-all duration-100",
                  isSpinning ? "scale-100" : "text-green-600 scale-110",
                )}
                style={{ color: isSpinning ? buttonColor : undefined }}
              >
                {currentIndicatedTitle}
              </h3>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const App = () => {
  // --- MOCK REWARDS (mirrors dashboard items) ---
  const rewards: GameReward[] = [
    { id: "1", title: "5 Stars", probability: 20, color: "hsl(var(--primary))", description: "" },
    { id: "2", title: "Discount", probability: 20, color: "hsl(var(--secondary))", description: "" },
    { id: "3", title: "Freebie", probability: 20, color: "hsl(var(--accent))", description: "" },
    { id: "4", title: "Voucher", probability: 20, color: "hsl(var(--muted))", description: "" },
    { id: "5", title: "Jackpot", probability: 10, color: "hsl(var(--chart-1))", description: "" },
    { id: "6", title: "Bonus", probability: 10, color: "hsl(var(--chart-2))", description: "" },
  ];

  const [lastReward, setLastReward] = useState<GameReward | null>(null);

  const handleRewardSelection = (reward: GameReward) => {
    setLastReward(reward);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <h1 className="text-4xl font-extrabold text-center mb-10 text-gray-800">
        The <span className="text-[#3b64ff]">Responsive</span> Fortune Wheel Demo
      </h1>

      <SpinWheel rewards={rewards} onRewardSelected={handleRewardSelection} isPreview={false} buttonColor="#3b64ff" />

      <div className="mt-8 p-4 bg-white rounded-xl shadow-lg w-full max-w-sm border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-700 mb-2">Game Status</h2>
        {lastReward ? (
          <p className="text-green-700 font-bold">Last prize won: {lastReward.title}</p>
        ) : (
          <p className="text-gray-500 italic">Spin the wheel to win a prize!</p>
        )}
        <p className="text-xs text-gray-500 mt-2">
          Note: The wheel is designed to only allow one spin per session in this demo (controlled by `hasSpun` state).
          Refresh to play again.
        </p>
      </div>
    </div>
  );
};

export default SpinWheel;
export { App as SpinWheelDemo };
