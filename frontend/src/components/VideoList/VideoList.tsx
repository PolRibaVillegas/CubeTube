import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import type { Video } from '../../types/video';

type Props = {
  videos: Video[];
  isLoading?: boolean;
  error?: string | null;
  onVideoSelect?: (video: Video) => void;
  searchQuery?: string;
  onSearchQueryChange?: (query: string) => void;
  onSearchSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  isSearchActive?: boolean;
};

const INITIAL_VIDEO_COUNT = 6;
const ADDITIONAL_VIDEO_COUNT = 18;

export function VideoList({
  videos,
  isLoading = false,
  error = null,
  onVideoSelect,
  searchQuery,
  onSearchQueryChange,
  onSearchSubmit,
  isSearchActive = false,
}: Props) {
  const [visibleCount, setVisibleCount] = useState(INITIAL_VIDEO_COUNT);

  const sortedVideos = useMemo(() => [...videos].sort((first, second) => second.views - first.views), [videos]);
  const visibleVideos = isSearchActive ? sortedVideos : sortedVideos.slice(0, visibleCount);

  return (
    <section aria-labelledby="video-list-title">
      <h2 id="video-list-title">Videos</h2>
      {onSearchSubmit && onSearchQueryChange && (
        <form onSubmit={onSearchSubmit}>
          <label htmlFor="video-search">Buscar vídeos</label>
          <input
            id="video-search"
            type="search"
            value={searchQuery ?? ''}
            onChange={(event) => onSearchQueryChange(event.target.value)}
            placeholder="Buscar por título"
          />
          <button type="submit">Buscar</button>
        </form>
      )}
      {isLoading && <p role="status">Cargando vídeos...</p>}
      {!isLoading && error && <p role="alert">{error}</p>}
      {!isLoading && !error && videos.length === 0 && (
        <p role="status">{isSearchActive ? 'No se encontraron vídeos.' : 'No hay videos disponibles.'}</p>
      )}
      {!isLoading && !error && visibleVideos.length > 0 && (
        <>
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
                    {video.thumbnailUrl ? (
                      <img
                        src={video.thumbnailUrl}
                        alt={`Miniatura de ${video.title}`}
                        className="video-card-thumbnail"
                      />
                    ) : (
                      <video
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
                    )}
                    <h3>{video.title}</h3>
                  </button>
                </article>
              </li>
            ))}
          </ul>
          {!isSearchActive && visibleVideos.length < sortedVideos.length && (
            <button type="button" onClick={() => setVisibleCount((count) => count + ADDITIONAL_VIDEO_COUNT)}>
              View more
            </button>
          )}
        </>
      )}
    </section>
  );
}
