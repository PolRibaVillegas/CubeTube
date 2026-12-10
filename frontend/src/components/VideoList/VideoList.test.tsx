import '@testing-library/jest-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { VideoList } from './VideoList';
import type { Video } from '../../types/video';

const videos: Video[] = [
  {
    id: 'video-1',
    title: 'Primer video',
    description: 'Descripción del primer video',
    url: '/media/video-1.mp4',
    duration: 120,
    views: 10,
    likes: 4,
  },
  {
    id: 'video-2',
    title: 'Segundo video',
    description: 'Descripción del segundo video',
    url: '/media/video-2.mp4',
    duration: 95,
    views: 7,
    likes: 2,
  },
  ...Array.from({ length: 5 }, (_, index) => ({
    id: `video-${index + 3}`,
    title: `Video ${index + 3}`,
    description: 'Descripción',
    url: `/media/video-${index + 3}.mp4`,
    duration: 90,
    views: 20 - index,
    likes: 1,
  })),
  {
    id: 'video-8',
    title: 'Video fuera de los más vistos',
    description: 'Descripción',
    url: '/media/video-8.mp4',
    duration: 90,
    views: 1,
    likes: 1,
  },
];

describe('VideoList', () => {
  const playMock = jest.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
  const pauseMock = jest.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);

  beforeEach(() => {
    playMock.mockClear();
    pauseMock.mockClear();
    jest.mocked(global.fetch).mockReset();
    jest.mocked(global.fetch).mockResolvedValue({
      ok: true,
      json: async () => ({ videos: [], has_more: false }),
    } as Response);
    jest.useRealTimers();
  });

  afterAll(() => {
    playMock.mockRestore();
    pauseMock.mockRestore();
  });

  it('shows the loading state while the search is debounced', () => {
    jest.useFakeTimers();
    jest.mocked(global.fetch).mockImplementation(() => new Promise(() => undefined));
    render(<VideoList />);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'advent' } });

    expect(screen.getByRole('status')).toHaveTextContent('Cargando videos...');
  });

  it('shows the loading state when videos are loading', () => {
    render(<VideoList videos={[]} isLoading />);

    expect(screen.getByRole('status')).toHaveTextContent('Cargando videos...');
  });

  it('shows the supplied error when videos fail to load', () => {
    render(<VideoList videos={[]} error="No se han podido cargar los videos." />);

    expect(screen.getByRole('alert')).toHaveTextContent('No se han podido cargar los videos.');
  });

  it('loads random videos on initial page entry', async () => {
    jest.mocked(global.fetch).mockResolvedValue({
      ok: true,
      json: async () => ({
        videos: [
          {
            id: 'random-video',
            title: 'Random home video',
            description: '',
            url: '/media/random-video.mp4',
            duration: 120,
            views: 10,
            likes: 2,
          },
        ],
        has_more: true,
      }),
    } as Response);
    await act(async () => {
      render(<VideoList />);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(await screen.findByRole('heading', { name: 'Random home video' })).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledWith(
      'other/videos/random?limit=8',
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );
  });

  it('shows an empty state when the random initial selection is empty', async () => {
    await act(async () => {
      render(<VideoList />);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(await screen.findByText('Escribe para buscar videos.')).toBeInTheDocument();
  });

  it('shows the error state for a failed search', async () => {
    jest.useFakeTimers();
    jest
      .mocked(global.fetch)
      .mockImplementation(async (input) =>
        String(input).includes('/videos/search')
          ? ({ ok: false } as Response)
          : ({ ok: true, json: async () => ({ videos: [], has_more: false }) } as Response)
      );

    render(<VideoList />);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'advent' } });
    await act(async () => {
      jest.advanceTimersByTime(750);
    });

    expect(await screen.findByRole('alert')).toHaveTextContent('No se han podido buscar los videos.');
  });

  it('renders the eight most-viewed videos with playable media and titles only', () => {
    render(<VideoList videos={videos} />);

    expect(screen.getByRole('list')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(8);
    expect(screen.getAllByLabelText(/^Reproducir/)).toHaveLength(8);
    expect(screen.getByRole('heading', { name: 'Video 3' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Primer video' })).toBeInTheDocument();
    expect(screen.queryByText('Descripción del segundo video')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'View more' })).not.toBeInTheDocument();
  });

  it('filters videos by title', async () => {
    const user = userEvent.setup();
    render(<VideoList videos={videos} />);

    await user.type(screen.getByRole('searchbox'), 'fuera de los más vistos');

    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByRole('heading', { name: 'Video fuera de los más vistos' })).toBeInTheDocument();
    expect(screen.getByLabelText('Reproducir Video fuera de los más vistos')).toBeInTheDocument();
  });

  it('searches titles without case sensitivity or surrounding whitespace', async () => {
    const user = userEvent.setup();
    render(<VideoList videos={videos} />);

    await user.type(screen.getByRole('searchbox', { name: 'Buscar videos' }), '  PRIMER VIDEO  ');

    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByRole('heading', { name: 'Primer video' })).toBeInTheDocument();
  });

  it('calls the selection handler when a video is opened', async () => {
    const user = userEvent.setup();
    const onVideoSelect = jest.fn();
    render(<VideoList videos={videos} onVideoSelect={onVideoSelect} />);

    await user.click(screen.getByRole('button', { name: 'Ver Primer video' }));

    expect(onVideoSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'video-1' }));
  });

  it('shows a message when no videos match the search', () => {
    render(<VideoList videos={videos} />);

    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'missing video' } });

    expect(screen.getByRole('status')).toHaveTextContent('No se encontraron videos.');
  });

  it('debounces API title searches by 0.75 seconds and shows returned matches', async () => {
    jest.useFakeTimers();
    jest.mocked(global.fetch).mockImplementation(async (input) =>
      String(input).includes('/videos/search')
        ? ({
            ok: true,
            json: async () => [
              {
                id: 'api-video-1',
                title: 'The Galactic Adventure',
                description: '',
                url: '/media/api-video-1.mp4',
                duration: 120,
                views: 10,
                likes: 2,
              },
            ],
          } as Response)
        : ({ ok: true, json: async () => ({ videos: [], has_more: false }) } as Response)
    );
    render(<VideoList />);

    expect(await screen.findByRole('button', { name: 'No more videos' })).toBeInTheDocument();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'ad' } });
    expect(screen.queryByRole('button', { name: 'No more videos' })).not.toBeInTheDocument();
    act(() => {
      jest.advanceTimersByTime(500);
    });

    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'advent' } });
    act(() => {
      jest.advanceTimersByTime(749);
    });
    expect(
      jest.mocked(global.fetch).mock.calls.filter(([input]) => String(input).includes('/videos/search'))
    ).toHaveLength(0);

    await act(async () => {
      jest.advanceTimersByTime(1);
    });
    expect(await screen.findByRole('heading', { name: 'The Galactic Adventure' })).toBeInTheDocument();
    const searchCalls = jest
      .mocked(global.fetch)
      .mock.calls.filter(([input]) => String(input).includes('/videos/search'));
    expect(searchCalls).toHaveLength(1);
    expect(searchCalls[0][0]).toBe('other/videos/search?query=advent');
    expect(searchCalls[0][1]).toEqual(expect.objectContaining({ signal: expect.any(AbortSignal) }));
  });

  it('loads eight additional random videos without duplicates and disables the button when exhausted', async () => {
    const makeRandomVideo = (id: number) => ({
      id: `random-${id}`,
      title: `Random video ${id}`,
      description: '',
      url: `/media/random-${id}.mp4`,
      duration: 120,
      views: id,
      likes: 2,
    });
    jest.mocked(global.fetch).mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('exclude=')) {
        return {
          ok: true,
          json: async () => ({
            videos: Array.from({ length: 8 }, (_, index) => makeRandomVideo(index + 9)),
            has_more: false,
          }),
        } as Response;
      }
      return {
        ok: true,
        json: async () => ({
          videos: Array.from({ length: 8 }, (_, index) => makeRandomVideo(index + 1)),
          has_more: true,
        }),
      } as Response;
    });

    await act(async () => {
      render(<VideoList />);
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(screen.getAllByRole('listitem')).toHaveLength(8);

    fireEvent.click(screen.getByRole('button', { name: 'Load more videos' }));
    expect(await screen.findByRole('heading', { name: 'Random video 16' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(16);
    expect(screen.getAllByRole('heading', { name: /^Random video/ }).map((heading) => heading.textContent)).toEqual([
      'Random video 1',
      'Random video 2',
      'Random video 3',
      'Random video 4',
      'Random video 5',
      'Random video 6',
      'Random video 7',
      'Random video 8',
      'Random video 9',
      'Random video 10',
      'Random video 11',
      'Random video 12',
      'Random video 13',
      'Random video 14',
      'Random video 15',
      'Random video 16',
    ]);
    expect(screen.getByRole('button', { name: 'No more videos' })).toBeDisabled();
    const loadMoreRequest = jest
      .mocked(global.fetch)
      .mock.calls.map(([input]) => String(input))
      .find((url) => url.includes('exclude='));
    expect(loadMoreRequest).toContain('limit=8');
    expect(loadMoreRequest).toContain('exclude=random-1');
    expect(loadMoreRequest).toContain('exclude=random-8');
  });

  it('previews a video while hovering and resets it when leaving', () => {
    render(<VideoList videos={videos} />);
    const video = screen.getAllByLabelText(/^Reproducir/)[0];

    fireEvent.mouseEnter(video);
    expect(playMock).toHaveBeenCalledTimes(1);
    expect(video).toHaveProperty('muted', true);

    fireEvent.mouseLeave(video);
    expect(pauseMock).toHaveBeenCalledTimes(1);
    expect(video).toHaveProperty('currentTime', 0);
  });

  it('renders a thumbnail instead of the video preview when available', () => {
    const videoWithThumbnail = { ...videos[0], thumbnailUrl: '/media/video-1.thumb.webp' };

    render(<VideoList videos={[videoWithThumbnail]} />);

    expect(screen.getByRole('img', { name: 'Miniatura de Primer video' })).toHaveAttribute(
      'src',
      '/media/video-1.thumb.webp'
    );
    expect(screen.queryByLabelText('Reproducir Primer video')).not.toBeInTheDocument();
  });

  it('reveals eight more channel videos each time View more is clicked', () => {
    const manyVideos: Video[] = Array.from({ length: 30 }, (_, index) => ({
      id: `video-${index}`,
      title: `Video ${index}`,
      description: 'Descripción',
      url: `/media/video-${index}.mp4`,
      duration: 90,
      views: 30 - index,
      likes: 1,
    }));

    render(<VideoList videos={manyVideos} />);

    expect(screen.getAllByRole('listitem')).toHaveLength(8);
    fireEvent.click(screen.getByRole('button', { name: 'View more' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(16);
    fireEvent.click(screen.getByRole('button', { name: 'View more' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(24);
    fireEvent.click(screen.getByRole('button', { name: 'View more' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(30);
    expect(screen.queryByRole('button', { name: 'View more' })).not.toBeInTheDocument();
  });
});
