import { expect, test } from '@playwright/test';
import { youtubeEmbedUrl, youtubeId } from '../../src/lib/video';

test('YouTube links → video ID', () => {
  const id = 'dQw4w9WgXcQ';
  for (const url of [
    `https://youtu.be/${id}`,
    `https://www.youtube.com/watch?v=${id}&t=10s`,
    `https://m.youtube.com/watch?v=${id}`,
    `https://www.youtube.com/embed/${id}`,
    `https://www.youtube.com/shorts/${id}`,
    `https://www.youtube-nocookie.com/embed/${id}`,
  ])
    expect(youtubeId(url), url).toBe(id);
  for (const url of [
    'https://vimeo.com/123',
    'https://www.youtube.com/@lifeforall-europe',
    'https://youtu.be/short',
    'not a url',
  ])
    expect(youtubeId(url), url).toBeNull();
  expect(youtubeEmbedUrl(id, 'pt-PT')).toBe(
    `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&hl=pt-PT`,
  );
});
