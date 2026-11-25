import { act, renderHook, waitFor } from '@testing-library/react';
import { logout, setAuthenticatedUser, useAuthStore } from './useAuthStore';

jest.mock('../utils/Env', () => ({
  getEnv: () => ({ API_BASE_URL: '' }),
}));

describe('useAuthStore', () => {
  beforeEach(() => {
    jest.spyOn(global, 'fetch').mockResolvedValue({ ok: true, status: 204 } as Response);
  });

  afterEach(() => jest.restoreAllMocks());

  it('updates subscribed components when the user logs out', async () => {
    const { result } = renderHook(() => useAuthStore());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      setAuthenticatedUser({ user_id: '1', username: 'victor', email: 'v@example.com' });
    });
    expect(result.current.user?.username).toBe('victor');

    await act(async () => {
      await logout();
    });

    expect(result.current.user).toBeNull();
    expect(result.current.channel).toBeNull();
  });
});
