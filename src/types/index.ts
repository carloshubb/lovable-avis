export type StarActionType = "message" | "form";

export interface StarConfig {
  id: number;
  action: StarActionType;
  message?: string;
  buttonText?: string;
  redirectLink?: string;
  formFields?: string[];
}

export interface GameReward {
  id: string;
  title: string;
  probability: number;
  description: string;
  color: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  description: string;
  avatar?: string;
  stars: StarConfig[];
  gameRewards: GameReward[];
  onboardingComplete: boolean;
}

export interface Review {
  id: string;
  userId: string;
  visitorName: string;
  rating: number;
  message: string;
  formData?: Record<string, string>;
  createdAt: string;
}
