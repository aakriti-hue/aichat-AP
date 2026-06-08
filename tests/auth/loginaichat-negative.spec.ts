import { expect, Page, test } from '@playwright/test';
import LoginAichatPage from '../../pages/auth/Loginaichat';
import { pauseForCaseReview } from '../../utils/viewCase';

const DASHBOARD_URL = /\/dashboard/;

async function waitForLoginAttemptToSettle(page: Page) {
  await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(async () => {
    await page.waitForTimeout(1000);
  });
}

async function expectStillOnLogin(page: Page, loginPage: LoginAichatPage) {
  await expect(page).not.toHaveURL(DASHBOARD_URL);
  await loginPage.expectPasswordLoginForm();
}

test.describe('P1: AI Chat Login Negative Scenarios', () => {
  test.afterEach(async ({ page }, testInfo) => {
    await pauseForCaseReview(page, `Finished: ${testInfo.title}`);
  });

  test('does not submit invalid email format', async ({ page }) => {
    const loginPage = new LoginAichatPage(page);

    await loginPage.gotoPasswordLogin();
    await loginPage.fillPasswordCredentials('not-an-email', 'Password123!');
    await loginPage.submitLoginIfEnabled();

    await expectStillOnLogin(page, loginPage);
  });



  test('does not authenticate with invalid credentials', async ({ page }, testInfo) => {
    const loginPage = new LoginAichatPage(page);
    const invalidEmail = `invalid-${testInfo.workerIndex}-${Date.now()}@example.com`;

    await loginPage.gotoPasswordLogin();
    await loginPage.fillPasswordCredentials(invalidEmail, 'WrongPassword123!');
    await loginPage.submitLogin();
    await waitForLoginAttemptToSettle(page);

    await expectStillOnLogin(page, loginPage);
  });
});
