export type ListingCategory =
  | '전공서적'
  | '실습기자재/노트북'
  | '자취용품'
  | '학과과잠/굿즈';

export type ListingStatus = '판매중' | '예약중' | '거래완료';

export interface Listing {
  id: string;
  title: string;
  price_krw: number;
  original_price_krw: number | null;
  category: ListingCategory | string;
  condition_grade: string;
  description: string;
  seller_name: string;
  seller_major_year: string;
  manner_score: number;
  campus_zone: string;
  urgency_badge: string | null;
  is_free_period_now: boolean;
  only_free_period_alert: boolean;
  status: ListingStatus | string;
  likes_count: number;
  chats_count: number;
  views_count: number;
  image_url: string;
  image_urls: string[];
  created_at: string;
  // Optional client-only flag when showing fallback items before DB rows exist
  _isLocalSeed?: boolean;
}

export interface ChatMessage {
  id: string;
  listing_id: string;
  sender_name: string;
  sender_role: 'seller' | 'buyer' | 'system' | string;
  content: string;
  is_appointment_confirmed: boolean;
  appointment_time: string | null;
  appointment_place: string | null;
  created_at: string;
}

export interface UserSession {
  nickname: string;
  studentId: string;
  majorYear: string;
  email: string;
  avatarUrl: string;
  mannerScore: number;
  favoriteZone: string;
  isFreePeriodNow: boolean;
  verified: boolean;
}

export type MainTab = 'market' | 'category' | 'talk' | 'messages' | 'profile';

export type ActiveScreen =
  | { type: 'onboarding' }
  | { type: 'main'; tab: MainTab }
  | { type: 'detail'; listingId: string }
  | { type: 'create' }
  | { type: 'chat'; listingId: string };
