import { act, renderHook, waitFor } from '@testing-library/react';
import { createVideo, uploadVideo, uploadVideoToChannel, useVideoStore } from './useVideoStore';

const response = (data: unknown, ok = true) =>
  ({
    ok,
    json: async () => data,
  }) as Response;

describe('useVideoStore', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('loads, normalizes, creates, and uploads videos through mocked HTTP responses', async () => {
    const fetchMock = jest.spyOn(global, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.endsWith('/videos') && !init?.method) {
        return response([
          {
            video_id: 7,
            title: 'Loaded video',
            description: 'From the store',
            url: '/media/7.mp4',
            thumbnail_url: '/media/7.thumb.webp',
            duration: 90,
          },
        ]);
      }
      if (url.endsWith('/channels/5/videos')) {
        return response({
          video_id: 10,
          title: 'Channel video',
          description: 'Uploaded to channel',
          url: '/media/10.mp4',
          duration: 60,
        });
      }
      if (url.endsWith('/videos') && init?.method === 'POST') {
        return response({
          video_id: 8,
          title: 'Created video',
          description: 'Created',
          url: '/media/8.mp4',
          duration: 80,
        });
      }
      if (url.endsWith('/videos/upload')) {
        return response({
          video_id: 9,
          title: 'Uploaded video',
          description: 'Uploaded',
          url: '/media/9.mp4',
          duration: 70,
        });
      }
      throw new Error(`Unexpected request: ${url}`);
    });

    const { result } = renderHook(() => useVideoStore());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.videos).toEqual([
      expect.objectContaining({
        id: '7',
        url: 'development/7.mp4',
        thumbnailUrl: 'development/7.thumb.webp',
        views: 0,
        likes: 0,
      }),
    ]);

    await act(async () => {
      await createVideo({
        title: 'Created video',
        description: 'Created',
        url: '/media/8.mp4',
        duration: 80,
        author: '42',
      });
    });
    const file = new File(['video-data'], 'lesson.mp4', { type: 'video/mp4' });
    const thumbnail = new File(['image-data'], 'cover.webp', { type: 'image/webp' });

    await act(async () => {
      await uploadVideo({
        file,
        thumbnail,
        title: 'Uploaded video',
        description: 'Uploaded',
        duration: 70,
        author: '42',
      });
      await uploadVideoToChannel({
        file,
        title: 'Channel video',
        description: 'Uploaded to channel',
        duration: 60,
        author: '42',
        channelId: '5',
      });
    });

    expect(result.current.videos.map((video) => video.id)).toEqual(['10', '9', '8', '7']);
    expect(fetchMock).toHaveBeenCalledWith(
      'other/videos',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          title: 'Created video',
          description: 'Created',
          url: '/media/8.mp4',
          duration: 80,
          author: '42',
        }),
      })
    );
    const uploadCall = fetchMock.mock.calls.find(([input]) => String(input).endsWith('/videos/upload'));
    expect(uploadCall?.[1]?.body).toBeInstanceOf(FormData);
    const uploadBody = uploadCall?.[1]?.body;
    if (!(uploadBody instanceof FormData)) throw new Error('Expected the upload request to use FormData');
    expect(uploadBody.get('thumbnail')).toBe(thumbnail);
    const channelUploadCall = fetchMock.mock.calls.find(([input]) => String(input).endsWith('/channels/5/videos'));
    expect(channelUploadCall?.[1]).toEqual(
      expect.objectContaining({ method: 'POST', credentials: 'include', body: expect.any(FormData) })
    );
  });
});
