import { Star } from "lucide-react";

interface ModernStarRatingProps {
  selectedRating: number | null;
  hoveredRating: number | null;
  onSelect: (rating: number) => void;
  onHover: (rating: number | null) => void;
  color?: string;
  thickness?: 'thin' | 'normal' | 'thick';
}

const strokeWidthMap = {
  thin: 1,
  normal: 2,
  thick: 3,
};

export const ModernStarRating = ({ 
  selectedRating, 
  hoveredRating, 
  onSelect, 
  onHover, 
  color = "#FF6B35",
  thickness = "normal" 
}: ModernStarRatingProps) => {
  const currentRating = hoveredRating || selectedRating || 0;

  return (
    <div className="flex items-center justify-center gap-3">
      {[1, 2, 3, 4, 5].map((star) => {
        const isActive = star <= currentRating;
        const isHovered = star === hoveredRating;

        return (
          <button
            key={star}
            onClick={() => onSelect(star)}
            onMouseEnter={() => onHover(star)}
            onMouseLeave={() => onHover(null)}
            className="group relative transition-all duration-300 ease-out"
            style={{
              transform: isHovered ? 'scale(1.2) rotate(10deg)' : isActive ? 'scale(1.1)' : 'scale(1)',
            }}
          >
            <div className="relative">
              {/* Glow effect */}
              {isActive && (
                <div 
                  className="absolute inset-0 blur-xl transition-opacity duration-300"
                  style={{
                    backgroundColor: color,
                    opacity: isHovered ? 0.6 : 0.3,
                  }}
                />
              )}
              
              {/* Star icon */}
              <Star
                className="w-14 h-14 transition-all duration-300 relative z-10"
                fill={isActive ? color : "transparent"}
                stroke={color}
                strokeWidth={strokeWidthMap[thickness]}
                style={{
                  filter: isActive ? `drop-shadow(0 4px 8px ${color}40)` : 'none',
                }}
              />
            </div>

            {/* Sparkle animation on hover */}
            {isHovered && (
              <div className="absolute inset-0 pointer-events-none">
                <div 
                  className="absolute w-1 h-1 rounded-full animate-ping"
                  style={{ 
                    backgroundColor: color,
                    top: '10%',
                    right: '10%',
                  }}
                />
                <div 
                  className="absolute w-1 h-1 rounded-full animate-ping delay-75"
                  style={{ 
                    backgroundColor: color,
                    bottom: '15%',
                    left: '15%',
                  }}
                />
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
};
