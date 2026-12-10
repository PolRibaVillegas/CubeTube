import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from '../../App';
import type { Video } from '../../types/video';

jest.mock('../../App.css', () => ({}));
jest.mock('../../store/useAuthStore', () => ({
  checkAuth: jest.fn(),
  logout: jest.fn(),
  setAuthenticatedUser: jest.fn(),
  setChannel: jest.fn(),
  useAuthStore: () => ({
    user: { user_id: '42', username: 'viewer', email: 'viewer@example.com' },
    channel: null,
  }),
}));
jest.mock('../Header/Header', () => ({
  Header: ({
    onLogin,
    onLogout,
    onMyChannel,
  }: {
    onLogin: () => void;
    onLogout: () => void;
    onMyChannel: () => void;
  }) => (
    <nav>
      <button onClick={onLogin}>Mock login</button>
      <button onClick={onLogout}>Mock logout</button>
      <button onClick={onMyChannel}>Mock my channel</button>
    </nav>
  ),
}));
jest.mock('../VideoDetail/VideoDetail', () => ({
  VideoDetail: ({
    video,
    onBack,
    onViewStatistics,
  }: {
    video: Video;
    onBack: () => void;
    onViewStatistics: (video: Video) => void;
  }) => (
    <div data-testid="video-detail" data-video-id={video.id}>
      {video.title}
      <button onClick={onBack}>Mock video back</button>
      <button onClick={() => onViewStatistics(video)}>Mock video stats</button>
    </div>
  ),
}));
jest.mock('../../pages/Home', () => ({
  Home: ({ onVideoSelect }: { onVideoSelect: (video: Video) => void }) => (
    <button onClick={() => onVideoSelect(createVideo('selected'))}>Mock home select</button>
  ),
}));
jest.mock('../../pages/Auth', () => ({
  Auth: ({
    onAuthenticated,
    onBack,
  }: {
    onAuthenticated: (user: { user_id: string; username: string; email: string }) => void;
    onBack: () => void;
  }) => (
    <>
      <button onClick={onBack}>Mock auth back</button>
      <button onClick={() => onAuthenticated({ user_id: '42', username: 'viewer', email: 'viewer@example.com' })}>
        Mock authenticate
      </button>
    </>
  ),
}));
jest.mock('../ChannelPage/ChannelPage', () => ({
  ChannelPage: ({
    userId,
    onVideoSelect,
    onBack,
  }: {
    userId: string;
    onVideoSelect: (video: Video) => void;
    onBack: () => void;
  }) => (
    <>
      <span data-testid="channel-user-id">{userId}</span>
      <button onClick={() => onVideoSelect(createVideo('channel-selected'))}>Mock channel select</button>
      <button onClick={onBack}>Mock channel back</button>
    </>
  ),
}));
jest.mock('../../pages/VideoAnalytics', () => ({
  VideoAnalytics: ({ videoId, onBack }: { videoId: string; onBack: () => void }) => (
    <>
      <span data-testid="analytics-video-id">{videoId}</span>
      <button onClick={onBack}>Mock analytics back</button>
    </>
  ),
}));

const createVideo = (id: string): Video => ({
  id,
  title: `Video ${id}`,
  description: 'Description',
  url: `/media/${id}.mp4`,
  duration: 60,
  views: 0,
  likes: 0,
});

const createResponse = (data: unknown, ok = true) =>
  ({
    ok,
    json: async () => data,
  }) as Response;

const createBackendVideo = (id: string) => ({
  video_id: id,
  title: `Video ${id}`,
  description: 'Description',
  url: `/media/${id}.mp4`,
  duration: 60,
  views: 0,
  likes: 0,
});

