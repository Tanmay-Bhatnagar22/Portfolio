import { expect, test } from '@playwright/test';

const ALLOWED_ORIGIN = 'http://127.0.0.1:4321';

test.use({ serviceWorkers: 'block' });

function isAllowedLocalOrigin(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      parsed.origin === ALLOWED_ORIGIN
    );
  } catch {
    return false;
  }
}

function isPermittedBrowserRequest(rawUrl: string): boolean {
  if (rawUrl === 'about:blank' || rawUrl.startsWith('data:')) {
    return true;
  }
  if (rawUrl.startsWith('blob:')) {
    try {
      return new URL(rawUrl).origin === ALLOWED_ORIGIN;
    } catch {
      return false;
    }
  }
  return isAllowedLocalOrigin(rawUrl);
}

test('enforces exact URL origin equality without prefix matching', () => {
  expect(isAllowedLocalOrigin('http://127.0.0.1:4321/')).toBe(true);
  expect(isAllowedLocalOrigin('http://127.0.0.1:4321/style.css')).toBe(true);

  expect(isAllowedLocalOrigin('http://127.0.0.1:43210/')).toBe(false);
  expect(isAllowedLocalOrigin('http://127.0.0.1:8080/')).toBe(false);
  expect(isAllowedLocalOrigin('https://127.0.0.1:4321/')).toBe(false);
  expect(isAllowedLocalOrigin('https://example.com/')).toBe(false);
  expect(isAllowedLocalOrigin('not a valid url')).toBe(false);
  expect(isAllowedLocalOrigin('')).toBe(false);
});

// Foundation-stage E2E smoke test for the temporary static scaffold.
// React hydration and interactive terminal checks belong to later implementation tasks.
test('loads local scaffold with expected heading, colors, local CSS, and no errors', async ({ page }) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const unexpectedExternalRequests: string[] = [];
  const stylesheetResponses: Array<{ url: string; status: number }> = [];

  page.on('console', (message) => {
    if (message.type() === 'error') {
      consoleErrors.push(message.text());
    }
  });

  page.on('pageerror', (error) => {
    pageErrors.push(error.message);
  });

  page.on('response', (response) => {
    if (response.request().resourceType() === 'stylesheet') {
      stylesheetResponses.push({ url: response.url(), status: response.status() });
    }
  });

  await page.route('**/*', async (route) => {
    const requestUrl = route.request().url();
    if (isPermittedBrowserRequest(requestUrl)) {
      await route.continue();
      return;
    }

    unexpectedExternalRequests.push(requestUrl);
    await route.abort();
  });

  const response = await page.goto('/', { waitUntil: 'load' });
  expect(response).not.toBeNull();
  expect(response?.status()).toBe(200);

  await expect(page).toHaveTitle('Portfolio — Foundation Initialization');
  const heading = page.getByRole('heading', {
    level: 1,
    name: 'Portfolio — Local Astro Foundation Initialization',
  });
  await expect(heading).toBeVisible();

  const styles = await page.evaluate(() => {
    const computed = window.getComputedStyle(document.body);
    return {
      backgroundColor: computed.backgroundColor,
      color: computed.color,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    };
  });

  expect(styles.backgroundColor).toBe('rgb(11, 15, 20)');
  expect(styles.color).toBe('rgb(230, 237, 243)');
  expect(styles.scrollWidth).toBeLessThanOrEqual(styles.clientWidth);

  expect(stylesheetResponses.length).toBeGreaterThanOrEqual(1);
  for (const sheet of stylesheetResponses) {
    expect(isAllowedLocalOrigin(sheet.url)).toBe(true);
    expect(sheet.status).toBe(200);
  }

  expect(unexpectedExternalRequests).toEqual([]);
  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});
