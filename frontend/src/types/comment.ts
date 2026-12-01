export interface Comment {
  comment_id: number;
  user_id: number;
  father_comment_id: number;
  likes: number;
  textt: string;
  author?: string;
  timestamp?: number;
  avatar_url?: string | null;
  liked_by_current_user?: boolean;
}
