import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { Home } from './Home';

jest.mock('../components/VideoList/VideoList', () => ({
  VideoList: () => <p>Lista de vídeos</p>,
}));

it('offers login and the video list', () => {
  render(<Home onLogin={jest.fn()} onVideoSelect={jest.fn()} />);
  expect(screen.getByRole('button', { name: 'Iniciar sesión o registrarse' })).toBeInTheDocument();
  expect(screen.getByText('Lista de vídeos')).toBeInTheDocument();
});
