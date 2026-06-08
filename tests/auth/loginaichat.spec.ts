import { test, expect } from '../../fixtures/aichat.fixture';
import { pauseForCaseReview } from '../../utils/viewCase';

test.describe('P0: AI Chat Auth', () => {
  test.use({ role: 'DEFAULT', reuseSession: false });

  test.afterEach(async ({ page }, testInfo) => {
    await pauseForCaseReview(page, `Finished: ${testInfo.title}`);
  });

  test('default user can access dashboard', async ({ page }) => {
    await expect(page).toHaveURL(/\/dashboard/);
  });
});
