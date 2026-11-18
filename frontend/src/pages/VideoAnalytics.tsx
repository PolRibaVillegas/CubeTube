import { useEffect, useState } from 'react';
import { VideoAnalyticsDashboard } from '../components/VideoAnalyticsDashboard/VideoAnalyticsDashboard';
import { getEnv } from '../utils/Env';

type Props = {
  videoId: string;
  onBack: () => void;
};

type VideoStatistics = {
  video_id: string;
  title: string;
  description: string;
  duration: number;
  views: number;
  likes: number;
};

export function VideoAnalytics({ videoId, onBack }: Props) {
  const [stats, setStats] = useState<VideoStatistics | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    fetch(`${getEnv().API_BASE_URL}/videos/${encodeURIComponent(videoId)}/statistics`, {
      method: 'GET',
      credentials: 'include',
      headers: { Accept: 'application/json' },
    })
      .then(async (response) => {
        if (!response.ok) throw new Error('No se han podido cargar las estadísticas.');
        const data: VideoStatistics = await response.json();
        if (active) setStats(data);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'No se han podido cargar las estadísticas.');
        }
      });

    return () => {
      active = false;
    };
  }, [videoId]);

  return (
    <main className="video-analytics-page">
      <button type="button" className="back-button" onClick={onBack}>
        ← Volver a vídeos
      </button>
      {error && <p role="alert">{error}</p>}
      {!error && !stats && <p role="status">Cargando estadísticas...</p>}
      {stats && <VideoAnalyticsDashboard stats={stats} />}
    </main>
  );
}
