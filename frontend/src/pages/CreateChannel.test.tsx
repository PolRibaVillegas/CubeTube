import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { CreateChannel } from './CreateChannel';

describe('CreateChannel', () => {
  afterEach(() => jest.restoreAllMocks());

  it('renders linked labels and submits channel details', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        channel_id: '2',
        channel_name: 'Mi Canal',
        channel_description: 'Descripción',
        total_videos: 0,
        total_subscribers: 0,
        video_ids: [],
      }),
    } as Response);

    const onCreated = jest.fn();
    render(<CreateChannel onCreated={onCreated} onBack={jest.fn()} />);

    const name = screen.getByLabelText(/nombre del canal/i);
    const description = screen.getByLabelText(/descripción/i);

    expect(name).toBeInTheDocument();
    expect(description).toBeInTheDocument();

    fireEvent.change(name, { target: { value: 'Mi Canal' } });
    fireEvent.change(description, { target: { value: 'Descripción' } });
    fireEvent.click(screen.getByRole('button', { name: 'Crear canal' }));

    await waitFor(() =>
      expect(onCreated).toHaveBeenCalledWith(
        expect.objectContaining({
          channel_name: 'Mi Canal',
          channel_description: 'Descripción',
        })
      )
    );
  });
});
