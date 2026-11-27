export interface Skill {
  id: number;
  name: string;
  description?: string;
  category: string;
}

export interface UserSkill {
  id: number;
  skill: Skill;
  type: 'OFFER' | 'WANT';
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  description?: string | null;
}

export interface User {
  id: number;
  username: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  bio?: string | null;
  location?: string | null;
  profileImage?: string | null;
  createdAt?: string;
  offers?: UserSkill[];
  wants?: UserSkill[];
  averageRating?: number | null;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  user: User;
}

export interface Match {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  profileImage: string | null;
  offeredSkills: Skill[];
  wantedSkills: Skill[];
  compatibilityPercentage: number;
  reason: string;
}

export interface Exchange {
  id: number;
  requester: User;
  receiver: User;
  offeredSkill: Skill;
  requestedSkill: Skill;
  message?: string | null;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'COMPLETED' | 'CANCELLED';
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: number;
  exchangeId: number;
  reviewer: User;
  reviewedUser: User;
  rating: number;
  comment?: string | null;
  createdAt: string;
}
