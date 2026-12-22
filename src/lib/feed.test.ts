import { describe, expect, it } from 'vitest';
import { feedHtml } from './feed';
import { absoluteUrl } from './seo';

const origin = absoluteUrl('/');

describe('feedHtml', () => {
  it('gives root-relative links and images the site origin', () => {
    expect(feedHtml('<a href="/blog/a/">A</a><img alt="x > y" src="/_astro/b.png">')).toBe(
      `<a href="${origin}blog/a/">A</a><img alt="x > y" src="${origin}_astro/b.png">`,
    );
  });

  it('covers every size in a srcset', () => {
    expect(feedHtml('<img srcset="/a.webp 640w, /b.webp 960w">')).toBe(
      `<img srcset="${origin}a.webp 640w, ${origin}b.webp 960w">`,
    );
  });

  it('leaves addresses on other sites, anchors and email links alone', () => {
    const html =
      '<a href="https://example.com/x">1</a><a href="//cdn.example.com/y">2</a>' +
      '<a href="#part">3</a><a href="mailto:hi@example.com">4</a>';
    expect(feedHtml(html)).toBe(html);
  });

  it('does not touch an address that is only written in the text', () => {
    const html = '<p>Use <code>&lt;a href="/blog/"></code> or src="/x" here.</p>';
    expect(feedHtml(html)).toBe(html);
  });

  it('drops scripts and the buttons they drive', () => {
    expect(feedHtml('<p>Hi</p><button type="button">Play</button><script>go();</script>')).toBe(
      '<p>Hi</p>',
    );
  });
});
