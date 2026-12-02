import { http, HttpResponse } from 'msw';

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

export const handlers = [
  http.get('*/api/videos/search', ({ request }) => {
    const query = new URL(request.url).searchParams.get('query')?.trim().toLocaleLowerCase() ?? '';
    const results = videos.filter((video) => video.title.toLocaleLowerCase().includes(query));
    return HttpResponse.json(results);
  }),
];
