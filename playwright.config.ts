import { defineConfig } from '@playwright/test';
import config from './utils/env';

const ciWafToken = process.env.CI_WAF_TOKEN;
const isDebug = !!process.env.PWDEBUG;

export default defineConfig({
  testDir: './tests',

  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,

  timeout: 40000,
  expect: {
    timeout: 20000,
  },

  use: {
    baseURL: config.baseURL,
    headless: !!process.env.CI,
    ignoreHTTPSErrors: true,
    extraHTTPHeaders: ciWafToken ? { 'x-ci-waf-token': ciWafToken } : {},

    video: 'retain-on-failure',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',

    actionTimeout: 20000,
    navigationTimeout: 20000,

    //  Debug = real responsive browser
    viewport: isDebug ? null : undefined,
  },

  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
        viewport: isDebug ? undefined : { width: 1366, height: 768 },
      },
    },
    {
      name: 'firefox',
      use: {
        browserName: 'firefox',
        viewport: isDebug ? undefined : { width: 1366, height: 768 },
      },
    },
    {
      name: 'webkit',
      use: {
        browserName: 'webkit',
        viewport: isDebug ? undefined : { width: 1366, height: 768 },
      },
    },
  ],

  reporter: process.env.CI ? 'html' : 'list',
});
