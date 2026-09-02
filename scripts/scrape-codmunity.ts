/**
 * Scrapes codmunity.gg weapon data by intercepting network requests.
 * Damage values are in JS-rendered charts — not in HTML — so we intercept
 * all JSON/data responses the page fetches to feed those charts.
 *
 * Usage:
 *   npx tsx scripts/scrape-codmunity.ts
 *   npx tsx scripts/scrape-codmunity.ts voyak-kt-3
 *   npx tsx scripts/scrape-codmunity.ts voyak-kt-3 bo7
 */

import { chromium, type Response } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';

const WEAPON_SLUG = process.argv[2] ?? 'voyak-kt-3';
const GAME = process.argv[3] ?? 'bo7';
const TARGET_URL = `https://codmunity.gg/weapon/${GAME}/${WEAPON_SLUG}`;
const OUT_DIR = path.join(process.cwd(), 'data');
const OUT_FILE = path.join(OUT_DIR, 'scraped_codmunity_raw.json');
const DEBUG_HTML = path.join(OUT_DIR, 'debug_page.html');

const DAMAGE_KEYWORDS = ['damage', 'chest', 'head', 'limb', 'torso', 'range', 'ttk', 'firerate', 'rpm', 'bullet'];

interface CapturedResponse {
  url: string;
  contentType: string;
  status: number;
  data: unknown;
}

function looksLikeWeaponData(text: string): boolean {
  const lower = text.toLowerCase();
  return DAMAGE_KEYWORDS.filter(k => lower.includes(k)).length >= 2;
}

async function main() {
  console.log(`\nTarget: ${TARGET_URL}`);
  console.log('Launching browser (headless: false to bypass bot detection)...\n');

  const browser = await chromium.launch({
    headless: false,
    args: [
      '--disable-blink-features=AutomationControlled',
      '--disable-features=IsolateOrigins,site-per-process',
      '--no-sandbox',
    ],
  });

  const context = await browser.newContext({
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 ' +
      '(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    viewport: { width: 1440, height: 900 },
    locale: 'en-US',
    timezoneId: 'America/Los_Angeles',
    // Mask navigator.webdriver
    javaScriptEnabled: true,
  });

  // Mask navigator.webdriver before any script runs
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
  });

  const page = await context.newPage();

  const captured: CapturedResponse[] = [];
  const allUrls: string[] = [];
  const pendingReads: Promise<void>[] = [];

  page.on('response', (response: Response) => {
    const url = response.url();
    const status = response.status();
    const contentType = response.headers()['content-type'] ?? '';

    // Skip browser internals, images, fonts, CSS
    if (
      url.startsWith('data:') ||
      url.includes('/_next/static/') ||
      contentType.includes('image/') ||
      contentType.includes('font/') ||
      contentType.includes('text/css')
    ) return;

    allUrls.push(`[${status}] ${contentType.split(';')[0].trim().padEnd(30)} ${url}`);

    const isJson =
      contentType.includes('application/json') ||
      contentType.includes('text/json');

    // Also catch Next.js RSC payloads and text responses that may carry data
    const mightHaveData =
      isJson ||
      contentType.includes('text/plain') ||
      contentType.includes('text/html') && url.includes('/_next/data/');

    if (!mightHaveData) return;

    const p = (async () => {
      try {
        const body = await response.text();
        if (!looksLikeWeaponData(body)) return;

        let data: unknown = body;
        if (isJson) {
          try { data = JSON.parse(body); } catch { /* keep as string */ }
        }

        console.log(`✓ Captured [${status}] ${url}`);
        captured.push({ url, contentType: contentType.split(';')[0].trim(), status, data });
      } catch {
        // Response body already consumed or network error — ignore
      }
    })();

    pendingReads.push(p);
  });

  try {
    await page.goto(TARGET_URL, { waitUntil: 'domcontentloaded', timeout: 30_000 });
  } catch (e) {
    console.warn('Initial navigation timed out or errored — continuing anyway:', (e as Error).message);
  }

  // Wait for network to settle and charts to render
  console.log('Waiting for charts to load...');
  try {
    await page.waitForLoadState('networkidle', { timeout: 15_000 });
  } catch {
    console.warn('networkidle timeout — page may still have loaded useful data');
  }

  // Extra pause for any deferred chart fetches
  await page.waitForTimeout(4_000);

  // Drain all pending response reads
  await Promise.allSettled(pendingReads);

  // Also pull __NEXT_DATA__ from the page HTML (sometimes contains pre-fetched props)
  const nextData = await page.evaluate(() => {
    const el = document.getElementById('__NEXT_DATA__');
    return el?.textContent ?? null;
  });

  if (nextData) {
    try {
      const parsed = JSON.parse(nextData);
      const text = JSON.stringify(parsed);
      if (looksLikeWeaponData(text)) {
        console.log('✓ Captured __NEXT_DATA__ from page HTML');
        captured.push({
          url: `${TARGET_URL}#__NEXT_DATA__`,
          contentType: 'application/json',
          status: 200,
          data: parsed,
        });
      }
    } catch { /* malformed */ }
  }

  // Save debug page source
  const html = await page.content();
  fs.writeFileSync(DEBUG_HTML, html);
  console.log(`\nPage source saved to: ${path.relative(process.cwd(), DEBUG_HTML)}`);

  // Report all URLs intercepted (for debugging)
  console.log(`\n── All network requests (${allUrls.length}) ─────────────────────`);
  allUrls.forEach(u => console.log(' ', u));
  console.log('──────────────────────────────────────────────────────────────\n');

  if (captured.length === 0) {
    console.log(
      '⚠  No weapon-data JSON captured.\n' +
      '   Possible reasons:\n' +
      '   1. Cloudflare blocked the request (check the browser window)\n' +
      '   2. Data is hard-coded inside a JavaScript bundle (check /_next/static/)\n' +
      '   3. Data is fetched after user interaction (e.g., tab click triggers load)\n' +
      '\n' +
      '   Next steps:\n' +
      '   • Open DevTools Network tab on the page and filter by XHR/Fetch\n' +
      '   • Look for any request URLs listed above and re-run with a longer timeout\n'
    );
  } else {
    const out = { weapon: WEAPON_SLUG, game: GAME, url: TARGET_URL, captured };
    fs.writeFileSync(OUT_FILE, JSON.stringify(out, null, 2));
    console.log(`✓ Saved ${captured.length} response(s) to ${path.relative(process.cwd(), OUT_FILE)}`);
  }

  await browser.close();
}

main().catch(err => {
  console.error('Fatal:', err);
  process.exit(1);
});
