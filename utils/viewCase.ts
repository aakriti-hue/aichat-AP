import type { Page } from '@playwright/test';

const DEFAULT_CASE_VIEW_MS = 5000;
const DEFAULT_STEP_VIEW_MS = 2000;

function getDelay(name: string, fallback: number) {
  if (process.env.CI) {
    return 0;
  }

  const value = Number.parseInt(process.env[name] || '', 10);
  return Number.isFinite(value) && value >= 0 ? value : fallback;
}

async function showReviewLabel(page: Page, label: string) {
  await page
    .evaluate((text) => {
      const id = 'playwright-review-step';
      let element = document.getElementById(id);

      if (!element) {
        element = document.createElement('div');
        element.id = id;
        element.style.position = 'fixed';
        element.style.top = '16px';
        element.style.left = '16px';
        element.style.zIndex = '2147483647';
        element.style.padding = '10px 14px';
        element.style.borderRadius = '6px';
        element.style.background = '#111827';
        element.style.color = '#ffffff';
        element.style.font = '600 14px Arial, sans-serif';
        element.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.24)';
        element.style.pointerEvents = 'none';
        document.body.appendChild(element);
      }

      element.textContent = text;
    }, label)
    .catch(() => undefined);
}

export function getCaseViewMs() {
  return getDelay('CASE_VIEW_MS', DEFAULT_CASE_VIEW_MS);
}

export function getStepViewMs() {
  return getDelay('STEP_VIEW_MS', DEFAULT_STEP_VIEW_MS);
}

export async function pauseForCaseReview(page: Page, label = 'Case complete') {
  const delay = getCaseViewMs();

  if (delay > 0) {
    await showReviewLabel(page, label);
    await page.waitForTimeout(delay).catch(() => undefined);
  }
}

export async function pauseForStepReview(page: Page, label: string) {
  const delay = getStepViewMs();

  if (delay > 0) {
    await showReviewLabel(page, label);
    await page.waitForTimeout(delay).catch(() => undefined);
  }
}
