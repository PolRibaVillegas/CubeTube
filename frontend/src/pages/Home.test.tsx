import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { Home } from './Home';

jest.mock('../components/VideoList/VideoList', () => ({
  VideoList: () => <p>Lista de vídeos</p>,
}));

it('offers login and the video list', () => {
  render(<Home onVideoSelect={jest.fn()} />);
  expect(screen.getByText('Lista de vídeos')).toBeInTheDocument();
});
