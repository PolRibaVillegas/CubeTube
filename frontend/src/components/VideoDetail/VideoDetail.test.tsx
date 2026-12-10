import '@testing-library/jest-dom';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { VideoDetail } from './VideoDetail';
import { useVideoStore } from '../../store/useVideoStore';
import type { Video } from '../../types/video';

jest.mock('../../store/useVideoStore', () => ({
  useVideoStore: jest.fn(),
}));

const video: Video = {
  id: 'video-1',
  title: 'Un vídeo',
  description: 'Una descripción',
  url: '/media/video-1.mp4',
  duration: 120,
  views: 10,
  likes: 4,
};

const relatedVideo: Video = {
  id: 'video-2',
  title: 'Un vídeo relacionado con un título largo que debe ocupar dos líneas',
  description: 'Descripción relacionada',
  url: '/media/video-2.mp4',
  duration: 125,
  views: 1200,
  likes: 2,
  author: 'Canal relacionado',
};

const createResponse = (data: unknown, ok = true) =>
  ({
    ok,
    json: async () => data,
  }) as Response;

describe('VideoDetail', () => {
  beforeEach(() => {
    let serverLikeCount = 4;
    let serverLiked = false;
    jest.mocked(useVideoStore).mockReturnValue({
      videos: [video, relatedVideo],
      isLoading: false,
      error: null,
    });
    jest.spyOn(global, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.endsWith('/auth/me')) {
        return {
          ok: true,
          json: async () => ({ user_id: '1', channel_id: null, username: 'viewer', email: 'viewer@example.com' }),
        } as Response;
      }
      if (url.endsWith('/channels/me')) {
        return { ok: false, json: async () => null } as Response;
      }
      if (url.includes('/videos/video-1/like')) {
        if (init?.method === 'PUT') {
          serverLiked = !serverLiked;
          serverLikeCount = Math.max(0, serverLikeCount + (serverLiked ? 1 : -1));
          return { ok: true, json: async () => ({ likes: serverLikeCount }) } as Response;
        }
        return { ok: true, json: async () => ({ liked: serverLiked, likes: serverLikeCount }) } as Response;
      }
      if (url.includes('/comments/video/')) {
        return { ok: true, json: async () => [] } as Response;
      }
      return { ok: true, json: async () => [] } as Response;
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('uses native video controls and updates like and subscription state', async () => {
    const user = userEvent.setup();
    const onViewStatistics = jest.fn();
    render(<VideoDetail video={video} onBack={jest.fn()} onViewStatistics={onViewStatistics} />);

    expect(screen.getByRole('heading', { name: 'Un vídeo' })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Me gusta' })).toBeEnabled());
    expect(screen.getByRole('button', { name: 'Me gusta' })).toHaveTextContent('4');
    expect(screen.getByLabelText('Un vídeo', { selector: 'video' })).toHaveAttribute('controls');
    await user.click(screen.getByRole('button', { name: 'Me gusta' }));
    await user.click(screen.getByRole('button', { name: 'Suscribirse' }));

    expect(screen.getByRole('button', { name: /Quitar like/ })).toHaveTextContent('5');
    expect(screen.getByRole('button', { name: 'Suscrito' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'View Statistics' }));
    expect(onViewStatistics).toHaveBeenCalledWith(video);

    await user.click(screen.getByRole('button', { name: /Quitar like/ }));
    expect(screen.getByRole('button', { name: 'Me gusta' })).toHaveTextContent('4');
  });

  it('restores the signed-in user video like when they return to the video', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<VideoDetail video={video} onBack={jest.fn()} />);
    const likeButton = await screen.findByRole('button', { name: 'Me gusta' });
    await waitFor(() => expect(likeButton).toBeEnabled());
    await user.click(likeButton);
    expect(await screen.findByRole('button', { name: /Quitar like/ })).toHaveTextContent('5');

    unmount();
    render(<VideoDetail video={video} onBack={jest.fn()} />);

    await waitFor(() => expect(screen.getByRole('button', { name: /Quitar like/ })).toHaveTextContent('5'));
    expect(screen.getByRole('button', { name: /Quitar like/ })).toHaveAttribute('aria-pressed', 'true');
  });

  it('records a view when the video page opens, only once per video', async () => {
    const fetchMock = jest.mocked(global.fetch);
    fetchMock.mockClear();
    const { rerender } = render(
      <StrictMode>
        <VideoDetail video={video} onBack={jest.fn()} />
      </StrictMode>
    );

    await waitFor(() => {
      expect(
        fetchMock.mock.calls.filter(
          ([input, init]) => String(input).endsWith('/videos/video-1/views') && init?.method === 'POST'
        )
      ).toHaveLength(1);
    });

    rerender(
      <StrictMode>
        <VideoDetail video={relatedVideo} onBack={jest.fn()} />
      </StrictMode>
    );
    await waitFor(() => {
      expect(
        fetchMock.mock.calls.filter(
          ([input, init]) => String(input).endsWith('/videos/video-2/views') && init?.method === 'POST'
        )
      ).toHaveLength(1);
    });
  });

  it('renders related video metadata and navigates to the selected video', async () => {
    const user = userEvent.setup();
    render(<VideoDetail video={video} onBack={jest.fn()} />);

    const relatedCard = screen.getByRole('button', { name: `Ver ${relatedVideo.title}` });
    expect(relatedCard).toHaveTextContent('2:05');
    expect(relatedCard).toHaveTextContent('Canal relacionado');
    expect(relatedCard).toHaveTextContent('1,200 visualizaciones');

    await user.click(relatedCard);
    expect(window.location.pathname).toBe('/watch/video-2');
    window.history.pushState({}, '', '/');
  });

  it('copies the video link when sharing is unavailable', async () => {
    const user = userEvent.setup();
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { configurable: true, value: undefined });
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    render(<VideoDetail video={video} onBack={jest.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Compartir' }));
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/watch/video-1`);
  });

  it('shares through the native share API when available', async () => {
    const user = userEvent.setup();
    const share = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { configurable: true, value: share });
    render(<VideoDetail video={video} onBack={jest.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Compartir' }));
    expect(share).toHaveBeenCalledWith({
      title: video.title,
      url: `${window.location.origin}/watch/video-1`,
    });
  });

  it('expands descriptions, navigates to the creator, and restores subscription state on failure', async () => {
    const user = userEvent.setup();
    const onBack = jest.fn();
    jest.mocked(global.fetch).mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/comments/video/')) return createResponse([]);
      if (url.includes('/videos/video-1/creator')) {
        return createResponse({
          user_id: 'creator/1',
          channel_id: 'channel-1',
          username: 'Video Creator',
          avatar_url: 'data:image/png;base64,creator-avatar',
        });
      }
      if (url.includes('/channels/channel-1')) return createResponse({ subscriber_ids: ['1'] });
      if (url.includes('/channels/unsubscribe')) return createResponse({}, false);
      return createResponse([]);
    });
    render(
      <VideoDetail
        video={{ ...video, description: 'First description line\nSecond description line' }}
        onBack={onBack}
      />
    );

    expect(await screen.findByRole('button', { name: 'Video Creator' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Foto de perfil de Video Creator' })).toHaveAttribute(
      'src',
      'data:image/png;base64,creator-avatar'
    );
    expect(screen.getByRole('button', { name: 'Suscrito' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Leer más' }));
    expect(screen.getByText('Second description line')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Leer menos' }));
    expect(screen.queryByText('Second description line')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Video Creator' }));
    expect(window.location.pathname).toBe('/channel/creator%2F1');
    window.history.pushState({}, '', '/');

    await user.click(screen.getByRole('button', { name: 'Suscrito' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('No se ha podido actualizar la suscripción.');
    expect(screen.getByRole('button', { name: 'Suscrito' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '← Volver a vídeos' }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('submits comments and replies, likes comments, and follows comment channel links', async () => {
    const user = userEvent.setup();
    const rootComment = {
      comment_id: 7,
      user_id: 42,
      father_comment_id: -1,
      likes: 20,
      textt: 'Root comment',
      author: 'Ada Lovelace',
      timestamp: 1790785620,
      avatar_url: null,
    };
    const replyComment = {
      ...rootComment,
      comment_id: 8,
      father_comment_id: 7,
      textt: 'Reply comment',
      author: 'Grace Hopper',
      likes: 0,
    };
    let commentData = [rootComment];
    const likedCommentIds = new Set<number>();
    const fetchMock = jest.mocked(global.fetch);
    fetchMock.mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.includes('/comments/video/')) {
        return createResponse(
          commentData.map((comment) => ({
            ...comment,
            liked_by_current_user: likedCommentIds.has(comment.comment_id),
          }))
        );
      }
      if (url.includes('/comments/likeComment')) {
        const commentId = Number(new URL(url, 'http://localhost').searchParams.get('comment_id'));
        const wasLiked = likedCommentIds.has(commentId);
        if (wasLiked) likedCommentIds.delete(commentId);
        else likedCommentIds.add(commentId);
        commentData = commentData.map((comment) =>
          comment.comment_id === commentId ? { ...comment, likes: comment.likes + (wasLiked ? -1 : 1) } : comment
        );
        const updatedComment = commentData.find((comment) => comment.comment_id === commentId);
        return createResponse({ ...updatedComment, liked_by_current_user: !wasLiked });
      }
      if (url.includes('/comments/replyComment')) {
        commentData = [...commentData, replyComment];
        return createResponse({});
      }
      if (url.endsWith('/comments') && init?.method === 'POST') {
        commentData = [...commentData, { ...rootComment, comment_id: 9, textt: 'New comment' }];
        return createResponse({});
      }
      return createResponse([]);
    });
    render(<VideoDetail video={video} onBack={jest.fn()} />);

    expect(await screen.findByText('Root comment')).toBeInTheDocument();
    const rootCommentElement = screen.getByText('Root comment').closest('li');
    expect(rootCommentElement).not.toBeNull();
    await user.click(within(rootCommentElement as HTMLElement).getAllByRole('button', { name: 'Responder' })[0]);
    expect(screen.getByText('Respondiendo a Ada Lovelace')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Añade un comentario'), 'A reply');
    await user.click(screen.getByRole('button', { name: 'Publicar respuesta' }));
    expect(await screen.findByText('Reply comment')).toBeInTheDocument();
    expect(
      fetchMock.mock.calls.some(([input, init]) => {
        const [requestPath, query] = String(input).split('?');
        return (
          requestPath.endsWith('/comments/replyComment') &&
          new URLSearchParams(query).get('content') === 'A reply' &&
          init?.method === 'POST'
        );
      })
    ).toBe(true);

    const replyElement = screen.getByText('Reply comment').closest('li');
    expect(replyElement).not.toBeNull();
    const replyLikeButton = within(replyElement as HTMLElement).getByRole('button', {
      name: 'Me gusta el comentario',
    });
    await user.click(replyLikeButton);
    const likedReplyButton = await within(replyElement as HTMLElement).findByRole('button', {
      name: 'Quitar me gusta del comentario',
    });
    expect(likedReplyButton).toHaveTextContent('1 me gusta');

    const commentLikeButton = within(rootCommentElement as HTMLElement).getAllByRole('button', {
      name: 'Me gusta el comentario',
    })[0];
    expect(commentLikeButton).toHaveTextContent('20 me gusta');
    expect(commentLikeButton).toHaveAttribute('aria-pressed', 'false');
    await user.click(commentLikeButton);
    const likedCommentButton = within(rootCommentElement as HTMLElement).getAllByRole('button', {
      name: 'Quitar me gusta del comentario',
    })[0];
    expect(likedCommentButton).toHaveAttribute('aria-pressed', 'true');
    expect(likedCommentButton).toHaveTextContent('21 me gusta');
    await user.click(likedCommentButton);
    const unlikedCommentButton = within(rootCommentElement as HTMLElement).getAllByRole('button', {
      name: 'Me gusta el comentario',
    })[0];
    expect(unlikedCommentButton).toHaveAttribute('aria-pressed', 'false');
    expect(unlikedCommentButton).toHaveTextContent('20 me gusta');
    await user.click(screen.getByRole('link', { name: 'Ada Lovelace' }));
    expect(window.location.pathname).toBe('/channel/42');
    window.history.pushState({}, '', '/');

    await user.click(within(rootCommentElement as HTMLElement).getAllByRole('button', { name: 'Responder' })[0]);
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    await user.type(screen.getByLabelText('Añade un comentario'), 'A root comment');
    await user.click(screen.getByRole('button', { name: 'Publicar comentario' }));
    expect(await screen.findByText('New comment')).toBeInTheDocument();
    expect(
      fetchMock.mock.calls.some(
        ([input, init]) =>
          String(input).endsWith('/comments') && init?.method === 'POST' && String(init.body).includes('A root comment')
      )
    ).toBe(true);
  });

  it('keeps the existing count and state when the comment-like request fails', async () => {
    const user = userEvent.setup();
    const comment = {
      comment_id: 7,
      user_id: 42,
      father_comment_id: -1,
      likes: 20,
      textt: 'Historical likes',
      liked_by_current_user: false,
    };
    const fetchMock = jest.mocked(global.fetch);
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/comments/video/')) return createResponse([comment]);
      if (url.includes('/comments/likeComment')) return createResponse({}, false);
      return createResponse([]);
    });

    render(<VideoDetail video={video} onBack={jest.fn()} />);
    const likeButton = await screen.findByRole('button', { name: 'Me gusta el comentario' });
    fetchMock.mockClear();
    await user.click(likeButton);

    expect(await screen.findByRole('alert')).toHaveTextContent('No se ha podido actualizar el like.');
    expect(likeButton).toHaveTextContent('20 me gusta');
    expect(likeButton).toHaveAttribute('aria-pressed', 'false');
  });

  it('prevents overlapping like requests for the same comment', async () => {
    const user = userEvent.setup();
    const comment = {
      comment_id: 7,
      user_id: 42,
      father_comment_id: -1,
      likes: 20,
      textt: 'Historical likes',
      liked_by_current_user: false,
    };
    let resolveLikeRequest: (response: Response) => void = () => undefined;
    const pendingResponse = new Promise<Response>((resolve) => {
      resolveLikeRequest = resolve;
    });
    const fetchMock = jest.mocked(global.fetch);
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/comments/video/')) return createResponse([comment]);
      if (url.includes('/comments/likeComment')) return pendingResponse;
      return createResponse([]);
    });

    render(<VideoDetail video={video} onBack={jest.fn()} />);
    const likeButton = await screen.findByRole('button', { name: 'Me gusta el comentario' });
    fetchMock.mockClear();
    await user.click(likeButton);
    expect(likeButton).toBeDisabled();
    await user.click(likeButton);
    expect(fetchMock.mock.calls.filter(([input]) => String(input).includes('/comments/likeComment'))).toHaveLength(1);

    resolveLikeRequest(createResponse({ ...comment, likes: 21, liked_by_current_user: true }));
    await waitFor(() => {
      expect(likeButton).toBeEnabled();
      expect(likeButton).toHaveTextContent('21 me gusta');
    });
    expect(likeButton).toHaveAttribute('aria-pressed', 'true');
  });

  it('restores the original like count and reports a failed video like', async () => {
    const user = userEvent.setup();
    jest.mocked(global.fetch).mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/comments/video/')) return createResponse([]);
      if (url.includes('/videos/video-1/like')) return createResponse({}, false);
      return createResponse([]);
    });
    render(<VideoDetail video={video} onBack={jest.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Me gusta' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('No se ha podido actualizar el like del vídeo.');
    expect(screen.getByRole('button', { name: 'Me gusta' })).toHaveTextContent('4');
  });

  it('renders an accessible fallback avatar for a comment and links to the channel', async () => {
    jest.spyOn(global, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/comments/video/')) {
        return {
          ok: true,
          json: async () => [
            {
              comment_id: 1,
              user_id: 42,
              father_comment_id: -1,
              likes: 0,
              textt: 'Comentario visible',
              author: 'Ada Lovelace',
              timestamp: 1790785620,
              avatar_url: null,
            },
          ],
        } as Response;
      }
      if (url.includes('/auth/me')) {
        return { ok: true, json: async () => ({ user_id: '1', channel_id: null, username: 'viewer' }) } as Response;
      }
      if (url.includes('/channels/me')) {
        return { ok: false, json: async () => null } as Response;
      }
      return { ok: true, json: async () => [] } as Response;
    });

    render(<VideoDetail video={video} onBack={jest.fn()} />);

    expect(await screen.findByRole('img', { name: 'Foto de perfil de Ada Lovelace' })).toHaveTextContent('AL');
    expect(screen.getByRole('link', { name: 'Ada Lovelace' })).toHaveAttribute('href', '/channel/42');
  });
});
