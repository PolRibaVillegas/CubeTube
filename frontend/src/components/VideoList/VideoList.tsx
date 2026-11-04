import { useMemo, useState } from 'react';
import { useVideoStore } from '../../hooks/useVideoStore';
import type { Video } from '../../types/video';

type Props = {
  videos?: Video[];
  isLoading?: boolean;
  error?: string | null;
  onVideoSelect?: (video: Video) => void;
};

export function VideoList({
  videos: videosFromProps,
  isLoading: isLoadingFromProps,
  error: errorFromProps,
  onVideoSelect,
}: Props) {
const INITIAL_VIDEO_COUNT = 6;
const ADDITIONAL_VIDEO_COUNT = 18;

export function VideoList({ videos: videosFromProps, isLoading: isLoadingFromProps, error: errorFromProps }: Props) {
  const store = useVideoStore();
  const videos = videosFromProps ?? store.videos;
  const isLoading = isLoadingFromProps ?? store.isLoading;
  const error = errorFromProps ?? store.error;
  const [searchTerm, setSearchTerm] = useState('');
  const [visibleCount, setVisibleCount] = useState(INITIAL_VIDEO_COUNT);
  const normalizedSearchTerm = searchTerm.trim().toLocaleLowerCase();
  const sortedVideos = useMemo(() => [...videos].sort((first, second) => second.views - first.views), [videos]);
  const visibleVideos = useMemo(() => {
    if (normalizedSearchTerm) {
      return sortedVideos.filter((video) => video.title.toLocaleLowerCase().includes(normalizedSearchTerm));
    }

    return sortedVideos.slice(0, visibleCount);
  }, [normalizedSearchTerm, sortedVideos, visibleCount]);

  return (
    <section aria-labelledby="video-list-title">
      <h2 id="video-list-title">Videos</h2>
      <label htmlFor="video-search">Buscar videos</label>
      <input
        id="video-search"
        type="search"
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
        placeholder="Buscar por título"
      />
      {isLoading && <p role="status">Cargando videos...</p>}
      {!isLoading && error && <p role="alert">{error}</p>}
      {!isLoading && !error && videos.length === 0 && <p>No hay videos disponibles.</p>}
      {!isLoading && !error && videos.length > 0 && visibleVideos.length === 0 && (
        <p role="status">No se encontraron videos.</p>
      )}
      {!isLoading && !error && visibleVideos.length > 0 && (
        <ul className="video-list">
          {visibleVideos.map((video) => (
            <li key={video.id}>
              <article className="video-card">
                <button
                  type="button"
                  className="video-card-button"
                  onClick={() => onVideoSelect?.(video)}
                  aria-label={`Ver ${video.title}`}
                >
                  <video preload="metadata" src={video.url} aria-label={`Reproducir ${video.title}`} />
                  <h3>{video.title}</h3>
                </button>
              </article>
            </li>
          ))}
        </ul>
        <>
          <ul className="video-list">
            {visibleVideos.map((video) => (
              <li key={video.id}>
                <article className="video-card">
                  <video
                    controls
                    muted
                    playsInline
                    preload="metadata"
                    src={video.url}
                    aria-label={`Reproducir ${video.title}`}
                    onMouseEnter={(event) => {
                      const preview = event.currentTarget;
                      preview.muted = true;
                      void preview.play().catch(() => undefined);
                    }}
                    onMouseLeave={(event) => {
                      const preview = event.currentTarget;
                      preview.pause();
                      preview.currentTime = 0;
                    }}
                  />
                  <h3>{video.title}</h3>
                </article>
              </li>
            ))}
          </ul>
          {!normalizedSearchTerm && visibleVideos.length < sortedVideos.length && (
            <button type="button" onClick={() => setVisibleCount((count) => count + ADDITIONAL_VIDEO_COUNT)}>
              View more
            </button>
          )}
        </>
      )}
    </section>
  );
}
