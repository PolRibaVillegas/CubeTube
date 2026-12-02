import { useEffect, useState } from 'react';
import { VideoAnalyticsDashboard } from '../components/VideoAnalyticsDashboard/VideoAnalyticsDashboard';
import type { VideoStatistics } from '../types/videoAnalytics';
import { getEnv } from '../utils/Env';

type Props = {
  videoId: string;
  onBack: () => void;
};

function mapVideoStatistics(data: Partial<VideoStatistics> | null, videoId: string): VideoStatistics {
  const legacyViewCounts = data?.legacy_view_counts_by_date;
  return {
    video_id: data?.video_id ?? videoId,
    title: data?.title ?? '',
    description: data?.description ?? '',
    url: data?.url ?? '',
    thumbnail_url: data?.thumbnail_url ?? null,
    duration: data?.duration ?? 0,
    views: data?.views ?? 0,
    likes: data?.likes ?? 0,
    view_dates: Array.isArray(data?.view_dates)
      ? data.view_dates.filter((date): date is string => typeof date === 'string')
      : [],
    legacy_view_counts_by_date:
      legacyViewCounts && typeof legacyViewCounts === 'object' && !Array.isArray(legacyViewCounts)
        ? legacyViewCounts
        : {},
    legacy_view_dates_backfilled: data?.legacy_view_dates_backfilled ?? false,
  };
}

export function VideoAnalytics({ videoId, onBack }: Props) {
  const [stats, setStats] = useState<VideoStatistics | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setStats(null);
    setError(null);

    fetch(`${getEnv().API_BASE_URL}/videos/${encodeURIComponent(videoId)}/statistics`, {
      method: 'GET',
      credentials: 'include',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error('No se han podido cargar las estadísticas.');
        const data: Partial<VideoStatistics> | null = await response.json();
        if (active) setStats(mapVideoStatistics(data, videoId));
      })
      .catch((loadError: unknown) => {
        if (loadError instanceof Error && loadError.name === 'AbortError') return;
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'No se han podido cargar las estadísticas.');
        }
      });

    return () => {
      active = false;
      controller.abort();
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
