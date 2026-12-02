export interface VideoStatistics {
  video_id: string;
  title: string;
  description: string;
  duration: number;
  views: number;
  likes: number;
  view_dates: Array<string | [number, number, number]>;
  legacy_view_counts_by_date?: Record<string, number>;
  legacy_view_dates_backfilled?: boolean;
}
