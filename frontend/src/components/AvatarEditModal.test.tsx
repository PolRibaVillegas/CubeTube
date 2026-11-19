import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AvatarEditModal } from './AvatarEditModal';

jest.mock('../utils/cropImage', () => ({
  getCroppedImageFile: jest.fn(async () => new File(['cropped'], 'avatar.webp', { type: 'image/webp' })),
}));

describe('AvatarEditModal', () => {
  it('opens accessibly and validates file size and type', async () => {
    render(<AvatarEditModal isOpen name="Ada Lovelace" onClose={jest.fn()} onSave={jest.fn(async () => undefined)} />);

    expect(screen.getByRole('dialog', { name: 'Editar foto de perfil' })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByLabelText(/seleccionar archivo de avatar/i)).toHaveFocus());
    expect(screen.queryByLabelText(/url de la foto/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancelar/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /guardar/i })).toBeDisabled();

    const fileInput = screen.getByLabelText(/seleccionar archivo de avatar/i);
    const invalidFile = new File(['text'], 'avatar.txt', { type: 'text/plain' });
    fireEvent.change(fileInput, { target: { files: [invalidFile] } });

    expect(screen.getByRole('alert')).toHaveTextContent('Formato no válido');

    const oversized = new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'large.png', { type: 'image/png' });
    fireEvent.change(fileInput, { target: { files: [oversized] } });
    expect(screen.getByRole('alert')).toHaveTextContent('tamaño máximo');
  });

  it('saves a selected local file', async () => {
    const user = userEvent.setup();
    const onSave = jest.fn(async () => undefined);
    render(<AvatarEditModal isOpen name="Ada Lovelace" onClose={jest.fn()} onSave={onSave} />);

    const file = new File(['image'], 'avatar.png', { type: 'image/png' });
    await user.upload(screen.getByLabelText(/seleccionar archivo de avatar/i), file);
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(onSave).toHaveBeenCalledWith(expect.any(File));
  });

  it('shows the selected avatar file name', () => {
    render(<AvatarEditModal isOpen name="Ada Lovelace" onClose={jest.fn()} onSave={jest.fn(async () => undefined)} />);

    const file = new File(['image'], 'profile-photo.png', { type: 'image/png' });
    fireEvent.change(screen.getByLabelText(/seleccionar archivo de avatar/i), {
      target: { files: [file] },
    });

    expect(screen.getByText(/Archivo seleccionado: profile-photo.png/i)).toBeInTheDocument();
  });

  it('shows the circular cropper and slider for a local file', async () => {
    const onSave = jest.fn(async () => undefined);
    render(<AvatarEditModal isOpen name="Ada Lovelace" onClose={jest.fn()} onSave={onSave} />);

    const file = new File(['image'], 'avatar.png', { type: 'image/png' });
    fireEvent.change(screen.getByLabelText(/seleccionar archivo de avatar/i), {
      target: { files: [file] },
    });

    expect(await screen.findByRole('slider', { name: 'Ajustar zoom de la imagen' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Área de recorte circular' })).toBeInTheDocument();
  });
});
