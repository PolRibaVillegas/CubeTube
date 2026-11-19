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
    jest.spyOn(global, 'fetch').mockImplementation(async (input) => {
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
        return { ok: true, json: async () => ({ likes: 5 }) } as Response;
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
    render(<VideoDetail video={video} onBack={jest.fn()} />);

    expect(screen.getByRole('heading', { name: 'Un vídeo' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Me gusta' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Me gusta' })).toHaveTextContent('4');
    expect(screen.getByLabelText('Un vídeo', { selector: 'video' })).toHaveAttribute('controls');
    await user.click(screen.getByRole('button', { name: 'Me gusta' }));
    await user.click(screen.getByRole('button', { name: 'Suscribirse' }));

    expect(screen.getByRole('button', { name: /Quitar like/ })).toHaveTextContent('5');
    expect(screen.getByRole('button', { name: 'Suscrito' })).toBeInTheDocument();
  });

  it('renders an accessible fallback avatar for a comment and links to the channel', async () => {
    jest.spyOn(global, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/comments/video/')) {
        return {
          ok: true,
          json: async () => [{
            comment_id: 1,
            user_id: 42,
            father_comment_id: -1,
            likes: 0,
            textt: 'Comentario visible',
            author: 'Ada Lovelace',
            timestamp: 1790785620,
            avatar_url: null,
          }],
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
