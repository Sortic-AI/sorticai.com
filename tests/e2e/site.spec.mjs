import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const paths = [
  '/',
  '/platform/',
  '/agents/',
  '/agents/us-trademark-filing/',
  '/agents/trademark-intake/',
  '/agents/reg-radar/',
  '/agents/ai-use-case-health-check/',
  '/fields/',
  '/skill/',
  '/about/',
  '/contact/',
  '/privacy/',
  '/investors/',
  '/reg-radar/',
  '/404.html',
];

const axeTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

for (const route of paths) {
  test(`${route} loads with noindex, a CTA and the disclaimer`, async ({ page }) => {
    const response = await page.goto(route);
    expect(response?.status()).toBeLessThan(400);
    await expect(page.locator('h1')).toHaveCount(1);
    const robots = await page.locator('meta[name="robots"]').getAttribute('content');
    expect(robots).toMatch(/noindex/i);
    await expect(page.locator('a.cta, button.cta').first()).toBeVisible();
    await expect(page.locator('.disclaimer').first()).toContainText(
      'SorticAI does not file, sign or give legal, investment or other professional advice. Experts do.',
    );
  });

  test(`${route} meets WCAG 2.2 AA`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route);
    const results = await new AxeBuilder({ page }).withTags(axeTags).analyze();
    expect(results.violations).toEqual([]);
  });
}

test('nav opens at 390 and stays on one line at 1440', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const toggle = page.locator('.nav-toggle');
  await expect(toggle).toBeVisible();
  await expect(page.locator('#site-nav')).toBeHidden();
  const closedLeft = (await toggle.boundingBox()).x;
  await toggle.click();
  expect((await toggle.boundingBox()).x).toBe(closedLeft);
  await expect(page.locator('#site-nav a')).toHaveCount(6);

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(toggle).toBeHidden();
  for (const link of await page.locator('#site-nav a').all()) {
    await expect(link).toBeVisible();
    expect(await link.evaluate((node) => node.checkVisibility({ contentVisibilityAuto: true }))).toBe(true);
  }
  const tops = await page.locator('#site-nav a').evaluateAll((links) => links.map((link) => link.getBoundingClientRect().top));
  expect(Math.max(...tops) - Math.min(...tops)).toBeLessThan(4);
});

test('only a Live status uses the green pill', async ({ page }) => {
  let liveCount = 0;
  for (const route of paths) {
    await page.goto(route);
    const pills = page.locator('.status-pill');
    const count = await pills.count();
    for (let index = 0; index < count; index += 1) {
      const pill = pills.nth(index);
      const text = (await pill.innerText()).trim();
      const live = /^Live\b/.test(text);
      const color = await pill.evaluate((element) => getComputedStyle(element).color);
      const background = await pill.evaluate((element) => getComputedStyle(element).backgroundColor);
      expect(background).not.toBe('rgb(122, 191, 81)');
      if (live) {
        liveCount += 1;
        expect(color).toBe('rgb(47, 107, 34)');
        await expect(pill).toHaveClass(/is-live/);
      } else {
        await expect(pill).not.toHaveClass(/is-live/);
        expect(color).not.toBe('rgb(47, 107, 34)');
      }
    }
  }
  expect(liveCount).toBeGreaterThan(0);
});

test('the old Free IP Sentinel path points at the skill page', async ({ page }) => {
  await page.goto('/agents/free-ip-sentinel/');
  await expect(page).toHaveURL(/\/skill\/?$/);
});

