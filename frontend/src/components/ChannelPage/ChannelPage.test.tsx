import '@testing-library/jest-dom';
import userEvent from '@testing-library/user-event';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ChannelPage } from './ChannelPage';
import { createVideo, uploadVideo, useVideoStore } from '../../hooks/useVideoStore';
import { useAuthStore } from '../../store/useAuthStore';

jest.mock('../../hooks/useVideoStore', () => ({
  createVideo: jest.fn(),
  uploadVideo: jest.fn(),
  useVideoStore: jest.fn(),
}));
jest.mock('../../store/useAuthStore', () => ({
  useAuthStore: jest.fn(),
}));

const mockedStore = jest.mocked(useVideoStore);
const mockedCreateVideo = jest.mocked(createVideo);
const mockedUploadVideo = jest.mocked(uploadVideo);
const mockedAuthStore = jest.mocked(useAuthStore);

beforeEach(() => {
  mockedStore.mockReturnValue({ videos: [], isLoading: false, error: null });
  mockedAuthStore.mockReturnValue({
    user: { user_id: '1', channel_id: '2', username: 'victor' },
    channel: null,
    isLoading: false,
    error: null,
  });
  mockedCreateVideo.mockResolvedValue({
    id: '4',
    title: 'Nuevo',
    description: 'Descripción',
    url: 'https://example.com/video.mp4',
    duration: 10,
    views: 0,
    likes: 0,
  });
  mockedUploadVideo.mockResolvedValue({
    id: '5',
    title: 'Archivo nuevo',
    description: 'Descripción',
    url: 'http://localhost:8080/media/5.mp4',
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

  await userEvent.click(screen.getByRole('button', { name: 'Subir vídeo' }));
  fireEvent.change(screen.getByLabelText('Título'), { target: { value: 'Nuevo' } });
  fireEvent.change(screen.getByLabelText('URL del vídeo'), { target: { value: 'https://example.com/video.mp4' } });
  fireEvent.change(screen.getByLabelText('Duración (segundos)'), { target: { value: '10' } });
  fireEvent.click(screen.getByRole('button', { name: 'Subir vídeo' }));

  await waitFor(() => expect(mockedCreateVideo).toHaveBeenCalledWith(expect.objectContaining({ author: '1' })));
});

it('lets the channel owner edit the name and description together', async () => {
  const fetchMock = jest.mocked(global.fetch);
  fetchMock.mockImplementation(async (input, init) => {
    if (init?.method === 'PUT') {
      const updates = JSON.parse(String(init.body)) as {
        channel_name: string;
        channel_description: string;
      };
      return {
        ok: true,
        json: async () => ({
          channel_id: '2',
          ...updates,
          total_videos: 0,
          total_subscribers: 0,
          video_ids: [],
        }),
      } as Response;
    }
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

  render(<ChannelPage userId="1" onVideoSelect={jest.fn()} onBack={jest.fn()} />);
  await screen.findByRole('heading', { name: 'victor' });
  await userEvent.click(screen.getByRole('button', { name: 'Editar canal' }));

  await userEvent.clear(screen.getByLabelText('Nombre del canal'));
  await userEvent.type(screen.getByLabelText('Nombre del canal'), 'Canal actualizado');
  await userEvent.clear(screen.getByLabelText('Descripción'));
  await userEvent.type(screen.getByLabelText('Descripción'), 'Una nueva descripción');
  await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

  await waitFor(() =>
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/channels/2'),
      expect.objectContaining({
        method: 'PUT',
        credentials: 'include',
        body: JSON.stringify({
          channel_name: 'Canal actualizado',
          channel_description: 'Una nueva descripción',
        }),
      })
    )
  );
  expect(await screen.findByText('@Canal actualizado')).toBeInTheDocument();
  expect(screen.getByText('Una nueva descripción')).toBeInTheDocument();
  expect(screen.queryByLabelText('Nombre del canal')).not.toBeInTheDocument();
});

it('does not show channel editing controls to a different user', async () => {
  mockedAuthStore.mockReturnValue({
    user: { user_id: '2', channel_id: '3', username: 'victor' },
    channel: null,
    isLoading: false,
    error: null,
  });
  render(<ChannelPage userId="1" onVideoSelect={jest.fn()} onBack={jest.fn()} />);

  await screen.findByRole('heading', { name: 'victor' });

  expect(screen.queryByRole('button', { name: 'Editar canal' })).not.toBeInTheDocument();
});

it('uploads a selected video file as multipart data', async () => {
  render(<ChannelPage userId="1" onVideoSelect={jest.fn()} onBack={jest.fn()} />);
  await screen.findByRole('heading', { name: 'victor' });

  await userEvent.click(screen.getByRole('button', { name: 'Subir vídeo' }));
  const file = new File(['video'], 'lesson.mp4', { type: 'video/mp4' });
  fireEvent.change(screen.getByLabelText(/Seleccionar archivo de vídeo/i), { target: { files: [file] } });
  fireEvent.change(screen.getByLabelText('Título'), { target: { value: 'Archivo nuevo' } });
  fireEvent.change(screen.getByLabelText('Duración (segundos)'), { target: { value: '10' } });
  fireEvent.click(screen.getByRole('button', { name: 'Subir vídeo' }));

  await waitFor(() =>
    expect(mockedUploadVideo).toHaveBeenCalledWith({
      file,
      title: 'Archivo nuevo',
      description: '',
      duration: 10,
      author: '1',
    })
  );
});

it('previews and uploads a selected thumbnail with the video', async () => {
  Object.defineProperty(URL, 'createObjectURL', {
    configurable: true,
    value: jest.fn(() => 'blob:thumbnail'),
  });
  render(<ChannelPage userId="1" onVideoSelect={jest.fn()} onBack={jest.fn()} />);
  await screen.findByRole('heading', { name: 'victor' });

  await userEvent.click(screen.getByRole('button', { name: 'Subir vídeo' }));
  const file = new File(['video'], 'lesson.mp4', { type: 'video/mp4' });
  const thumbnail = new File(['thumbnail'], 'cover.webp', { type: 'image/webp' });
  fireEvent.change(screen.getByLabelText(/Seleccionar archivo de vídeo/i), { target: { files: [file] } });
  fireEvent.change(screen.getByLabelText(/Seleccionar miniatura del vídeo/i), { target: { files: [thumbnail] } });

  await waitFor(() => expect(screen.getByRole('img', { name: 'Vista previa de la miniatura' })).toBeInTheDocument());

  fireEvent.change(screen.getByLabelText('Título'), { target: { value: 'Archivo nuevo' } });
  fireEvent.click(screen.getByRole('button', { name: 'Subir vídeo' }));

  await waitFor(() => expect(mockedUploadVideo).toHaveBeenCalledWith(expect.objectContaining({ file, thumbnail })));
});

it('opens the avatar editor from the profile picture and hides inputs in the channel view', async () => {
  render(<ChannelPage userId="1" onVideoSelect={jest.fn()} onBack={jest.fn()} />);
  await screen.findByRole('heading', { name: 'victor' });

  expect(screen.queryByLabelText('URL de la foto')).not.toBeInTheDocument();
  expect(screen.queryByLabelText(/Seleccionar archivo de avatar/i)).not.toBeInTheDocument();

  await fireEvent.click(screen.getByRole('button', { name: 'Editar foto de perfil' }));

  expect(screen.getByRole('dialog', { name: 'Editar foto de perfil' })).toBeInTheDocument();
  expect(screen.queryByLabelText('URL de la foto')).not.toBeInTheDocument();
  expect(screen.getByLabelText(/Seleccionar archivo de avatar/i)).toBeInTheDocument();
});

it('keeps the upload form closed until the toggle is activated', async () => {
  render(<ChannelPage userId="1" onVideoSelect={jest.fn()} onBack={jest.fn()} />);
  await screen.findByRole('heading', { name: 'victor' });

  const toggle = screen.getByRole('button', { name: 'Subir vídeo' });
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(screen.queryByLabelText(/título/i)).not.toBeInTheDocument();

  await userEvent.click(toggle);

  expect(toggle).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getByRole('textbox', { name: /título/i })).toBeInTheDocument();
  expect(screen.getByRole('textbox', { name: /descripción/i })).toBeInTheDocument();
  expect(screen.getByLabelText(/archivo de vídeo/i)).toBeInTheDocument();
  expect(screen.getByRole('textbox', { name: /url del vídeo/i })).toBeInTheDocument();
  expect(screen.getByRole('spinbutton', { name: /duración/i })).toBeInTheDocument();
  expect(screen.queryAllByRole('heading', { name: /vídeos de victor/i })).toHaveLength(0);
});

it('closes the upload form after a successful submission', async () => {
  render(<ChannelPage userId="1" onVideoSelect={jest.fn()} onBack={jest.fn()} />);
  await screen.findByRole('heading', { name: 'victor' });
  await userEvent.click(screen.getByRole('button', { name: 'Subir vídeo' }));
  await userEvent.type(screen.getByLabelText('Título'), 'Nuevo');
  await userEvent.type(screen.getByLabelText('URL del vídeo'), 'https://example.com/video.mp4');

  await userEvent.click(screen.getByRole('button', { name: 'Subir vídeo' }));

  await waitFor(() => expect(mockedCreateVideo).toHaveBeenCalled());
  expect(screen.queryByLabelText('Título')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Subir vídeo' })).toHaveAttribute('aria-expanded', 'false');
});

it('shows the channel avatar fallback and previews a selected image', async () => {
  render(<ChannelPage userId="1" onVideoSelect={jest.fn()} onBack={jest.fn()} />);
  await screen.findByRole('heading', { name: 'victor' });

  expect(screen.getByRole('img', { name: 'Foto de perfil de victor' })).toHaveTextContent('V');

  fireEvent.click(screen.getByRole('button', { name: 'Editar foto de perfil' }));

  const file = new File(['avatar'], 'avatar.png', { type: 'image/png' });
  fireEvent.change(screen.getByLabelText(/seleccionar archivo de avatar/i), { target: { files: [file] } });

  await waitFor(() => expect(screen.getByLabelText(/seleccionar archivo de avatar/i)).toBeInTheDocument());
});
