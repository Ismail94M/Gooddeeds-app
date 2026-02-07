export interface Category {
  id: string;
  label: string;
  emoji: string;
  icon: string;
  color: string;
}

export interface User {
  user_id: string;
  display_name: string;
  masked_id: string;
  total_points: number;
  deeds_given: number;
  deeds_received: number;
  points_as_giver: number;
  points_as_receiver: number;
  badges: string[];
  qr_code: string;
  created_at: string;
}

export interface DeedFeedItem {
  deed_id: string;
  giver_masked_id: string;
  giver_display_name: string;
  receiver_masked_id: string;
  receiver_display_name: string;
  category: Category;
  description: string;
  giver_points: number;
  receiver_points: number;
  timestamp: string;
}

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  masked_id: string;
  display_name: string;
  total_points: number;
  badge: { min: number; label: string; emoji: string; color: string } | null;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
  hasMore?: boolean;
}

export interface StatsData {
  total_deeds: number;
  total_users: number;
  total_points: number;
}

export interface DeedsOverTimeData {
  date: string;
  deeds: number;
  points: number;
}

export interface CategoryBreakdownData {
  category: Category;
  count: number;
  total_points: number;
}

export interface TopContributor {
  rank: number;
  masked_id: string;
  display_name: string;
  total_points: number;
  deeds_given: number;
  deeds_received: number;
}

export interface PointsDistributionData {
  range: string;
  count: number;
}
