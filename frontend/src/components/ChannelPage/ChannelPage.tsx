import { useEffect, useState, type FormEvent } from 'react';
import { VideoList } from '../VideoList/VideoList';
import { createVideo, uploadVideo, uploadVideoToChannel, useVideoStore } from '../../hooks/useVideoStore';
import type { Channel, User } from '../../types/channel';
import type { Video } from '../../types/video';
import { getEnv } from '../../utils/Env';
import { useAuthStore } from '../../store/useAuthStore';
import { Avatar } from '../Avatar';
import { AvatarEditModal } from '../AvatarEditModal';
import { StyledFileInput } from '../StyledFileInput';

type Props = {
  userId: string;
  onVideoSelect: (video: Video) => void;
  onBack: () => void;
};

export function ChannelPage({ userId, onVideoSelect, onBack }: Props) {
  const auth = useAuthStore();
  const allVideos = useVideoStore();
  const [user, setUser] = useState<User | null>(null);
  const [channel, setChannel] = useState<Channel | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [url, setUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState('');
  const [duration, setDuration] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState<boolean>(false);
  const [subscribed, setSubscribed] = useState(false);
  const [avatarDraft, setAvatarDraft] = useState('');
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [isChannelEditorOpen, setIsChannelEditorOpen] = useState(false);
  const [channelNameDraft, setChannelNameDraft] = useState('');
  const [channelDescriptionDraft, setChannelDescriptionDraft] = useState('');
  const [channelEditError, setChannelEditError] = useState<string | null>(null);
  const [isSavingChannel, setIsSavingChannel] = useState(false);

  useEffect(() => {
    let active = true;
    const loadChannel = async () => {
      try {
        const userResponse = await fetch(`${getEnv().API_BASE_URL}/users/${encodeURIComponent(userId)}`);
        if (!userResponse.ok) throw new Error('No se ha podido cargar el usuario.');
        const userData: User = await userResponse.json();
        const channelResponse = await fetch(
          `${getEnv().API_BASE_URL}/channels/${encodeURIComponent(userData.channel_id)}`
        );
        if (!channelResponse.ok) throw new Error('No se ha podido cargar el canal.');
        const channelData: Channel = await channelResponse.json();
        if (active) {
          setUser(userData);
          setChannel(channelData);
          setAvatarDraft(userData.avatar_url ?? '');
          setSubscribed(
            auth.user
              ? (channelData.subscriber_ids ?? []).map(String).includes(auth.user.user_id)
              : false
          );
        }
      } catch (loadError: unknown) {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'No se ha podido cargar el canal.');
        }
      }
    };
    void loadChannel();
    return () => {
      active = false;
    };
  }, [userId, auth.user?.user_id]);

  useEffect(() => {
    return () => {
      if (thumbnailPreview && typeof URL.revokeObjectURL === 'function') {
        URL.revokeObjectURL(thumbnailPreview);
      }
    };
  }, [thumbnailPreview]);

  if (error) {
    return (
      <main className="channel-page">
        <button type="button" className="back-button" onClick={onBack}>
          ← Volver a vídeos
        </button>
        <p role="alert">{error}</p>
      </main>
    );
  }

  if (!user || !channel) {
    return <p role="status">Cargando canal...</p>;
  }

  const videoIds = new Set((channel.video_ids ?? []).map(String));
  const channelVideos = allVideos.videos.filter((video) => videoIds.has(video.id));
  const videosError = allVideos.error;
  const canCreateVideo = auth.user?.user_id === user.user_id;

  async function toggleSubscription() {
    if (!auth.user || !channel) return;
    const nextSubscribed = !subscribed;
    setSubscribed(nextSubscribed);
    setChannel((current) =>
      current
        ? {
            ...current,
            total_subscribers: Math.max(0, current.total_subscribers + (nextSubscribed ? 1 : -1)),
          }
        : current
    );

    try {
      const params = new URLSearchParams({ channel_id: channel.channel_id });
      const response = await fetch(
        `${getEnv().API_BASE_URL}/channels/${nextSubscribed ? 'subscribe' : 'unsubscribe'}?${params}`,
        { method: nextSubscribed ? 'POST' : 'PUT', credentials: 'include' },
      );
      if (!response.ok) throw new Error('No se ha podido actualizar la suscripción.');
      const updated: Channel = await response.json();
      setChannel(updated);
      setSubscribed(
        (updated.subscriber_ids ?? []).map(String).includes(auth.user.user_id)
      );
    } catch (subscriptionError: unknown) {
      setSubscribed(!nextSubscribed);
      setError(subscriptionError instanceof Error ? subscriptionError.message : 'No se ha podido actualizar la suscripción.');
    }
  }

  async function saveAvatar(newUrlOrFile: string | File) {
    if (!canCreateVideo) return;
    const nextAvatar = newUrlOrFile instanceof File
      ? await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
          reader.onerror = () => reject(new Error('No se ha podido leer la imagen seleccionada.'));
          reader.readAsDataURL(newUrlOrFile);
        })
      : newUrlOrFile;
    try {
      const response = await fetch(`${getEnv().API_BASE_URL}/users/${encodeURIComponent(userId)}/avatar`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ avatar_url: nextAvatar.trim() || null }),
      });
      if (!response.ok) throw new Error('No se ha podido actualizar la foto de perfil.');
      const updated: User = await response.json();
      setUser(updated);
      setAvatarDraft(updated.avatar_url ?? '');
    } catch (saveError: unknown) {
      throw saveError instanceof Error
        ? saveError
        : new Error('No se ha podido actualizar la foto.');
    }
  }

  async function saveChannel(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!channel || !canCreateVideo || !channelNameDraft.trim()) return;

    setChannelEditError(null);
    setIsSavingChannel(true);
    try {
      const response = await fetch(
        `${getEnv().API_BASE_URL}/channels/${encodeURIComponent(channel.channel_id)}`,
        {
          method: 'PUT',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            channel_name: channelNameDraft.trim(),
            channel_description: channelDescriptionDraft.trim(),
          }),
        },
      );
      if (!response.ok) throw new Error('No se han podido guardar los cambios del canal.');
      const updated: Channel = await response.json();
      setChannel(updated);
      setChannelNameDraft(updated.channel_name);
      setChannelDescriptionDraft(updated.channel_description);
      setIsChannelEditorOpen(false);
    } catch (saveError: unknown) {
      setChannelEditError(
        saveError instanceof Error ? saveError.message : 'No se han podido guardar los cambios del canal.',
      );
    } finally {
      setIsSavingChannel(false);
    }
  }

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canCreateVideo) {
      setUploadError('No tienes permiso para subir vídeos a este canal.');
      return;
    }
    setUploadError(null);
    setIsUploading(true);
    try {
      if (!file && !url) {
        throw new Error('Selecciona un archivo de vídeo o indica una URL.');
      }
      if (!file && thumbnail) {
        throw new Error('La miniatura requiere subir un archivo de vídeo.');
      }
      const video = file
        ? typeof uploadVideoToChannel === 'function'
          ? await uploadVideoToChannel({
              file,
              title,
              description,
              duration: Number(duration) || 0,
              author: user.user_id,
              channelId: channel.channel_id,
              ...(thumbnail ? { thumbnail } : {}),
            })
          : await uploadVideo({
              file,
              title,
              description,
              duration: Number(duration) || 0,
              author: user.user_id,
              ...(thumbnail ? { thumbnail } : {}),
            })
        : await createVideo({
            title,
            description,
            url,
            duration: Number(duration) || 0,
            author: user.user_id,
          });
      setChannel((currentChannel) =>
        currentChannel
          ? {
              ...currentChannel,
              video_ids: [...currentChannel.video_ids, video.id],
              total_videos: currentChannel.total_videos + 1,
            }
          : currentChannel
      );
      setTitle('');
      setDescription('');
      setUrl('');
      setDuration('');
      setFile(null);
      setThumbnail(null);
      setThumbnailPreview('');
      const fileInput = document.getElementById('video-file') as HTMLInputElement | null;
      if (fileInput) fileInput.value = '';
      const thumbnailInput = document.getElementById('video-thumbnail') as HTMLInputElement | null;
      if (thumbnailInput) thumbnailInput.value = '';
      setIsUploadOpen(false);
    } catch (uploadFailure: unknown) {
      setUploadError(uploadFailure instanceof Error ? uploadFailure.message : 'No se ha podido subir el vídeo.');
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <main className="channel-page">
      <button type="button" className="back-button" onClick={onBack}>
        ← Volver a vídeos
      </button>
      <section className="channel-header" aria-labelledby="channel-title">
        <div className="channel-profile">
          {canCreateVideo ? (
            <button
              type="button"
              className="avatar-edit-button"
              aria-label="Editar foto de perfil"
              onClick={() => setIsAvatarModalOpen(true)}
            >
              <Avatar src={avatarDraft || user.avatar_url} name={user.username} size="large" />
              <span className="avatar-edit-overlay" aria-hidden="true">
                <span className="camera-icon">●</span>
                <span>Cambiar foto</span>
              </span>
            </button>
          ) : (
            <div className="avatar-edit-button" aria-label="Foto de perfil">
              <Avatar src={avatarDraft || user.avatar_url} name={user.username} size="large" />
            </div>
          )}
          <div className="channel-profile-info">
            <h1 id="channel-title">{user.username}</h1>
            <p className="channel-name">@{channel.channel_name}</p>
            {canCreateVideo && (
              <button
                type="button"
                className="upload-toggle channel-edit-toggle"
                aria-expanded={isChannelEditorOpen}
                aria-controls="channel-edit-panel"
                onClick={() => {
                  setChannelNameDraft(channel.channel_name);
                  setChannelDescriptionDraft(channel.channel_description ?? '');
                  setChannelEditError(null);
                  setIsChannelEditorOpen((open) => !open);
                }}
              >
                {isChannelEditorOpen ? 'Cancelar' : 'Editar canal'}
              </button>
            )}
            {user.email && <p className="channel-email">{user.email}</p>}
            <div className="channel-stats">
              <span>{channel.total_subscribers} suscriptores</span>
              <span>{channel.total_videos} vídeos</span>
            </div>
            {auth.user && !canCreateVideo && (
              <button type="button" className="channel-subscribe" onClick={() => void toggleSubscription()}>
                {subscribed ? 'Suscrito' : 'Suscribirse'}
              </button>
            )}
          </div>
        </div>
        {channel.channel_description && <p className="channel-description">{channel.channel_description}</p>}
        {canCreateVideo && isChannelEditorOpen && (
          <form id="channel-edit-panel" className="channel-edit-form" onSubmit={(event) => void saveChannel(event)}>
            <div className="form-field">
              <label htmlFor="channel-edit-name">Nombre del canal</label>
              <input
                id="channel-edit-name"
                value={channelNameDraft}
                onChange={(event) => setChannelNameDraft(event.target.value)}
                maxLength={100}
                required
              />
            </div>
            <div className="form-field form-field-description">
              <label htmlFor="channel-edit-description">Descripción</label>
              <textarea
                id="channel-edit-description"
                rows={4}
                value={channelDescriptionDraft}
                onChange={(event) => setChannelDescriptionDraft(event.target.value)}
              />
            </div>
            {channelEditError && <p role="alert">{channelEditError}</p>}
            <button type="submit" className="channel-edit-save" disabled={isSavingChannel}>
              {isSavingChannel ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </form>
        )}
      </section>
      {canCreateVideo && (
        <AvatarEditModal
          isOpen={isAvatarModalOpen}
          name={user.username}
          currentUrl={avatarDraft || user.avatar_url}
          onClose={() => setIsAvatarModalOpen(false)}
          onSave={saveAvatar}
        />
      )}
      <section aria-label={`Vídeos de ${user.username}`}>
        <VideoList
          videos={channelVideos}
          isLoading={allVideos.isLoading}
          error={videosError}
          onVideoSelect={onVideoSelect}
        />
      </section>
      <section aria-labelledby="upload-video-title">
        <div className="upload-section-header">
          <h2 id="upload-video-title">Subir vídeo</h2>
          <button
            type="button"
            className="upload-toggle"
            aria-expanded={isUploadOpen}
            aria-controls="upload-video-panel"
            onClick={() => setIsUploadOpen((open) => !open)}
          >
            {isUploadOpen ? 'Cancelar' : 'Subir vídeo'}
          </button>
        </div>
        {isUploadOpen && (
          <form id="upload-video-panel" className="video-upload-form" onSubmit={handleUpload}>
            <div className="video-upload-grid">
              <div className="form-field">
                <label htmlFor="video-title">Título</label>
                <input id="video-title" value={title} onChange={(event) => setTitle(event.target.value)} required />
              </div>
              <div className="form-field form-field-description">
                <label htmlFor="video-description">Descripción</label>
                <textarea
                  id="video-description"
                  rows={4}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="video-file">Archivo de vídeo</label>
                <StyledFileInput
                  id="video-file"
                  accept="video/mp4,video/webm,video/ogg,video/quicktime"
                  label="Seleccionar archivo de vídeo"
                  selectedName={file?.name}
                  emptyText="Haz clic o arrastra aquí tu vídeo"
                  helpText="Formatos: MP4, WebM, MOV"
                  icon="video"
                  onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="video-thumbnail">Miniatura / Portada (opcional)</label>
                <StyledFileInput
                  id="video-thumbnail"
                  accept="image/png,image/jpeg,image/webp"
                  label="Seleccionar miniatura del vídeo"
                  selectedName={thumbnail?.name}
                  emptyText="Haz clic o arrastra aquí la miniatura"
                  selectedText="Cambiar imagen de miniatura"
                  helpText="Imagen de portada (PNG, JPG, WebP)"
                  icon="image"
                  onChange={(event) => {
                    const selected = event.target.files?.[0] ?? null;
                    setThumbnail(selected);
                    setThumbnailPreview(
                      selected && typeof URL.createObjectURL === 'function'
                        ? URL.createObjectURL(selected)
                        : ''
                    );
                  }}
                />
                {thumbnailPreview && (
                  <div className="video-thumbnail-preview">
                    <img src={thumbnailPreview} alt="Vista previa de la miniatura" />
                    <button
                      type="button"
                      className="video-thumbnail-remove"
                      onClick={() => {
                        setThumbnail(null);
                        setThumbnailPreview('');
                        const input = document.getElementById('video-thumbnail') as HTMLInputElement | null;
                        if (input) input.value = '';
                      }}
                    >
                      Quitar miniatura
                    </button>
                  </div>
                )}
              </div>
              <div className="form-field">
                <label htmlFor="video-url">URL del vídeo</label>
                <input id="video-url" type="url" value={url} onChange={(event) => setUrl(event.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="video-duration">Duración (segundos)</label>
                <input
                  id="video-duration"
                  type="number"
                  min="0"
                  step="0.1"
                  value={duration}
                  onChange={(event) => setDuration(event.target.value)}
                />
              </div>
            </div>
            {uploadError && <p role="alert">{uploadError}</p>}
            {canCreateVideo && (
              <button type="submit" disabled={isUploading}>
                {isUploading ? 'Subiendo...' : 'Subir vídeo'}
              </button>
            )}
          </form>
        )}
      </section>
    </main>
  );
}
