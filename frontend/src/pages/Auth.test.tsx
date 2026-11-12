import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Auth } from './Auth';

describe('Auth', () => {
  beforeEach(() => {
    jest.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ user_id: '1', channel_id: '2', username: 'victor', email: 'v@example.com' }),
    } as Response);
    localStorage.clear();
  });

  afterEach(() => jest.restoreAllMocks());

  it('logs in and persists the returned user', async () => {
    const onAuthenticated = jest.fn();
    render(<Auth onAuthenticated={onAuthenticated} onBack={jest.fn()} />);

    fireEvent.change(screen.getByLabelText('Nombre de usuario'), { target: { value: 'victor' } });
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'secret' } });
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    await waitFor(() => expect(onAuthenticated).toHaveBeenCalledWith(expect.objectContaining({ user_id: '1' })));
    expect(localStorage.getItem('protube.user')).toContain('victor');
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/login'),
      expect.objectContaining({ body: JSON.stringify({ username: 'victor', password: 'secret' }) })
    );
  });

  it('registers a new account', async () => {
    const onAuthenticated = jest.fn();
    render(<Auth onAuthenticated={onAuthenticated} onBack={jest.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Crear una cuenta' }));
    fireEvent.change(screen.getByLabelText('Nombre de usuario'), { target: { value: 'victor' } });
    fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'v@example.com' } });
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'secret' } });
    fireEvent.click(screen.getByRole('button', { name: 'Registrarse' }));

    await waitFor(() => expect(onAuthenticated).toHaveBeenCalled());
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/register'),
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('shows a friendly message when the backend cannot be reached', async () => {
    jest.spyOn(global, 'fetch').mockRejectedValueOnce(new TypeError('Failed to fetch'));
    render(<Auth onAuthenticated={jest.fn()} onBack={jest.fn()} />);

    fireEvent.change(screen.getByLabelText('Nombre de usuario'), { target: { value: 'victor' } });
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'secret' } });
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        'No se puede conectar con el servidor. Comprueba que el backend esté iniciado.'
      )
    );
  });
});