describe('App direct video routes', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/watch/first');
    jest.mocked(global.fetch).mockReset();
  });

  afterEach(() => {
    window.history.pushState({}, '', '/');
  });

  it('fetches the changed route ID and ignores an earlier request that completes late', async () => {
    let firstRequestSignal: AbortSignal | undefined;
    jest.mocked(global.fetch).mockImplementation((input, init) => {
      const requestUrl = String(input);
      if (requestUrl.endsWith('/videos/first')) {
        return new Promise<Response>((_resolve, reject) => {
          firstRequestSignal = init?.signal as AbortSignal;
          firstRequestSignal.addEventListener('abort', () => {
            const abortError = new Error('Request aborted');
            abortError.name = 'AbortError';
            reject(abortError);
          });
        });
      }
      if (requestUrl.endsWith('/videos/second')) {
        return Promise.resolve(createResponse(createBackendVideo('second')));
      }
      return Promise.reject(new Error(`Unexpected request: ${requestUrl}`));
    });

    render(<App />);
    expect(screen.getByRole('status')).toHaveTextContent('Cargando vídeo...');

    expect(global.fetch).toHaveBeenCalledWith(
      'other/videos/first',
      expect.objectContaining({ headers: { Accept: 'application/json' }, signal: expect.any(AbortSignal) })
    );
    window.history.pushState({}, '', '/watch/second');
    fireEvent(window, new PopStateEvent('popstate'));

    expect(await screen.findByTestId('video-detail')).toHaveTextContent('Video second');
    expect(firstRequestSignal?.aborted).toBe(true);
    expect(screen.getByTestId('video-detail')).toHaveAttribute('data-video-id', 'second');
    expect(global.fetch).toHaveBeenCalledWith('other/videos/second', expect.any(Object));
    await waitFor(() => {
      expect(screen.getByTestId('video-detail')).toHaveTextContent('Video second');
    });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('navigates to my channel after opening a related video route', async () => {
    jest.mocked(global.fetch).mockImplementation(async (input) => {
      const requestUrl = String(input);
      if (requestUrl.endsWith('/videos/first')) {
        return createResponse(createBackendVideo('first'));
      }
      if (requestUrl.endsWith('/videos/second')) {
        return createResponse(createBackendVideo('second'));
      }
      return Promise.reject(new Error(`Unexpected request: ${requestUrl}`));
    });

    render(<App />);
    expect(await screen.findByTestId('video-detail')).toHaveAttribute('data-video-id', 'first');

    window.history.pushState({}, '', '/watch/second');
    fireEvent(window, new PopStateEvent('popstate'));
    expect(await screen.findByTestId('video-detail')).toHaveAttribute('data-video-id', 'second');

    fireEvent.click(screen.getByRole('button', { name: 'Mock my channel' }));
    expect(screen.getByTestId('channel-user-id')).toHaveTextContent('42');
  });

  it('displays a load error instead of leaving the page in its loading state', async () => {
    jest.mocked(global.fetch).mockResolvedValue(createResponse(createBackendVideo('first'), false));

    render(<App />);

    expect(await screen.findByRole('alert')).toHaveTextContent('No se ha podido cargar el vídeo.');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('keeps the existing app navigation and video callbacks working', async () => {
    jest.mocked(global.fetch).mockResolvedValue(createResponse(createBackendVideo('selected')));
    window.history.pushState({}, '', '/');
    render(<App />);

    await screen.findByRole('button', { name: 'Mock home select' });
    fireEvent.click(screen.getByRole('button', { name: 'Mock home select' }));
    expect(screen.getByTestId('video-detail')).toHaveTextContent('Video selected');

    fireEvent.click(screen.getByRole('button', { name: 'Mock video stats' }));
    expect(screen.getByTestId('analytics-video-id')).toHaveTextContent('selected');
    fireEvent.click(screen.getByRole('button', { name: 'Mock analytics back' }));

    fireEvent.click(screen.getByRole('button', { name: 'Mock login' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mock auth back' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mock login' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mock authenticate' }));

    fireEvent.click(screen.getByRole('button', { name: 'Mock my channel' }));
    expect(screen.getByTestId('channel-user-id')).toHaveTextContent('42');
    fireEvent.click(screen.getByRole('button', { name: 'Mock channel select' }));
    expect(screen.getByTestId('video-detail')).toHaveTextContent('Video channel-selected');
    fireEvent.click(screen.getByRole('button', { name: 'Mock video back' }));

    fireEvent.click(screen.getByRole('button', { name: 'Mock my channel' }));
    expect(screen.getByTestId('channel-user-id')).toHaveTextContent('42');
    fireEvent.click(screen.getByRole('button', { name: 'Mock channel back' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mock logout' }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Mock home select' })).toBeInTheDocument();
    });
  });
});
