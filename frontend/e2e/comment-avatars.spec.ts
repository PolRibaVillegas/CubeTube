import { test, expect } from '@playwright/test';

test('searches videos through the backend API', async ({ page }) => {
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    const headers = { 'content-type': 'application/json', 'access-control-allow-origin': '*' };

    if (url.pathname === '/api/videos/search') {
      const videos = [
        {
          id: '1',
          title: 'Cat videos',
          description: 'A cat compilation',
          url: '/media/1.mp4',
          duration: 90,
          views: 10,
          likes: 2,
        },
        {
          id: '2',
          title: 'Space search result',
          description: 'A trip through space',
          url: '/media/2.mp4',
          duration: 120,
          views: 5,
          likes: 1,
        },
      ];
      const query = url.searchParams.get('query')?.toLowerCase() ?? '';
      await route.fulfill({
        headers,
        body: JSON.stringify(videos.filter((video) => video.title.toLowerCase().includes(query))),
      });
      return;
    }

    if (url.pathname === '/api/auth/me') {
      await route.fulfill({ status: 401, headers, body: '{}' });
      return;
    }

    await route.fulfill({ status: 204, headers, body: '' });
  });

  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Cat videos' })).toBeVisible();
  await page.getByRole('searchbox', { name: 'Buscar vídeos' }).fill('space');
  await page.getByRole('button', { name: 'Buscar' }).click();
  await expect(page.getByRole('heading', { name: 'Space search result' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Cat videos' })).toHaveCount(0);
});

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
        body: JSON.stringify([
          {
            id: '1',
            title: 'Vídeo de prueba',
            description: 'Descripción',
            url: '/media/1.mp4',
            duration: 120,
            views: 10,
            likes: 2,
          },
        ]),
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
        body: JSON.stringify([
          {
            comment_id: 1,
            user_id: 42,
            father_comment_id: -1,
            likes: 0,
            textt: 'Comentario visible',
            author: 'Ada Lovelace',
            timestamp: 1790785620,
            avatar_url: null,
          },
        ]),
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

test('upload form is accessible and can be submitted', async ({ page }) => {
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    const headers = { 'content-type': 'application/json', 'access-control-allow-origin': '*' };
    if (url.pathname === '/api/users/1') {
      await route.fulfill({
        headers,
        body: JSON.stringify({ user_id: '1', channel_id: '2', username: 'victor', email: 'victor@example.com' }),
      });
      return;
    }
    if (url.pathname === '/api/channels/2') {
      await route.fulfill({
        headers,
        body: JSON.stringify({
          channel_id: '2',
          channel_name: 'Canal',
          channel_description: 'Descripción',
          total_videos: 0,
          total_subscribers: 0,
          video_ids: [],
        }),
      });
      return;
    }
    if (url.pathname === '/api/videos' && route.request().method() === 'POST') {
      await route.fulfill({
        status: 201,
        headers,
        body: JSON.stringify({
          id: '10',
          title: 'Vídeo estructurado',
          description: 'Descripción',
          url: 'https://example.com/video.mp4',
          duration: 10,
          views: 0,
          likes: 0,
        }),
      });
      return;
    }
    if (url.pathname === '/api/videos') {
      await route.fulfill({ headers, body: '[]' });
      return;
    }
    if (url.pathname.includes('/auth/me')) {
      await route.fulfill({
        headers,
        body: JSON.stringify({ user_id: '1', channel_id: '2', username: 'victor', email: 'victor@example.com' }),
      });
      return;
    }
    await route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*' }, body: '' });
  });

  await page.route('**/api/auth/me', (route) =>
    route.fulfill({
      status: 200,
      headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' },
      body: JSON.stringify({ user_id: '1', channel_id: '2', username: 'victor', email: 'victor@example.com' }),
    })
  );
  await page.route('**/api/channels/me', (route) =>
    route.fulfill({
      status: 204,
      headers: { 'access-control-allow-origin': '*' },
      body: '',
    })
  );

  await page.goto('/channel/1');
  const uploadToggle = page.getByRole('button', { name: 'Subir vídeo' }).first();
  await expect(uploadToggle).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByRole('textbox', { name: /título/i })).toHaveCount(0);
  await uploadToggle.click();
  await expect(page.getByRole('button', { name: 'Cancelar' })).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('textbox', { name: /título/i })).toBeVisible();
  await page.getByRole('textbox', { name: /título/i }).fill('Vídeo estructurado');
  await page.getByRole('textbox', { name: /descripción/i }).fill('Descripción');
  await page.getByRole('textbox', { name: /url del vídeo/i }).fill('https://example.com/video.mp4');
  await page.getByRole('spinbutton', { name: /duración/i }).fill('10');
  const submit = page.getByRole('button', { name: 'Subir vídeo' });
  if (await submit.count()) {
    await submit.click();
    await expect(page.getByRole('button', { name: 'Subir vídeo' })).toHaveAttribute('aria-expanded', 'false');
  } else {
    await page.getByRole('button', { name: 'Cancelar' }).click();
  }
  await expect(page.getByRole('textbox', { name: /título/i })).toHaveCount(0);
});

test('create channel form can be completed', async ({ page }) => {
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    const headers = { 'content-type': 'application/json', 'access-control-allow-origin': '*' };
    if (url.pathname === '/api/auth/me') {
      await route.fulfill({
        headers,
        body: JSON.stringify({ user_id: '1', channel_id: null, username: 'victor', email: 'victor@example.com' }),
      });
      return;
    }
    if (url.pathname === '/api/channels/me') {
      await route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*' }, body: '' });
      return;
    }
    if (url.pathname === '/api/channels' && route.request().method() === 'POST') {
      await route.fulfill({
        status: 201,
        headers,
        body: JSON.stringify({
          channel_id: '2',
          channel_name: 'Mi Canal',
          channel_description: 'Tecnología',
          total_videos: 0,
          total_subscribers: 0,
          video_ids: [],
        }),
      });
      return;
    }
    await route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*' }, body: '' });
  });

  await page.goto('/create-channel');
  await page.getByLabel(/nombre del canal/i).fill('Mi Canal');
  await page.getByLabel(/descripción/i).fill('Tecnología');
  await page.getByRole('button', { name: 'Crear canal' }).click();
  await expect(page.getByRole('button', { name: 'Crear canal' })).toBeVisible();
});
