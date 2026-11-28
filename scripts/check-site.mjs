import { createRequire } from 'node:module';
import fs from 'node:fs/promises';
const require = createRequire(new URL('../.tools/package.json', import.meta.url));
const { chromium } = require('playwright');
const { default: AxeBuilder } =
  await import('../.tools/node_modules/@axe-core/playwright/dist/index.mjs');
const browser = await chromium.launch({
  headless: true,
  executablePath: 'C:/Users/PC/AppData/Local/ms-playwright/chromium-1228/chrome-win64/chrome.exe',
});
const context = await browser.newContext();
const page = await context.newPage();
const results = {
  viewports: [],
  accessibility: [],
  interactions: [],
  errors: [],
  links: [],
  performance: {},
};
page.on('pageerror', (e) => results.errors.push(e.message));
const pages = process.argv.includes('--changed')
  ? ['index', 'about']
  : ['index', 'about', 'hobbies', 'gallery', 'favorites', 'dreams', 'contact', 'playlist'];
const base = 'http://127.0.0.1:4173/';
for (const width of [320, 390, 768, 1024, 1440]) {
  await page.setViewportSize({ width, height: 900 });
  for (const name of pages) {
    await page.goto(base + name + '.html');
    await page.evaluate(() => document.fonts.ready);
    await page.addStyleTag({ content: 'html { scroll-behavior: auto !important; }' });
    // Load lazy images, then return to the top before capturing the full page.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 650) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 35));
      }
      window.scrollTo(0, 0);
    });
    await page.evaluate(async () => {
      await Promise.all(
        [...document.querySelectorAll('img')]
          .filter((i) => !i.closest('dialog'))
          .map((i) => {
            i.loading = 'eager';
            return i.decode().catch(() => {});
          }),
      );
    });
    await page.waitForTimeout(400);
    const measurement = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > innerWidth,
      broken: [...document.querySelectorAll('img')]
        .filter((i) => !i.closest('dialog') && (!i.complete || i.naturalWidth === 0))
        .map((i) => i.src),
      h1: document.querySelectorAll('h1').length,
    }));
    results.viewports.push({ page: name, width, ...measurement });
    if (name === 'index' || width === 1440 || width === 390)
      await page.screenshot({
        path: `submission/screenshots/${name}-${width}.png`,
        fullPage: true,
      });
    if (width === 1440) {
      const a11y = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze();
      results.accessibility.push({
        page: name,
        violations: a11y.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          nodes: v.nodes.map((n) => n.target),
        })),
      });
      const links = await page
        .locator('a[href]')
        .evaluateAll((els) => els.map((e) => e.getAttribute('href')));
      for (const href of [...new Set(links)]) {
        if (/^(https?:|mailto:)/.test(href)) continue;
        const u = new URL(href, base + name + '.html');
        const response = await page.request.get(u.href);
        results.links.push({ page: name, href, status: response.status() });
        if (u.hash) {
          const exists = await page.evaluate(
            async ({ url, hash }) => {
              const doc = new DOMParser().parseFromString(
                await (await fetch(url)).text(),
                'text/html',
              );
              return Boolean(doc.getElementById(hash));
            },
            { url: u.pathname, hash: u.hash.slice(1) },
          );
          if (!exists) results.errors.push(`Missing anchor ${name}: ${href}`);
        }
      }
    }
  }
}
await page.setViewportSize({ width: 390, height: 844 });
await page.goto(base);
await page.getByRole('button', { name: 'Menu' }).click();
results.interactions.push({
  test: 'Mobile menu opens',
  pass: await page.locator('#main-nav').isVisible(),
});
await page.keyboard.press('Escape');
results.interactions.push({
  test: 'Escape closes menu and restores focus',
  pass: await page
    .locator('.menu-toggle')
    .evaluate((e) => document.activeElement === e && e.getAttribute('aria-expanded') === 'false'),
});
await page.goto(base + 'gallery.html');
await page.locator('.photo-open').first().focus();
await page.keyboard.press('Enter');
results.interactions.push({
  test: 'Keyboard opens photograph dialog',
  pass: await page.locator('dialog').evaluate((e) => e.open),
});
await page.keyboard.press('Escape');
results.interactions.push({
  test: 'Dialog closes and returns focus',
  pass: await page
    .locator('.photo-open')
    .first()
    .evaluate((e) => document.activeElement === e),
});
await page.goto(base + 'contact.html');
await page.locator('#name').fill('Visitor');
await page.locator('#email').fill('visitor@example.com');
await page.locator('#subject').fill('Hello');
await page.locator('#message').fill('<script>alert("test")</script> A friendly note.');
await page.getByRole('button', { name: 'Preview my note' }).click();
results.interactions.push({
  test: 'Demo form previews text safely',
  pass:
    (await page.locator('#form-status').textContent()).includes('<script>') &&
    (await page.locator('#form-status script').count()) === 0,
});
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.goto(base);
results.interactions.push({
  test: 'Reduced motion disables hero animation',
  pass: await page
    .locator('.hero-portrait')
    .evaluate((e) => getComputedStyle(e).animationName === 'none'),
});
await page.keyboard.press('Tab');
results.interactions.push({
  test: 'Skip link is first keyboard target',
  pass: await page.locator('.skip-link').evaluate((e) => document.activeElement === e),
});
const noJS = await browser.newContext({
  javaScriptEnabled: false,
  viewport: { width: 390, height: 844 },
});
const staticPage = await noJS.newPage();
await staticPage.goto(base);
results.interactions.push({
  test: 'Mobile navigation works without JavaScript',
  pass: await staticPage.locator('#main-nav').isVisible(),
});
await noJS.close();
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(base);
await page.waitForTimeout(500);
results.performance = await page.evaluate(() => {
  const n = performance.getEntriesByType('navigation')[0];
  return {
    environment: 'Local Chromium, unthrottled; not a Lighthouse score',
    domContentLoadedMs: Math.round(n.domContentLoadedEventEnd),
    loadMs: Math.round(n.loadEventEnd),
    resourceBytes: performance
      .getEntriesByType('resource')
      .reduce((sum, r) => sum + r.transferSize, 0),
  };
});
if (process.argv.includes('--changed')) {
  const prior = JSON.parse(await fs.readFile('submission/verification.json', 'utf8'));
  results.viewports = [
    ...prior.viewports.filter((r) => !pages.includes(r.page)),
    ...results.viewports,
  ];
  results.accessibility = [
    ...prior.accessibility.filter((r) => !pages.includes(r.page)),
    ...results.accessibility,
  ];
  results.links = [...prior.links.filter((r) => !pages.includes(r.page)), ...results.links];
}
await fs.writeFile('submission/verification.json', JSON.stringify(results, null, 2));
console.log(
  JSON.stringify(
    {
      viewportChecks: results.viewports.length,
      layoutFailures: results.viewports.filter((r) => r.overflow || r.broken.length || r.h1 !== 1),
      accessibility: results.accessibility,
      interactions: results.interactions,
      errors: results.errors,
      badLinks: results.links.filter((l) => l.status !== 200),
      performance: results.performance,
    },
    null,
    2,
  ),
);
await browser.close();
