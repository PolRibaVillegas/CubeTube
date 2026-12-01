import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { Header } from './Header';

it('always links authenticated users to their channel', () => {
  const onMyChannel = jest.fn();
  render(
    <Header
      user={{ user_id: '1', channel_id: '2', username: 'viewer' }}
      onLogin={jest.fn()}
      onLogout={jest.fn()}
      onMyChannel={onMyChannel}
    />,
  );

  fireEvent.click(screen.getByRole('button', { name: 'Mi Canal' }));

  expect(onMyChannel).toHaveBeenCalledTimes(1);
});
