import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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
    const user = userEvent.setup();
    const onAuthenticated = jest.fn();
    render(<Auth onAuthenticated={onAuthenticated} onBack={jest.fn()} />);

    await user.type(screen.getByLabelText('Nombre de usuario'), 'victor');
    await user.type(screen.getByLabelText('Contraseña'), 'secret');
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    await waitFor(() => expect(onAuthenticated).toHaveBeenCalledWith(expect.objectContaining({ user_id: '1' })));
    expect(localStorage.getItem('protube.user')).toContain('victor');
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/login'),
      expect.objectContaining({ body: JSON.stringify({ username: 'victor', password: 'secret' }) })
    );
  });

  it('registers a new account', async () => {
    const user = userEvent.setup();
    const onAuthenticated = jest.fn();
    render(<Auth onAuthenticated={onAuthenticated} onBack={jest.fn()} />);
    await user.click(screen.getByRole('button', { name: 'Crear una cuenta' }));
    await user.type(screen.getByLabelText('Nombre de usuario'), 'victor');
    await user.type(screen.getByLabelText('Correo electrónico'), 'v@example.com');
    await user.type(screen.getByLabelText('Contraseña'), 'secret');
    await user.click(screen.getByRole('button', { name: 'Registrarse' }));

    await waitFor(() => expect(onAuthenticated).toHaveBeenCalled());
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/register'),
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('shows a friendly message when the backend cannot be reached', async () => {
    const user = userEvent.setup();
    jest.spyOn(global, 'fetch').mockRejectedValueOnce(new TypeError('Failed to fetch'));
    render(<Auth onAuthenticated={jest.fn()} onBack={jest.fn()} />);

    await user.type(screen.getByLabelText('Nombre de usuario'), 'victor');
    await user.type(screen.getByLabelText('Contraseña'), 'secret');
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        'No se puede conectar con el servidor. Comprueba que el backend esté iniciado.'
      )
    );
  });

  it('reports invalid login credentials without authenticating the user', async () => {
    const user = userEvent.setup();
    const onAuthenticated = jest.fn();
    jest.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 401,
    } as Response);
    render(<Auth onAuthenticated={onAuthenticated} onBack={jest.fn()} />);

    await user.type(screen.getByLabelText('Nombre de usuario'), 'victor');
    await user.type(screen.getByLabelText('Contraseña'), 'wrong-password');
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('El correo o la contraseña no son correctos.');
    expect(onAuthenticated).not.toHaveBeenCalled();
    expect(localStorage.getItem('protube.user')).toBeNull();
  });
});
