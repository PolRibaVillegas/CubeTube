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
  const store = useVideoStore();
  const videos = videosFromProps ?? store.videos;
  const isLoading = isLoadingFromProps ?? store.isLoading;
  const error = errorFromProps ?? store.error;
  const [searchTerm, setSearchTerm] = useState('');
  const normalizedSearchTerm = searchTerm.trim().toLocaleLowerCase();
  const visibleVideos = useMemo(() => {
    const sortedVideos = [...videos].sort((first, second) => second.views - first.views);
    const matchingVideos = normalizedSearchTerm
      ? sortedVideos.filter((video) => video.title.toLocaleLowerCase().includes(normalizedSearchTerm))
      : sortedVideos.slice(0, 6);

    return matchingVideos;
  }, [videos, normalizedSearchTerm]);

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
      )}
    </section>
  );
}
