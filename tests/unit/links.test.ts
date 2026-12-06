import { describe, expect, it } from 'vitest';
import { assertSafeHref, isSafeHttpsUrl, isSafeNavigationHref } from '../../src/lib/links';

describe('navigation URL and protocol safety helpers', () => {
  it('accepts approved https, mailto, internal path, and fragment anchor hrefs', () => {
    expect(isSafeHttpsUrl('https://github.com/Tanmay-Bhatnagar22')).toBe(true);
    expect(isSafeNavigationHref('https://www.linkedin.com/in/tanmay-bhatnagar-vit')).toBe(true);
    expect(isSafeNavigationHref('mailto:tanmaybhatnagar760@gmail.com')).toBe(true);
    expect(isSafeNavigationHref('/#projects')).toBe(true);
    expect(isSafeNavigationHref('/projects/tracelens')).toBe(true);
    expect(isSafeNavigationHref('#top')).toBe(true);
    expect(assertSafeHref('/#about', 'test')).toBe('/#about');
  });

  it('rejects unsafe schemes, protocol-relative URLs, embedded credentials, and malformed hrefs', () => {
    expect(isSafeNavigationHref('javascript:alert(1)')).toBe(false);
    expect(isSafeNavigationHref('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeNavigationHref('http://example.com')).toBe(false);
    expect(isSafeNavigationHref('//evil.example/phish')).toBe(false);
    expect(isSafeNavigationHref('https://user:pass@example.com')).toBe(false);
    expect(isSafeNavigationHref('#')).toBe(false);
    expect(isSafeNavigationHref(' /#about')).toBe(false);
    expect(() => assertSafeHref('javascript:alert(1)', 'test')).toThrow(/Unsafe navigation href/);
  });
});
