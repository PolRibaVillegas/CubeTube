import { test, expect } from '@playwright/test';

test('comment avatars are visible', async ({ page }) => {
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    const headers = {
      'content-type': 'application/json',
      'access-control-allow-origin': '*',
    };

    if (url.pathname === '/api/videos') {
      await route.fulfill({
        headers,
        body: JSON.stringify([{
          id: '1',
          title: 'Vídeo de prueba',
          description: 'Descripción',
          url: '/media/1.mp4',
          duration: 120,
          views: 10,
          likes: 2,
        }]),
      });
      return;
    }
    if (url.pathname === '/api/videos/1/creator') {
      await route.fulfill({
        headers,
        body: JSON.stringify({ user_id: '42', username: 'Ada Lovelace', channel_id: '42' }),
      });
      return;
    }
    if (url.pathname === '/api/videos/1') {
      await route.fulfill({
        headers,
        body: JSON.stringify({
          id: '1',
          title: 'Vídeo de prueba',
          description: 'Descripción',
          url: '/media/1.mp4',
          duration: 120,
          views: 10,
          likes: 2,
        }),
      });
      return;
    }
    if (url.pathname === '/api/comments/video/1') {
      await route.fulfill({
        headers,
        body: JSON.stringify([{
          comment_id: 1,
          user_id: 42,
          father_comment_id: -1,
          likes: 0,
          textt: 'Comentario visible',
          author: 'Ada Lovelace',
          timestamp: 1790785620,
          avatar_url: null,
        }]),
      });
      return;
    }
    if (url.pathname === '/api/auth/me') {
      await route.fulfill({ status: 401, headers, body: '{}' });
      return;
    }
    await route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*' }, body: '' });
  });

  await page.goto('/watch/1');
  await expect(page.locator('.comments-section')).toBeVisible();
  await expect(page.getByRole('img', { name: 'Foto de perfil de Ada Lovelace' })).toBeVisible();
});
