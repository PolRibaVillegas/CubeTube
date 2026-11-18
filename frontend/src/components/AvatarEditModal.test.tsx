import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AvatarEditModal } from './AvatarEditModal';

describe('AvatarEditModal', () => {
  it('opens accessibly and validates file size and type', async () => {
    render(
      <AvatarEditModal
        isOpen
        name="Ada Lovelace"
        onClose={jest.fn()}
        onSave={jest.fn(async () => undefined)}
      />
    );

    expect(screen.getByRole('dialog', { name: 'Editar foto de perfil' })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByLabelText('URL de la foto')).toHaveFocus());

    const fileInput = screen.getByLabelText('O selecciona una imagen');
    const invalidFile = new File(['text'], 'avatar.txt', { type: 'text/plain' });
    fireEvent.change(fileInput, { target: { files: [invalidFile] } });

    expect(screen.getByRole('alert')).toHaveTextContent('Formato no válido');

    const oversized = new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'large.png', { type: 'image/png' });
    fireEvent.change(fileInput, { target: { files: [oversized] } });
    expect(screen.getByRole('alert')).toHaveTextContent('tamaño máximo');
  });

  it('previews a URL and calls onSave', async () => {
    const user = userEvent.setup();
    const onSave = jest.fn(async () => undefined);
    render(
      <AvatarEditModal
        isOpen
        name="Ada Lovelace"
        onClose={jest.fn()}
        onSave={onSave}
      />
    );

    await user.type(screen.getByLabelText('URL de la foto'), 'https://example.com/avatar.png');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(onSave).toHaveBeenCalledWith('https://example.com/avatar.png');
  });
});
