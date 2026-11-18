import { useEffect, useMemo, useRef, useState } from 'react';
import { getEnv } from '../../utils/Env';
import type { Comment } from '../../types/comment';
import type { Video } from '../../types/video';
import type { VideoCreator } from '../../types/videoCreator';
import { useAuthStore } from '../../store/useAuthStore';

type Props = {
  video: Video;
  onBack: () => void;
  onViewStatistics?: (video: Video) => void;
};

function CommentItem({ comment, comments }: { comment: Comment; comments: Comment[] }) {
  const replies = comments.filter((reply) => reply.father_comment_id === comment.comment_id);
  return (
    <li className={replies.length > 0 ? 'comment comment-with-replies' : 'comment'}>
      <strong>Usuario {comment.user_id}</strong>
      <p>{comment.textt}</p>
      <span>{comment.likes} likes</span>
      {replies.length > 0 && (
        <ul className="comment-replies">
          {replies.map((reply) => (
            <CommentItem key={reply.comment_id} comment={reply} comments={comments} />
          ))}
        </ul>
      )}
    </li>
  );
}

export function VideoDetail({ video, onBack, onViewStatistics }: Props) {
  const auth = useAuthStore();
  const playerRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [progress, setProgress] = useState(0);
  const [liked, setLiked] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentsError, setCommentsError] = useState<string | null>(null);
  const [creator, setCreator] = useState<VideoCreator | null>(null);
  const [creatorError, setCreatorError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadComments = async () => {
      try {
        const response = await fetch(`${getEnv().API_BASE_URL}/comments/video/${video.id}`);
        if (!response.ok) throw new Error('No se han podido cargar los comentarios.');
        const data: Comment[] | null = await response.json();
        if (active) setComments(data ?? []);
      } catch (error: unknown) {
        if (active) {
          setCommentsError(error instanceof Error ? error.message : 'No se han podido cargar los comentarios.');
        }
      }
    };
    void loadComments();
    return () => {
      active = false;
    };
  }, [video.id]);

  useEffect(() => {
    let active = true;
    const loadCreator = async () => {
      try {
        const response = await fetch(`${getEnv().API_BASE_URL}/videos/${encodeURIComponent(video.id)}/creator`);
        if (!response.ok) throw new Error('No se ha podido cargar el creador.');
        const data: VideoCreator = await response.json();
        if (active) setCreator(data);
      } catch (error: unknown) {
        if (active) {
          setCreatorError(error instanceof Error ? error.message : 'No se ha podido cargar el creador.');
        }
      }
    };
    void loadCreator();
    return () => {
      active = false;
    };
  }, [video.id]);

  const rootComments = useMemo(() => comments.filter((comment) => comment.father_comment_id === -1), [comments]);

  const togglePlay = () => {
    const player = playerRef.current;
    if (!player) return;
    if (player.paused) {
      void player.play();
      setIsPlaying(true);
    } else {
      player.pause();
      setIsPlaying(false);
    }
  };

  const changeVolume = (nextVolume: number) => {
    const player = playerRef.current;
    setVolume(nextVolume);
    setIsMuted(nextVolume === 0);
    if (player) {
      player.volume = nextVolume;
      player.muted = nextVolume === 0;
    }
  };

  const changeProgress = (nextProgress: number) => {
    const player = playerRef.current;
    setProgress(nextProgress);
    if (player && player.duration) player.currentTime = (nextProgress / 100) * player.duration;
  };

  return (
    <main className="video-detail">
      <button type="button" className="back-button" onClick={onBack}>
        ← Volver a vídeos
      </button>
      <video
        ref={playerRef}
        className="video-player"
        src={video.url}
        onTimeUpdate={(event) => {
          const player = event.currentTarget;
          setProgress(player.duration ? (player.currentTime / player.duration) * 100 : 0);
        }}
        onEnded={() => setIsPlaying(false)}
        aria-label={video.title}
      />
      <div className="player-controls" aria-label="Controles del reproductor">
        <button type="button" onClick={togglePlay} aria-label={isPlaying ? 'Pausar vídeo' : 'Reproducir vídeo'}>
          {isPlaying ? 'Pausar' : 'Reproducir'}
        </button>
        <button
          type="button"
          onClick={() => {
            const nextMuted = !isMuted;
            setIsMuted(nextMuted);
            if (playerRef.current) playerRef.current.muted = nextMuted;
          }}
          aria-label={isMuted ? 'Activar sonido' : 'Silenciar vídeo'}
        >
          {isMuted ? 'Activar sonido' : 'Silenciar'}
        </button>
        <label htmlFor="volume-control">Volumen</label>
        <input
          id="volume-control"
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={isMuted ? 0 : volume}
          onChange={(event) => changeVolume(Number(event.target.value))}
        />
        <label htmlFor="progress-control">Línea de tiempo</label>
        <input
          id="progress-control"
          type="range"
          min="0"
          max="100"
          step="0.1"
          value={progress}
          onChange={(event) => changeProgress(Number(event.target.value))}
        />
      </div>

      <section className="video-information" aria-labelledby="video-detail-title">
        <h1 id="video-detail-title">{video.title}</h1>
        <p>{video.description}</p>
        <div className="video-actions">
          <div className="channel-information">
            <strong>Canal del creador</strong>
            {creator ? (
              <button
                type="button"
                className="channel-link"
                onClick={() => {
                  window.history.pushState({}, '', `/channel/${encodeURIComponent(creator.user_id)}`);
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }}
              >
                {creator.username}
              </button>
            ) : (
              <span>{creatorError ?? 'Cargando creador...'}</span>
            )}
            <button type="button" onClick={() => setSubscribed((current) => !current)}>
              {subscribed ? 'Suscrito' : 'Suscribirse'}
            </button>
          </div>
          <button
            type="button"
            onClick={() => setLiked((current) => !current)}
            aria-pressed={liked}
            aria-label={liked ? 'Quitar like' : 'Me gusta'}
          >
            {liked ? 'Quitar like' : 'Me gusta'} · {video.likes + (liked ? 1 : 0)}
          </button>
          {auth.user && (
            <button type="button" onClick={() => onViewStatistics?.(video)}>
              View Statistics
            </button>
          )}
        </div>
      </section>

      <section className="comments-section" aria-labelledby="comments-title">
        <h2 id="comments-title">Comentarios ({comments.length})</h2>
        {commentsError && <p role="alert">{commentsError}</p>}
        {!commentsError && comments.length === 0 && <p>No hay comentarios todavía.</p>}
        {rootComments.length > 0 && (
          <ul className="comments-list">
            {rootComments.map((comment) => (
              <CommentItem key={comment.comment_id} comment={comment} comments={comments} />
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
