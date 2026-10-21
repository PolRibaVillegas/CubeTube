import { useEffect, useState } from 'react';
import { getEnv } from '../utils/Env';
import type { Video } from '../types/video';

type BackendVideo = Omit<Video, 'id'> & {
  id?: string | number;
  video_id?: string | number;
};

function normalizeVideo(video: BackendVideo): Video {
  return {
    id: String(video.id ?? video.video_id),
    title: video.title,
    description: video.description,
    url: video.url,
    duration: video.duration,
    views: video.views,
    likes: video.likes,
  };
}

export function useVideoStore() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadVideos = async () => {
      try {
        const response = await fetch(`${getEnv().API_BASE_URL}/videos`);

        if (!response.ok) {
          throw new Error('No se han podido cargar los videos.');
        }

        const data: BackendVideo[] = await response.json();
        setVideos(data.map(normalizeVideo));
      } catch (loadError: unknown) {
        setError(loadError instanceof Error ? loadError.message : 'No se han podido cargar los videos.');
      } finally {
        setIsLoading(false);
      }
    };

    void loadVideos();
  }, []);

  return { videos, isLoading, error };
}
