export interface User {
  user_id: string;
  channel_id: string | null;
  username: string;
  email?: string;
  avatar_url?: string | null;
}

export interface Channel {
  channel_id: string;
  channel_name: string;
  channel_description: string;
  total_videos: number;
  total_subscribers: number;
  video_ids: Array<string | number>;
  subscriber_ids?: Array<string | number>;
}
