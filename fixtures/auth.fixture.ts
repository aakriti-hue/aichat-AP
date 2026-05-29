import { test as base, Page } from '@playwright/test';
import fs from 'fs';
import LoginPage from '../pages/auth/LoginPage';
import env, { PREFIX } from '../utils/env';
import type { Role } from '../config/roles';

// ---------- HELPERS ----------
function getCred(role: Role) {
  const email = process.env[`${PREFIX}_${role}_EMAIL`];
  const password = process.env[`${PREFIX}_${role}_PASSWORD`];

  if (!email || !password) {
    throw new Error(
      `Missing credentials for role "${role}". Expected: ${PREFIX}_${role}_EMAIL and ${PREFIX}_${role}_PASSWORD`,
    );
  }

  return { email, password };
}

function getStoragePath(role: Role) {
  return `storage/${role.toLowerCase()}.json`;
}

// ---------- TYPES ----------
type Fixtures = {
  role: Role;
  page: Page;
};

// ---------- FIXTURE ----------
export const test = base.extend<Fixtures>({
  role: ['DEFAULT', { option: true }],

  page: async ({ browser, role }, use, testInfo) => {
    testInfo.setTimeout(120000);
    const file = getStoragePath(role);

    if (!fs.existsSync('storage')) {
      fs.mkdirSync('storage', { recursive: true });
    }

    // validate storage has cookies before using it
    let hasValidStorage = false;

    if (fs.existsSync(file)) {
      const stored = JSON.parse(fs.readFileSync(file, 'utf-8'));
      hasValidStorage = stored.cookies && stored.cookies.length > 0;
    }

    let context = await browser.newContext(hasValidStorage ? { storageState: file } : {});
    let page = await context.newPage();

    // check session via protected route

    await page.goto(`${env.baseURL}/dashboard`, {});
    await page.goto('/dashboard');

    if (page.url().includes('/dashboard')) {
      try {
        // wait briefly to see if redirect happens to auth pages
        await page.waitForURL(/login|register/, { timeout: 10000 });
      } catch {
        // no redirect → still on dashboard (valid session)
      }
    }
    await page.waitForTimeout(1000);

    const sessionExpired = page.url().includes('/login') || page.url().includes('/register');

    // re-login if session expired
    if (sessionExpired) {
      // close old context safely
      try {
        await context.close();
      } catch (e) {
        console.error('Failed to close context:', e);
      }
      // create fresh context
      const freshContext = await browser.newContext();
      const freshPage = await freshContext.newPage();

      await freshPage.goto(env.baseURL);

      const { email, password } = getCred(role);
      const loginPage = new LoginPage(freshPage);

      await loginPage.fullLogin(email, password);
      await freshPage.waitForURL((url) => !url.pathname.includes('login'), { timeout: 15000 });

      await freshPage.waitForURL(
        (url) =>
          url.pathname.startsWith('/dashboard') ||
          url.pathname.startsWith('/onboarding') ||
          url.pathname.startsWith('/profile'),
        { timeout: 15000 },
      );
      await freshContext.storageState({ path: file });

      // reassign to outer variables
      context = freshContext;
      page = freshPage;
    }

    await use(page);

    // close whatever context is active
    try {
      await context.close();
    } catch (e) {
      console.warn('[fixture] Error closing context:', e);
    }
  },
});

export { expect } from '@playwright/test';
