import { useEffect, useState } from 'react';
import { getEnv } from '../utils/Env';
import type { Video } from '../types/video';

export type BackendVideo = Omit<Video, 'id'> & {
  id?: string | number;
  video_id?: string | number;
};

export function normalizeVideo(video: BackendVideo): Video {
  const mediaBaseUrl = getEnv().MEDIA_BASE_URL;
  const url = video.url.startsWith('/media/')
    ? `${mediaBaseUrl}/${video.url.slice('/media/'.length)}`
    : video.url;

  return {
    id: String(video.id ?? video.video_id),
    title: video.title,
    description: video.description,
    url,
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
