import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { VideoDetail } from './VideoDetail';
import type { Video } from '../../types/video';

const video: Video = {
  id: 'video-1',
  title: 'Un vídeo',
  description: 'Una descripción',
  url: '/media/video-1.mp4',
  duration: 120,
  views: 10,
  likes: 4,
};

describe('VideoDetail', () => {
  beforeEach(() => {
    jest.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => [],
    } as Response);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('uses native video controls and updates like and subscription state', async () => {
    const user = userEvent.setup();
    render(<VideoDetail video={video} onBack={jest.fn()} />);

    expect(screen.getByRole('heading', { name: 'Un vídeo' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Me gusta' })).toBeInTheDocument();
    expect(screen.getByLabelText('Un vídeo', { selector: 'video' })).toHaveAttribute('controls');
    await user.click(screen.getByRole('button', { name: 'Me gusta' }));
    await user.click(screen.getByRole('button', { name: 'Suscribirse' }));

    expect(screen.getByRole('button', { name: /Quitar like/ })).toHaveTextContent('5');
    expect(screen.getByRole('button', { name: 'Suscrito' })).toBeInTheDocument();
  });
});
