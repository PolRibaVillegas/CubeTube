import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { Home } from './Home';

jest.mock('../components/VideoList/VideoList', () => ({
  VideoList: () => <p>Lista de vídeos</p>,
}));

jest.mock('../components/BrandLogo', () => ({
  BrandLogo: ({ size }: { size: string }) => <span data-testid={`brand-logo-${size}`}>CubeTube</span>,
}));

it('offers login and the video list', () => {
  render(<Home onVideoSelect={jest.fn()} />);
  expect(screen.getByText('Lista de vídeos')).toBeInTheDocument();
  expect(screen.getByTestId('brand-logo-large')).toBeInTheDocument();
});
