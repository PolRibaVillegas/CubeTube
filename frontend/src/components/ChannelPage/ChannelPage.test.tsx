import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ChannelPage } from './ChannelPage';
import { createVideo, useVideoStore } from '../../hooks/useVideoStore';

jest.mock('../../hooks/useVideoStore', () => ({
  createVideo: jest.fn(),
  useVideoStore: jest.fn(),
}));

const mockedStore = jest.mocked(useVideoStore);
const mockedCreateVideo = jest.mocked(createVideo);

beforeEach(() => {
  mockedStore.mockReturnValue({ videos: [], isLoading: false, error: null });
  mockedCreateVideo.mockResolvedValue({
    id: '4',
    title: 'Nuevo',
    description: 'Descripción',
    url: 'https://example.com/video.mp4',
    duration: 10,
    views: 0,
    likes: 0,
  });
  jest.spyOn(global, 'fetch').mockImplementation(async (input) => {
    if (String(input).includes('/users/')) {
      return { ok: true, json: async () => ({ user_id: '1', channel_id: '2', username: 'victor' }) } as Response;
    }
    return {
      ok: true,
      json: async () => ({
        channel_id: '2',
        channel_name: 'Canal',
        channel_description: 'Descripción',
        total_videos: 0,
        total_subscribers: 0,
        video_ids: [],
      }),
    } as Response;
  });
});

afterEach(() => jest.restoreAllMocks());

it('shows the user and uploads a video from the channel', async () => {
  render(<ChannelPage userId="1" onVideoSelect={jest.fn()} onBack={jest.fn()} />);
  await screen.findByRole('heading', { name: 'victor' });

  fireEvent.change(screen.getByLabelText('Título'), { target: { value: 'Nuevo' } });
  fireEvent.change(screen.getByLabelText('URL del vídeo'), { target: { value: 'https://example.com/video.mp4' } });
  fireEvent.change(screen.getByLabelText('Duración (segundos)'), { target: { value: '10' } });
  fireEvent.click(screen.getByRole('button', { name: 'Subir vídeo' }));

  await waitFor(() => expect(mockedCreateVideo).toHaveBeenCalledWith(expect.objectContaining({ author: '1' })));
});
