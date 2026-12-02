export interface VideoStatistics {
  video_id: string;
  title: string;
  description?: string;
  url?: string;
  thumbnail_url?: string | null;
  description: string;
  duration: number;
  views: number;
  likes: number;
  view_dates: string[];
  legacy_view_counts_by_date?: Record<string, number>;
  legacy_view_dates_backfilled?: boolean;
}
