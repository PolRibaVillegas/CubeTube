import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { getEnv } from '../../utils/Env';
import type { Comment } from '../../types/comment';
import type { Video } from '../../types/video';
import type { VideoCreator } from '../../types/videoCreator';
import { useAuthStore } from '../../store/useAuthStore';
import { useVideoStore } from '../../store/useVideoStore';
import { Avatar } from '../Avatar';

type Props = {
  video: Video;
  onBack: () => void;
  onViewStatistics?: (video: Video) => void;
};

function CommentItem({
  comment,
  comments,
  canInteract,
  pendingLikeIds,
  onReply,
  onLike,
}: {
  comment: Comment;
  comments: Comment[];
  canInteract: boolean;
  pendingLikeIds: ReadonlySet<number>;
  onReply: (comment: Comment) => void;
  onLike: (comment: Comment) => void;
}) {
  const replies = comments.filter((reply) => reply.father_comment_id === comment.comment_id);
  const timestamp = comment.timestamp;
  const commentTime = timestamp && timestamp > 0 ? new Date(timestamp * 1000) : null;
  const commentDate = commentTime?.toLocaleDateString() ?? null;
  return (
    <li className={replies.length > 0 ? 'comment comment-with-replies' : 'comment'}>
      <a
        className="comment-avatar-link"
        href={`/channel/${encodeURIComponent(String(comment.user_id))}`}
        onClick={(event) => {
          event.preventDefault();
          window.history.pushState({}, '', `/channel/${encodeURIComponent(String(comment.user_id))}`);
          window.dispatchEvent(new PopStateEvent('popstate'));
        }}
      >
        <Avatar src={comment.avatar_url} name={comment.author ?? `Usuario ${comment.user_id}`} size="small" />
      </a>
      <div className="comment-content">
        <a
          className="comment-author-link"
          href={`/channel/${encodeURIComponent(String(comment.user_id))}`}
          onClick={(event) => {
            event.preventDefault();
            window.history.pushState({}, '', `/channel/${encodeURIComponent(String(comment.user_id))}`);
            window.dispatchEvent(new PopStateEvent('popstate'));
          }}
        >
          <strong>{comment.author ?? `Usuario ${comment.user_id}`}</strong>
        </a>
        {commentTime && <time dateTime={commentTime.toISOString()}> · {commentDate}</time>}
        <p>{comment.textt}</p>
        <div className="comment-actions">
          <button
            type="button"
            className="comment-like-button"
            onClick={() => onLike(comment)}
            disabled={!canInteract || pendingLikeIds.has(comment.comment_id)}
            aria-label={comment.liked_by_current_user ? 'Quitar me gusta del comentario' : 'Me gusta el comentario'}
            aria-pressed={comment.liked_by_current_user ?? false}
          >
            <span aria-hidden="true">{comment.liked_by_current_user ? '♥' : '♡'}</span>
            {comment.likes} me gusta
          </button>
          <button type="button" onClick={() => onReply(comment)} disabled={!canInteract}>
            Responder
          </button>
        </div>
      </div>
      {replies.length > 0 && (
        <ul className="comment-replies">
          {replies.map((reply) => (
            <CommentItem
              key={reply.comment_id}
              comment={reply}
              comments={comments}
              canInteract={canInteract}
              pendingLikeIds={pendingLikeIds}
              onReply={onReply}
              onLike={onLike}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export function VideoDetail({ video, onBack, onViewStatistics }: Props) {
  const auth = useAuthStore();
  const authenticatedUserId = auth.user?.user_id;
  const { videos: availableVideos } = useVideoStore();
  const playerRef = useRef<HTMLVideoElement>(null);
  const recordedViewIdRef = useRef<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [progress, setProgress] = useState(0);
  const [liked, setLiked] = useState(false);
  const [videoLikes, setVideoLikes] = useState(video.likes);
  const [likeStateLoading, setLikeStateLoading] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [pendingCommentLikes, setPendingCommentLikes] = useState<Set<number>>(() => new Set());
  const pendingCommentLikeIds = useRef<Set<number>>(new Set());
  const [commentsError, setCommentsError] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [replyingTo, setReplyingTo] = useState<Comment | null>(null);
  const [interactionError, setInteractionError] = useState<string | null>(null);
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  const [creator, setCreator] = useState<VideoCreator | null>(null);
  const [creatorError, setCreatorError] = useState<string | null>(null);
  const [viewError, setViewError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLiked(false);
    setVideoLikes(video.likes);
    setLikeStateLoading(Boolean(authenticatedUserId));
    if (!authenticatedUserId) return;

    fetch(`${getEnv().API_BASE_URL}/videos/${encodeURIComponent(video.id)}/like`, {
      credentials: 'include',
      headers: { Accept: 'application/json' },
    })
      .then(async (response) => {
        if (!response.ok) throw new Error('No se ha podido cargar el estado del like.');
        const data: { liked: boolean; likes: number } = await response.json();
        if (active) {
          setLiked(data.liked);
          setVideoLikes(Math.max(0, data.likes));
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setInteractionError(error instanceof Error ? error.message : 'No se ha podido cargar el estado del like.');
        }
      })
      .finally(() => {
        if (active) setLikeStateLoading(false);
      });

    return () => {
      active = false;
    };
  }, [video.id, video.likes, authenticatedUserId]);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      if (recordedViewIdRef.current === video.id) return;
      recordedViewIdRef.current = video.id;
      setViewError(null);
      try {
        const response = await fetch(`${getEnv().API_BASE_URL}/videos/${encodeURIComponent(video.id)}/views`, {
          method: 'POST',
          credentials: 'include',
        });
        if (!response.ok) throw new Error('No se ha podido registrar la visualización.');
      } catch (error: unknown) {
        recordedViewIdRef.current = null;
        if (active) {
          setViewError(error instanceof Error ? error.message : 'No se ha podido registrar la visualización.');
        }
      }
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [video.id]);

  useEffect(() => {
    let active = true;
    const loadComments = async () => {
      try {
        const response = await fetch(`${getEnv().API_BASE_URL}/comments/video/${video.id}`, {
          credentials: 'include',
        });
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
  }, [video.id, authenticatedUserId]);

  useEffect(() => {
    let active = true;
    const loadCreator = async () => {
      try {
        const response = await fetch(`${getEnv().API_BASE_URL}/videos/${encodeURIComponent(video.id)}/creator`);
        if (!response.ok) throw new Error('No se ha podido cargar el creador.');
        const data: VideoCreator = await response.json();
        if (active) {
          setCreator(data);
          if (auth.user) {
            const channelResponse = await fetch(
              `${getEnv().API_BASE_URL}/channels/${encodeURIComponent(data.channel_id)}`,
              { credentials: 'include' }
            );
            if (channelResponse.ok) {
              const channel: { subscriber_ids?: Array<string | number> } = await channelResponse.json();
              setSubscribed((channel.subscriber_ids ?? []).map(String).includes(auth.user.user_id));
            }
          }
        }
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
  }, [video.id, auth.user?.user_id]);

  const rootComments = useMemo(() => comments.filter((comment) => comment.father_comment_id === -1), [comments]);
  const descriptionLines = video.description?.split(/\r?\n/).filter((line) => line.trim()) ?? [];
  const firstDescriptionLine = descriptionLines[0] ?? '';
  const hasExpandedDescription = descriptionLines.length > 1 || firstDescriptionLine.length > 180;
  const descriptionPreview =
    firstDescriptionLine.length > 180 ? `${firstDescriptionLine.slice(0, 180).trimEnd()}...` : firstDescriptionLine;

  const reloadComments = async () => {
    const response = await fetch(`${getEnv().API_BASE_URL}/comments/video/${video.id}`, {
      credentials: 'include',
    });
    if (!response.ok) throw new Error('No se han podido cargar los comentarios.');
    const data: Comment[] | null = await response.json();
    setComments(data ?? []);
  };

  const submitComment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!auth.user) return;

    const text = commentText.trim();
    if (!text) return;
    setInteractionError(null);

    try {
      const userId = Number(auth.user.user_id);
      let response: Response;
      if (replyingTo) {
        const params = new URLSearchParams({
          video_id: video.id,
          user_id: String(userId),
          parent_comment_id: String(replyingTo.comment_id),
          content: text,
        });
        response = await fetch(`${getEnv().API_BASE_URL}/comments/replyComment?${params}`, {
          method: 'POST',
          credentials: 'include',
        });
      } else {
        response = await fetch(`${getEnv().API_BASE_URL}/comments`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            video_id: Number(video.id),
            user_id: userId,
            father_comment_id: -1,
            text,
          }),
        });
      }
      if (!response.ok) throw new Error('No se ha podido publicar el comentario.');
      setCommentText('');
      setReplyingTo(null);
      await reloadComments();
    } catch (error: unknown) {
      setInteractionError(error instanceof Error ? error.message : 'No se ha podido publicar el comentario.');
    }
  };

  const toggleCommentLike = async (comment: Comment) => {
    if (!auth.user) return;
    if (pendingCommentLikeIds.current.has(comment.comment_id)) return;

    pendingCommentLikeIds.current.add(comment.comment_id);
    setPendingCommentLikes(new Set(pendingCommentLikeIds.current));
    setInteractionError(null);

    try {
      const params = new URLSearchParams({
        video_id: video.id,
        user_id: auth.user.user_id,
        comment_id: String(comment.comment_id),
      });
      const response = await fetch(`${getEnv().API_BASE_URL}/comments/likeComment?${params}`, {
        method: 'PUT',
        credentials: 'include',
      });
      if (!response.ok) throw new Error('No se ha podido actualizar el like.');
      const updatedComment: Comment = await response.json();
      setComments((current) =>
        current.map((item) =>
          item.comment_id === comment.comment_id
            ? {
                ...item,
                likes: updatedComment.likes,
                liked_by_current_user: updatedComment.liked_by_current_user,
              }
            : item
        )
      );
    } catch (error: unknown) {
      const requestError = error instanceof Error ? error.message : 'No se ha podido actualizar el like.';
      setInteractionError(requestError);
      try {
        await reloadComments();
      } catch (reloadError: unknown) {
        const reloadMessage =
          reloadError instanceof Error ? reloadError.message : 'No se ha podido confirmar el estado actualizado.';
        setInteractionError(`${requestError} ${reloadMessage}`);
      }
    } finally {
      pendingCommentLikeIds.current.delete(comment.comment_id);
      setPendingCommentLikes(new Set(pendingCommentLikeIds.current));
    }
  };

  const toggleVideoLike = async () => {
    if (!auth.user) return;
    setInteractionError(null);
    const nextLiked = !liked;
    setLiked(nextLiked);
    setVideoLikes((current) => Math.max(0, current + (nextLiked ? 1 : -1)));

    try {
      const response = await fetch(`${getEnv().API_BASE_URL}/videos/${encodeURIComponent(video.id)}/like`, {
        method: 'PUT',
        credentials: 'include',
      });
      if (!response.ok) throw new Error('No se ha podido actualizar el like del vídeo.');
      const data: { likes: number } = await response.json();
      setVideoLikes(Math.max(0, data.likes));
    } catch (error: unknown) {
      setLiked(!nextLiked);
      setVideoLikes((current) => Math.max(0, current + (nextLiked ? -1 : 1)));
      setInteractionError(error instanceof Error ? error.message : 'No se ha podido actualizar el like del vídeo.');
    }
  };

  const toggleSubscription = async () => {
    if (!auth.user || !creator) return;
    setInteractionError(null);
    const nextSubscribed = !subscribed;
    setSubscribed(nextSubscribed);

    try {
      const params = new URLSearchParams({ channel_id: creator.channel_id });
      const response = await fetch(
        `${getEnv().API_BASE_URL}/channels/${nextSubscribed ? 'subscribe' : 'unsubscribe'}?${params}`,
        { method: nextSubscribed ? 'POST' : 'PUT', credentials: 'include' }
      );
      if (!response.ok) throw new Error('No se ha podido actualizar la suscripción.');
    } catch (error: unknown) {
      setSubscribed(!nextSubscribed);
      setInteractionError(error instanceof Error ? error.message : 'No se ha podido actualizar la suscripción.');
    }
  };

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

  const relatedVideos = availableVideos.filter((relatedVideo) => relatedVideo.id !== video.id).slice(0, 8);
  const channelName = creator?.username ?? video.author ?? 'Canal del creador';
  const formatDuration = (duration: number) =>
    `${Math.floor(duration / 60)}:${String(Math.floor(duration % 60)).padStart(2, '0')}`;

  const navigateToVideo = (relatedVideo: Video) => {
    window.history.pushState({}, '', `/watch/${encodeURIComponent(relatedVideo.id)}`);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  const shareVideo = async () => {
    const shareUrl = `${window.location.origin}/watch/${encodeURIComponent(video.id)}`;
    if (navigator.share) {
      await navigator.share({ title: video.title, url: shareUrl });
      return;
    }
    await navigator.clipboard?.writeText(shareUrl);
  };

  return (
    <main className="video-detail">
      <button type="button" className="back-button" onClick={onBack}>
        ← Volver a vídeos
      </button>
      <div className="video-watch-layout">
        <div className="video-main-column">
          <video ref={playerRef} className="video-player" src={video.url} controls aria-label={video.title} />
          {viewError && <p role="alert">{viewError}</p>}
          <section className="video-information" aria-labelledby="video-detail-title">
            <h1 id="video-detail-title">{video.title}</h1>
            <div className="video-actions">
              <div className="channel-information">
                <Avatar src={creator?.avatar_url} name={channelName} size="small" />
                <div className="channel-details">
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
                  <button
                    type="button"
                    className="subscribe-button"
                    onClick={() => void toggleSubscription()}
                    disabled={!auth.user}
                    title={auth.user ? undefined : 'Inicia sesión para suscribirte'}
                  >
                    {subscribed ? 'Suscrito' : 'Suscribirse'}
                  </button>
                </div>
              </div>
              <div className="video-action-buttons">
                <button
                  type="button"
                  className="like-button"
                  onClick={() => void toggleVideoLike()}
                  disabled={!auth.user || likeStateLoading}
                  aria-label={liked ? 'Quitar like' : 'Me gusta'}
                  aria-pressed={liked}
                  title={auth.user ? undefined : 'Inicia sesión para dar like'}
                >
                  <span aria-hidden="true">{liked ? '♥' : '♡'}</span>
                  <span>{videoLikes}</span>
                </button>
                <button type="button" className="share-button" onClick={() => void shareVideo()}>
                  Compartir
                </button>
                {auth.user && (
                  <button type="button" className="stats-button" onClick={() => onViewStatistics?.(video)}>
                    View Statistics
                  </button>
                )}
              </div>
            </div>
            {hasExpandedDescription ? (
              <div className="video-description">
                <p>{descriptionExpanded ? firstDescriptionLine : descriptionPreview}</p>
                {descriptionExpanded && descriptionLines.slice(1).map((line, index) => <p key={index}>{line}</p>)}
                <button
                  type="button"
                  className="description-toggle"
                  onClick={() => setDescriptionExpanded((current) => !current)}
                  aria-expanded={descriptionExpanded}
                >
                  {descriptionExpanded ? 'Leer menos' : 'Leer más'}
                </button>
              </div>
            ) : (
              <div className="video-description">
                <p>{video.description}</p>
              </div>
            )}
          </section>
        </div>

        <aside className="related-videos" aria-labelledby="related-videos-title">
          <h2 id="related-videos-title">Vídeos relacionados</h2>
          <div className="related-video-list">
            {relatedVideos.map((relatedVideo) => (
              <button
                type="button"
                className="related-video-card"
                key={relatedVideo.id}
                onClick={() => navigateToVideo(relatedVideo)}
                aria-label={`Ver ${relatedVideo.title}`}
              >
                <span className="related-video-thumbnail">
                  <video muted playsInline preload="metadata" src={relatedVideo.url} aria-hidden="true" />
                  <span className="video-duration">{formatDuration(relatedVideo.duration)}</span>
                </span>
                <span className="related-video-metadata">
                  <strong>{relatedVideo.title}</strong>
                  <span>{relatedVideo.author ?? 'Canal del creador'}</span>
                  <span>{relatedVideo.views.toLocaleString()} visualizaciones · Publicado recientemente</span>
                </span>
              </button>
            ))}
          </div>
        </aside>
      </div>

      <section className="comments-section" aria-labelledby="comments-title">
        <h2 id="comments-title">Comentarios ({comments.length})</h2>
        {commentsError && <p role="alert">{commentsError}</p>}
        {interactionError && <p role="alert">{interactionError}</p>}
        {auth.user ? (
          <form className="comment-form" onSubmit={(event) => void submitComment(event)}>
            {replyingTo && (
              <p className="replying-to">
                Respondiendo a {replyingTo.author ?? `Usuario ${replyingTo.user_id}`}
                <button type="button" onClick={() => setReplyingTo(null)}>
                  Cancelar
                </button>
              </p>
            )}
            <label htmlFor="comment-text">Añade un comentario</label>
            <textarea
              id="comment-text"
              value={commentText}
              onChange={(event) => setCommentText(event.target.value)}
              placeholder={replyingTo ? 'Escribe tu respuesta...' : 'Escribe un comentario...'}
              rows={3}
            />
            <button type="submit" disabled={!commentText.trim()}>
              {replyingTo ? 'Publicar respuesta' : 'Publicar comentario'}
            </button>
          </form>
        ) : (
          <p>Inicia sesión para comentar y dar likes.</p>
        )}
        {!commentsError && comments.length === 0 && <p>No hay comentarios todavía.</p>}
        {rootComments.length > 0 && (
          <ul className="comments-list">
            {rootComments.map((comment) => (
              <CommentItem
                key={comment.comment_id}
                comment={comment}
                comments={comments}
                canInteract={Boolean(auth.user)}
                pendingLikeIds={pendingCommentLikes}
                onReply={(target) => {
                  setReplyingTo(target);
                  setCommentText('');
                }}
                onLike={(target) => void toggleCommentLike(target)}
              />
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