test('the header fits without sideways scroll', async ({ page }) => {
  for (const width of [360, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  }
});

test('the contact form works with and without JavaScript and keeps details out of the URL', async ({ browser, page }) => {
  await page.goto('/contact/');
  await expect(page.locator('#walkthrough')).toBeVisible();
  await expect(page.locator('#design-partner')).toBeVisible();
  await expect(page.locator('form button')).toBeEnabled();
  await expect(page.locator('form')).toHaveAttribute('action', /^mailto:/);
  await expect(page.locator('form')).toHaveAttribute('method', 'post');
  await expect(page.locator('form')).toHaveAttribute('enctype', 'text/plain');
  await page.locator('form button').click();
  await expect(page.locator('.form-error')).toBeVisible();

  const context = await browser.newContext({ javaScriptEnabled: false });
  const plain = await context.newPage();
  await plain.goto('/contact/');
  await expect(plain.locator('form button')).toBeEnabled();
  await expect(plain.locator('form')).toHaveAttribute('action', /^mailto:/);
  await expect(plain.locator('form')).toHaveAttribute('method', 'post');
  await expect(plain.locator('.noscript-note')).toBeVisible();
  await context.close();
});

test('the header logo is readable', async ({ page }) => {
  await page.goto('/');
  const logo = page.locator('.brand img');
  expect((await logo.boundingBox()).width).toBeGreaterThanOrEqual(140);
  expect(await logo.evaluate((image) => image.naturalWidth / image.width)).toBeGreaterThanOrEqual(3);
});

test('the breadcrumb lines up with the page heading', async ({ page }) => {
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/agents/');
    const crumb = await page.locator('.breadcrumb a').first().evaluate((node) => node.getBoundingClientRect().left + parseFloat(getComputedStyle(node).paddingLeft));
    const heading = (await page.locator('h1').boundingBox()).x;
    expect(Math.abs(crumb - heading)).toBeLessThanOrEqual(1);
  }
});

test('all routes load with meta CSP, zero console errors and zero CSP violations', async ({ page }) => {
  for (const route of paths) {
    const consoleErrors = [];
    const pageErrors = [];
    const cspViolations = [];
    const onConsole = (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    };
    const onPageError = (err) => pageErrors.push(String(err));
    page.on('console', onConsole);
    page.on('pageerror', onPageError);
    await page.addInitScript(() => {
      window.__cspViolations = [];
      document.addEventListener('securitypolicyviolation', (event) => {
        window.__cspViolations.push(`${event.effectiveDirective}: ${event.blockedURI || 'inline'}`);
      });
    });
    await page.goto(route, { waitUntil: 'networkidle' });
    const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
    expect(csp, `${route} missing meta CSP`).toBeTruthy();
    const violations = await page.evaluate(() => window.__cspViolations || []);
    cspViolations.push(...violations);
    page.off('console', onConsole);
    page.off('pageerror', onPageError);
    expect(consoleErrors, `${route} console errors`).toEqual([]);
    expect(pageErrors, `${route} page errors`).toEqual([]);
    expect(cspViolations, `${route} CSP violations`).toEqual([]);
  }
});

test('the investors page renders the overview video and registration form with and without JavaScript', async ({ browser, page, request }) => {
  await page.goto('/investors/');
  const video = page.locator('#investor-overview video');
  await expect(video).toBeVisible();
  await expect(video).toHaveAttribute('preload', 'metadata');
  await expect(video).toHaveAttribute('poster', '/media/sorticai-intro-v5.2-16x9-poster.jpg');
  const source = video.locator('source');
  await expect(source).toHaveAttribute('src', '/media/sorticai-intro-v5.2-16x9.mp4');
  await expect(source).toHaveAttribute('type', 'video/mp4');

  const posterRes = await request.get('/media/sorticai-intro-v5.2-16x9-poster.jpg');
  expect(posterRes.status()).toBe(200);
  const videoRes = await request.head('/media/sorticai-intro-v5.2-16x9.mp4');
  expect(videoRes.status()).toBe(200);

  const form = page.locator('#investor-register form');
  await expect(form).toBeVisible();
  await expect(form).toHaveAttribute('action', /^mailto:business@vmcorp\.cz/);
  await expect(form).toHaveAttribute('method', 'post');
  await expect(form).toHaveAttribute('enctype', 'text/plain');
  await expect(form).toHaveAttribute('data-subject-prefix', '[SorticAI Investor Registration]');
  await form.locator('button[type="submit"]').click();
  await expect(form.locator('.form-error')).toBeVisible();

  const context = await browser.newContext({ javaScriptEnabled: false });
  const plain = await context.newPage();
  await plain.goto('/investors/');
  await expect(plain.locator('#investor-register form button[type="submit"]')).toBeEnabled();
  await expect(plain.locator('#investor-register form')).toHaveAttribute('action', /^mailto:business@vmcorp\.cz/);
  await expect(plain.locator('#investor-register form')).toHaveAttribute('method', 'post');
  await expect(plain.locator('#investor-register .noscript-note')).toBeVisible();
  await context.close();
});
