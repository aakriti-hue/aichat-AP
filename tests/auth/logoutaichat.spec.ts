import { test } from '../../fixtures/aichat.fixture';
import LogoutAichatPage from '../../pages/auth/LogoutAichat';
import { pauseForCaseReview } from '../../utils/viewCase';

test.describe('P0: AI Chat Logout', () => {
  test.use({ role: 'DEFAULT', reuseSession: false });

  test.afterEach(async ({ page }, testInfo) => {
    await pauseForCaseReview(page, `Finished: ${testInfo.title}`);
  });

  test('default user can log out', async ({ page }) => {
    const logoutPage = new LogoutAichatPage(page);

    await logoutPage.expectDashboardVisible();
    await logoutPage.logout();
    await logoutPage.expectLoggedOut();
  });

  test('logged out user cannot reopen dashboard directly', async ({ page }) => {
    const logoutPage = new LogoutAichatPage(page);

    await logoutPage.expectDashboardVisible();
    const dashboardPath = logoutPage.currentPath();

    await logoutPage.logout();
    await logoutPage.expectLoggedOut();

    await logoutPage.visitProtectedPath(dashboardPath);
    await logoutPage.expectLoggedOut();
  });
});
