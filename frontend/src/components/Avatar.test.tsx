import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { Avatar } from './Avatar';

describe('Avatar', () => {
  it('renders a fallback with initials and an accessible label', () => {
    render(<Avatar name="Ada Lovelace" />);
    expect(screen.getByRole('img', { name: 'Foto de perfil de Ada Lovelace' })).toHaveTextContent('AL');
  });

  it('falls back when the image URL fails', () => {
    render(<Avatar src="/invalid-avatar.png" name="Ada Lovelace" />);
    fireEvent.error(screen.getByAltText('Foto de perfil de Ada Lovelace'));
    expect(screen.getByRole('img', { name: 'Foto de perfil de Ada Lovelace' })).toHaveTextContent('AL');
  });
});
