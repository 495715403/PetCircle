export interface User {
  id: number;
  nickname: string;
  avatar_url?: string;
  avatarUrl?: string;
  gender?: string;
  address?: string;
  phone?: string;
  email?: string;
  addressVisibility?: string;
  phoneVisibility?: string;
  isSeller: boolean;
  shop_address?: string;
  shop_phone?: string;
  shop_email?: string;
}

export interface AuthResult {
  token: string;
  user: User;
  isNewUser: boolean;
}

export interface Pet {
  id: number;
  name: string;
  species: string;
  breed?: string;
  gender?: string;
  birthday?: string;
  avatar_url?: string;
  images: string[];
  video_url?: string;
  appearance?: string;
  habits?: string;
  hobbies?: string;
  isOwner: boolean;
  isFriend: boolean;
  owner?: { id: number; phone?: string; address?: string };
  sale_status?: string;
  price?: number;
}

export interface Diary {
  id: number;
  pet_id: number;
  content: string;
  images: string[];
  video_url?: string;
  mood?: string;
  diary_date: string;
  is_private: boolean;
  created_by?: number;
}

export interface HealthRecord {
  id: number;
  pet_id: number;
  record_type: string;
  value: number;
  unit: string;
  note?: string;
  images: string[];
  record_date: string;
}

export interface HealthSummary {
  latest: Record<string, HealthRecord | null>;
  weightTrend: { date: string; value: number }[];
  heightTrend: { date: string; value: number }[];
  vaccineTimeline: HealthRecord[];
  dewormingTimeline: HealthRecord[];
  medicalTimeline: HealthRecord[];
}

export interface Breed {
  name: string;
  keywords: string[];
  category: string;
  emoji: string;
  size: string;
  coat: string;
  personality: string;
  lifespan: string;
  difficulty: string;
  recommend: string;
  desc: string;
}

export interface APIResponse<T> {
  code: number;
  data?: T;
  message?: string;
}
