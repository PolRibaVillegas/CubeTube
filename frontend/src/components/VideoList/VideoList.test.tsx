import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { VideoList } from './VideoList';
import type { Video } from '../../types/video';

jest.mock('../../hooks/useVideoStore', () => ({
  useVideoStore: jest.fn(),
}));

import { useVideoStore } from '../../hooks/useVideoStore';

const mockedUseVideoStore = jest.mocked(useVideoStore);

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
];

describe('VideoList', () => {
  beforeEach(() => {
    mockedUseVideoStore.mockReturnValue({
      videos: [],
      isLoading: false,
      error: null,
    });
  });

  it('shows the loading state', () => {
    mockedUseVideoStore.mockReturnValue({
      videos: [],
      isLoading: true,
      error: null,
    });

    render(<VideoList />);

    expect(screen.getByRole('status')).toHaveTextContent('Cargando videos...');
  });

  it('shows an empty-state message when there are no videos', () => {
    render(<VideoList />);

    expect(screen.getByText('No hay videos disponibles.')).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('renders every video in the list', () => {
    render(<VideoList videos={videos} />);

    expect(screen.getByRole('list')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('heading', { name: 'Primer video' })).toBeInTheDocument();
    expect(screen.getByText('Descripción del segundo video')).toBeInTheDocument();
  });
});
