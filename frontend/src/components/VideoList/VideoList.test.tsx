import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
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
  });

  afterAll(() => {
    playMock.mockRestore();
    pauseMock.mockRestore();
  });

  it('shows the loading state', () => {
    render(<VideoList videos={[]} isLoading />);

    expect(screen.getByRole('status')).toHaveTextContent('Cargando vídeos...');
  });

  it('shows an empty-state message when there are no videos', () => {
    render(<VideoList videos={[]} />);

    expect(screen.getByText('No hay videos disponibles.')).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('shows the error state', () => {
    render(<VideoList videos={[]} error="No se han podido cargar los videos." />);

    expect(screen.getByRole('alert')).toHaveTextContent('No se han podido cargar los videos.');
  });

  it('renders the six most-viewed videos with playable media and titles only', () => {
    render(<VideoList videos={videos} />);

    expect(screen.getByRole('list')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(6);
    expect(screen.getAllByLabelText(/^Reproducir/)).toHaveLength(6);
    expect(screen.getByRole('heading', { name: 'Video 3' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Primer video' })).toBeInTheDocument();
    expect(screen.queryByText('Descripción del segundo video')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'View more' })).toBeInTheDocument();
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

  it('reveals 18 more videos each time View more is clicked', () => {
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

    expect(screen.getAllByRole('listitem')).toHaveLength(6);
    fireEvent.click(screen.getByRole('button', { name: 'View more' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(24);
    fireEvent.click(screen.getByRole('button', { name: 'View more' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(30);
    expect(screen.queryByRole('button', { name: 'View more' })).not.toBeInTheDocument();
  });
});
