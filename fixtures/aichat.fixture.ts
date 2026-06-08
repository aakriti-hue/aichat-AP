import { test as base, Page } from '@playwright/test';
import fs from 'fs';
import LoginAichatPage from '../pages/auth/Loginaichat';
import { ENV, PREFIX } from '../utils/env';
import type { Role } from '../config/roles';

const STORAGE_DIR = 'storage/aichat';
const LOGIN_URL = /\/auth\/login|\/login|\/register/;
const DASHBOARD_URL = /\/dashboard/;

type StorageMeta = {
  dashboardPath?: string;
};

type Fixtures = {
  role: Role;
  workspaceName: string;
  reuseSession: boolean;
  page: Page;
};

function getCred(role: Role) {
  const email = process.env[`${PREFIX}_${role}_EMAIL`];
  const password = process.env[`${PREFIX}_${role}_PASSWORD`];

  if (!email || !password) {
    throw new Error(
      `Missing AI Chat credentials for role "${role}". Expected: ${PREFIX}_${role}_EMAIL and ${PREFIX}_${role}_PASSWORD`,
    );
  }

  return { email, password };
}

function getWorkspaceName(role: Role, defaultWorkspaceName: string) {
  return (
    process.env[`${PREFIX}_${role}_WORKSPACE`] ||
    process.env[`${PREFIX}_DEFAULT_WORKSPACE`] ||
    defaultWorkspaceName
  );
}

function getStoragePaths(role: Role, projectName: string) {
  const name = `${ENV}-${projectName}-${role.toLowerCase()}`;

  return {
    state: `${STORAGE_DIR}/${name}.json`,
    meta: `${STORAGE_DIR}/${name}.meta.json`,
  };
}

function hasValidStorage(file: string) {
  if (!fs.existsSync(file)) {
    return false;
  }

  try {
    const stored = JSON.parse(fs.readFileSync(file, 'utf-8'));
    const cookies = Array.isArray(stored.cookies) ? stored.cookies : [];
    const origins = Array.isArray(stored.origins) ? stored.origins : [];

    return Boolean(
      cookies.length ||
        origins.some((origin: { localStorage?: unknown[] }) => origin.localStorage?.length),
    );
  } catch {
    return false;
  }
}

function readDashboardPath(file: string) {
  if (!fs.existsSync(file)) {
    return undefined;
  }

  try {
    const meta = JSON.parse(fs.readFileSync(file, 'utf-8')) as StorageMeta;
    return meta.dashboardPath?.startsWith('/') ? meta.dashboardPath : undefined;
  } catch {
    return undefined;
  }
}

function writeDashboardPath(file: string, page: Page) {
  const url = new URL(page.url());
  const meta: StorageMeta = {
    dashboardPath: `${url.pathname}${url.search}${url.hash}`,
  };

  fs.writeFileSync(file, JSON.stringify(meta, null, 2));
}

async function redirectedToLogin(page: Page) {
  if (LOGIN_URL.test(page.url())) {
    return true;
  }

  try {
    await page.waitForURL(LOGIN_URL, { timeout: 5000 });
    return true;
  } catch {
    return LOGIN_URL.test(page.url());
  }
}

async function restoreStoredSession(page: Page, metaPath: string) {
  const dashboardPath = readDashboardPath(metaPath);

  if (!dashboardPath) {
    return false;
  }

  await page.goto(dashboardPath);
  await page.waitForLoadState('domcontentloaded');

  if (await redirectedToLogin(page)) {
    return false;
  }

  return DASHBOARD_URL.test(page.url());
}

export const test = base.extend<Fixtures>({
  role: ['DEFAULT', { option: true }],
  workspaceName: ['Aakriti WS', { option: true }],
  reuseSession: [true, { option: true }],

  page: async ({ browser, role, workspaceName, reuseSession }, use, testInfo) => {
    testInfo.setTimeout(120000);
    fs.mkdirSync(STORAGE_DIR, { recursive: true });

    const paths = getStoragePaths(role, testInfo.project.name);
    let context = await browser.newContext(
      reuseSession && hasValidStorage(paths.state) ? { storageState: paths.state } : {},
    );
    let page = await context.newPage();

    const hasSession = reuseSession ? await restoreStoredSession(page, paths.meta) : false;

    if (!hasSession) {
      await context.close();

      context = await browser.newContext();
      page = await context.newPage();

      const { email, password } = getCred(role);
      const loginPage = new LoginAichatPage(page);
      const selectedWorkspace = getWorkspaceName(role, workspaceName);

      await loginPage.fullLogin(email, password, selectedWorkspace);
      if (reuseSession) {
        await context.storageState({ path: paths.state });
        writeDashboardPath(paths.meta, page);
      }
    }

    await use(page);

    try {
      await context.close();
    } catch (e) {
      console.warn('[aichat fixture] Error closing context:', e);
    }
  },
});

export { expect } from '@playwright/test';
