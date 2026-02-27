import { useState } from "react";

interface EmojiRatingProps {
  selectedRating: number | null;
  hoveredRating: number | null;
  onSelect: (rating: number) => void;
  onHover: (rating: number | null) => void;
  color?: string;
}

const emojiData = [
  { emoji: "😢", label: "Terrible", color: "#ef4444" },
  { emoji: "😟", label: "Bad", color: "#f97316" },
  { emoji: "😐", label: "Okay", color: "#eab308" },
  { emoji: "😊", label: "Good", color: "#22c55e" },
  { emoji: "😍", label: "Amazing", color: "#10b981" },
];

export const EmojiRating = ({ selectedRating, hoveredRating, onSelect, onHover, color }: EmojiRatingProps) => {
  return (
    <div className="flex items-center justify-center gap-4">
      {emojiData.map((item, index) => {
        const rating = index + 1;
        const isActive = selectedRating === rating;
        const isHovered = hoveredRating === rating;
        const shouldHighlight = isActive || isHovered;

        return (
          <button
            key={rating}
            onClick={() => onSelect(rating)}
            onMouseEnter={() => onHover(rating)}
            onMouseLeave={() => onHover(null)}
            className="flex flex-col items-center gap-2 group transition-all duration-300"
            style={{
              transform: shouldHighlight ? 'scale(1.15)' : 'scale(1)',
            }}
          >
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center text-4xl transition-all duration-300 border-4"
              style={{
                backgroundColor: shouldHighlight ? (color || item.color) : 'transparent',
                borderColor: shouldHighlight ? (color || item.color) : '#e5e7eb',
                boxShadow: shouldHighlight ? `0 8px 20px -4px ${color || item.color}40` : 'none',
              }}
            >
              {item.emoji}
            </div>
            <span
              className="text-sm font-medium transition-all duration-300"
              style={{
                color: shouldHighlight ? (color || item.color) : '#6b7280',
                fontWeight: shouldHighlight ? 600 : 400,
              }}
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </div>
  );
};
