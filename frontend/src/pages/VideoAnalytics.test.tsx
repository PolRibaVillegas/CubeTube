import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { VideoAnalytics } from './VideoAnalytics';

const statistics = {
  video_id: 'video-1',
  title: 'Vídeo analizado',
  description: 'Descripción',
  duration: 95,
  views: 12,
  likes: 3,
  view_dates: [],
};

describe('VideoAnalytics', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('loads analytics for the selected video and supports returning to the list', async () => {
    const user = userEvent.setup();
    const onBack = jest.fn();
    const fetchMock = jest.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => statistics,
    } as Response);
    render(<VideoAnalytics videoId="video/1" onBack={onBack} />);

    expect(await screen.findByRole('heading', { name: 'Vídeo analizado' })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      'other/videos/video%2F1/statistics',
      expect.objectContaining({
        method: 'GET',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      })
    );
    expect(screen.getByText('Visualizaciones totales').nextElementSibling).toHaveTextContent('12');

    await user.click(screen.getByRole('button', { name: '← Volver a vídeos' }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('shows an error when the analytics request fails', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue({
      ok: false,
      json: async () => ({}),
    } as Response);
    render(<VideoAnalytics videoId="video-1" onBack={jest.fn()} />);

    expect(await screen.findByRole('alert')).toHaveTextContent('No se han podido cargar las estadísticas.');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('requests analytics again when the selected video changes', async () => {
    const fetchMock = jest.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => statistics,
    } as Response);
    fetchMock.mockClear();
    const { rerender } = render(<VideoAnalytics videoId="video-1" onBack={jest.fn()} />);

    expect(await screen.findByRole('heading', { name: 'Vídeo analizado' })).toBeInTheDocument();
    rerender(<VideoAnalytics videoId="video-2" onBack={jest.fn()} />);

    expect(fetchMock.mock.calls.some(([input]) => String(input) === 'other/videos/video-1/statistics')).toBe(true);
    expect(fetchMock.mock.calls.some(([input]) => String(input) === 'other/videos/video-2/statistics')).toBe(true);
  });
});
