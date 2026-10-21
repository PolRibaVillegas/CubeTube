import { useVideoStore } from '../../hooks/useVideoStore';
import type { Video } from '../../types/video';

type Props = {
  videos?: Video[];
  isLoading?: boolean;
  error?: string | null;
};

export function VideoList({ videos: videosFromProps, isLoading: isLoadingFromProps, error: errorFromProps }: Props) {
  const store = useVideoStore();
  const videos = videosFromProps ?? store.videos;
  const isLoading = isLoadingFromProps ?? store.isLoading;
  const error = errorFromProps ?? store.error;

  return (
    <section aria-labelledby="video-list-title">
      <h2 id="video-list-title">Videos</h2>
      {isLoading && <p role="status">Cargando videos...</p>}
      {!isLoading && error && <p role="alert">{error}</p>}
      {!isLoading && !error && videos.length === 0 && <p>No hay videos disponibles.</p>}
      {!isLoading && !error && videos.length > 0 && (
        <ul className="video-list">
          {videos.map((video) => (
            <li key={video.id}>
              <article className="video-card">
                <video controls preload="metadata" src={video.url} aria-label={`Reproducir ${video.title}`} />
                <h3>{video.title}</h3>
                <p>{video.description}</p>
                <p>Duración: {video.duration} segundos</p>
              </article>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
