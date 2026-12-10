import { useEffect, useMemo, useState } from 'react';
import { getEnv } from '../../utils/Env';
import { normalizeVideo } from '../../store/useVideoStore';
import type { BackendVideo } from '../../store/useVideoStore';
import type { Video } from '../../types/video';

type Props = {
  videos?: Video[];
  isLoading?: boolean;
  error?: string | null;
  onVideoSelect?: (video: Video) => void;
};

const INITIAL_VIDEO_COUNT = 8;
const ADDITIONAL_VIDEO_COUNT = 8;
const SEARCH_DEBOUNCE_MS = 750;

type RandomVideosResponse = {
  videos: BackendVideo[];
  has_more: boolean;
};

export function VideoList({
  videos: videosFromProps,
  isLoading: isLoadingFromProps,
  error: errorFromProps,
  onVideoSelect,
}: Props) {
  const [searchTerm, setSearchTerm] = useState('');
  const [initialVideos, setInitialVideos] = useState<Video[]>([]);
  const [isInitialLoading, setIsInitialLoading] = useState(false);
  const [initialError, setInitialError] = useState<string | null>(null);
  const [hasMoreVideos, setHasMoreVideos] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<Video[]>([]);
  const [isSearchLoading, setIsSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VIDEO_COUNT);
  const normalizedSearchTerm = searchTerm.trim().toLocaleLowerCase();
  const videos = videosFromProps ?? (normalizedSearchTerm ? searchResults : initialVideos);
  const isLoading = isLoadingFromProps ?? (normalizedSearchTerm ? isSearchLoading : isInitialLoading);
  const error = errorFromProps ?? (normalizedSearchTerm ? searchError : initialError);

  useEffect(() => {
    if (videosFromProps !== undefined) {
      return;
    }

    const controller = new AbortController();
    const loadInitialVideos = async () => {
      try {
        setIsInitialLoading(true);
        const params = new URLSearchParams({ limit: String(INITIAL_VIDEO_COUNT) });
        const response = await fetch(`${getEnv().API_BASE_URL}/videos/random?${params}`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error('No se han podido cargar los videos.');
        }
        const results: RandomVideosResponse = await response.json();
        setInitialVideos(results.videos.map(normalizeVideo));
        setHasMoreVideos(results.has_more);
      } catch (loadFailure: unknown) {
        if (loadFailure instanceof Error && loadFailure.name === 'AbortError') {
          return;
        }
        setInitialError(loadFailure instanceof Error ? loadFailure.message : 'No se han podido cargar los videos.');
      } finally {
        if (!controller.signal.aborted) {
          setIsInitialLoading(false);
        }
      }
    };

    void loadInitialVideos();
    return () => controller.abort();
  }, [videosFromProps]);

  async function loadMoreVideos() {
    if (isLoadingMore || !hasMoreVideos) {
      return;
    }

    setIsLoadingMore(true);
    setLoadMoreError(null);
    try {
      const params = new URLSearchParams({ limit: String(ADDITIONAL_VIDEO_COUNT) });
      initialVideos.forEach((video) => params.append('exclude', video.id));
      const response = await fetch(`${getEnv().API_BASE_URL}/videos/random?${params}`);
      if (!response.ok) {
        throw new Error('No se han podido cargar más videos.');
      }
      const results: RandomVideosResponse = await response.json();
      setInitialVideos((currentVideos) => [...currentVideos, ...results.videos.map(normalizeVideo)]);
      setHasMoreVideos(results.has_more);
    } catch (loadFailure: unknown) {
      setLoadMoreError(loadFailure instanceof Error ? loadFailure.message : 'No se han podido cargar más videos.');
    } finally {
      setIsLoadingMore(false);
    }
  }

  useEffect(() => {
    if (videosFromProps !== undefined) {
      return;
    }

    if (!normalizedSearchTerm) {
      setSearchResults([]);
      setIsSearchLoading(false);
      setSearchError(null);
      return;
    }

    const controller = new AbortController();
    setSearchResults([]);
    setIsSearchLoading(true);
    setSearchError(null);

    const timeoutId = window.setTimeout(async () => {
      try {
        const response = await fetch(
          `${getEnv().API_BASE_URL}/videos/search?query=${encodeURIComponent(normalizedSearchTerm)}`,
          { signal: controller.signal }
        );
        if (!response.ok) {
          throw new Error('No se han podido buscar los videos.');
        }
        const results: BackendVideo[] = await response.json();
        setSearchResults(results.map(normalizeVideo));
      } catch (searchFailure: unknown) {
        if (searchFailure instanceof Error && searchFailure.name === 'AbortError') {
          return;
        }
        setSearchError(searchFailure instanceof Error ? searchFailure.message : 'No se han podido buscar los videos.');
      } finally {
        if (!controller.signal.aborted) {
          setIsSearchLoading(false);
        }
      }
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [normalizedSearchTerm, videosFromProps]);

  const orderedVideos = useMemo(
    () => (videosFromProps === undefined ? videos : [...videos].sort((first, second) => second.views - first.views)),
    [videos, videosFromProps]
  );
  const visibleVideos = useMemo(() => {
    if (normalizedSearchTerm) {
      return orderedVideos.filter((video) => video.title.toLocaleLowerCase().includes(normalizedSearchTerm));
    }

    if (videosFromProps === undefined) {
      return orderedVideos;
    }

    return orderedVideos.slice(0, visibleCount);
  }, [normalizedSearchTerm, orderedVideos, videosFromProps, visibleCount]);

  return (
    <section
      className={videosFromProps === undefined ? 'home-video-section' : undefined}
      aria-labelledby="video-list-title"
    >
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
      {!isLoading && !error && videos.length === 0 && normalizedSearchTerm && (
        <p role="status">No se encontraron videos.</p>
      )}
      {!isLoading && !error && videos.length === 0 && !normalizedSearchTerm && <p>Escribe para buscar videos.</p>}
      {!isLoading && !error && videos.length > 0 && normalizedSearchTerm && visibleVideos.length === 0 && (
        <p role="status">No se encontraron videos.</p>
      )}
      {!isLoading && !error && (
        <div className={videosFromProps === undefined ? 'video-results-layout' : undefined}>
          {visibleVideos.length > 0 && (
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
          )}
          {videosFromProps !== undefined && visibleVideos.length < orderedVideos.length && (
            <button type="button" onClick={() => setVisibleCount((count) => count + ADDITIONAL_VIDEO_COUNT)}>
              View more
            </button>
          )}
          {videosFromProps === undefined && !normalizedSearchTerm && (
            <aside className="load-more-panel" aria-label="Load more videos">
              <button
                type="button"
                className="load-more-videos-button"
                onClick={() => void loadMoreVideos()}
                disabled={!hasMoreVideos || isLoadingMore || isInitialLoading}
              >
                {isLoadingMore ? 'Loading videos...' : hasMoreVideos ? 'Load more videos' : 'No more videos'}
              </button>
              {loadMoreError && <p role="alert">{loadMoreError}</p>}
            </aside>
          )}
        </div>
      )}
    </section>
  );
}
