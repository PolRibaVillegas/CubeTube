import { useSyncExternalStore } from 'react';
import { getEnv } from '../utils/Env';
import type { Video } from '../types/video';

export type BackendVideo = Omit<Video, 'id'> & {
  id?: string | number;
  video_id?: string | number;
  thumbnail_url?: string | null;
};

type VideoStoreState = {
  videos: Video[];
  isLoading: boolean;
  error: string | null;
};

const state: VideoStoreState = { videos: [], isLoading: true, error: null };
const listeners = new Set<() => void>();
let loadStarted = false;

function emit() {
  listeners.forEach((listener) => listener());
}

export function normalizeVideo(video: BackendVideo): Video {
  const mediaBaseUrl = getEnv().MEDIA_BASE_URL;
  const url = video.url.startsWith('/media/') ? `${mediaBaseUrl}/${video.url.slice('/media/'.length)}` : video.url;
  const thumbnailUrl = video.thumbnail_url?.startsWith('/media/')
    ? `${mediaBaseUrl}/${video.thumbnail_url.slice('/media/'.length)}`
    : (video.thumbnail_url ?? undefined);

  return {
    id: String(video.id ?? video.video_id),
    title: video.title,
    description: video.description,
    url,
    thumbnailUrl,
    duration: video.duration,
    views: video.views ?? 0,
    likes: video.likes ?? 0,
  };
}

async function loadVideos() {
  try {
    const response = await fetch(`${getEnv().API_BASE_URL}/videos`);
    if (!response.ok) throw new Error('No se han podido cargar los videos.');
    const data: BackendVideo[] = await response.json();
    state.videos = data.map(normalizeVideo);
    state.error = null;
  } catch (loadError: unknown) {
    state.error = loadError instanceof Error ? loadError.message : 'No se han podido cargar los videos.';
  } finally {
    state.isLoading = false;
    emit();
  }
}

function ensureLoaded() {
  if (!loadStarted) {
    loadStarted = true;
    void loadVideos();
  }
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = () => state;

export function useVideoStore() {
  ensureLoaded();
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export async function createVideo(video: NewVideo): Promise<Video> {
  const response = await fetch(`${getEnv().API_BASE_URL}/videos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(video),
  });
  if (!response.ok) throw new Error('No se ha podido subir el vídeo.');
  const created: BackendVideo = await response.json();
  const normalized = normalizeVideo(created);
  state.videos = [normalized, ...state.videos.filter((item) => item.id !== normalized.id)];
  emit();
  return normalized;
}

export async function uploadVideo(video: UploadVideo): Promise<Video> {
  const formData = new FormData();
  formData.append('file', video.file);
  formData.append('title', video.title);
  formData.append('description', video.description);
  formData.append('author', video.author);
  formData.append('duration', String(video.duration));
  if (video.thumbnail) formData.append('thumbnail', video.thumbnail);

  const response = await fetch(`${getEnv().API_BASE_URL}/videos/upload`, {
    method: 'POST',
    body: formData,
  });
  if (!response.ok) throw new Error('No se ha podido subir el vídeo.');
  const created: BackendVideo = await response.json();
  const normalized = normalizeVideo(created);
  state.videos = [normalized, ...state.videos.filter((item) => item.id !== normalized.id)];
  emit();
  return normalized;
}

export async function uploadVideoToChannel(video: UploadVideo & { channelId: string }): Promise<Video> {
  const formData = new FormData();
  formData.append('file', video.file);
  formData.append('title', video.title);
  formData.append('description', video.description);
  formData.append('duration', String(video.duration));
  if (video.thumbnail) formData.append('thumbnail', video.thumbnail);
  const response = await fetch(`${getEnv().API_BASE_URL}/channels/${video.channelId}/videos`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });
  if (!response.ok) throw new Error('No se ha podido subir el vídeo.');
  const normalized = normalizeVideo(await response.json());
  state.videos = [normalized, ...state.videos.filter((item) => item.id !== normalized.id)];
  emit();
  return normalized;
}

export type NewVideo = Omit<Video, 'id' | 'views' | 'likes'> & { author: string };
export type UploadVideo = {
  file: File;
  title: string;
  description: string;
  duration: number;
  author: string;
  thumbnail?: File;
};
