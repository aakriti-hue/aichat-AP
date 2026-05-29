import { test, expect } from '../../fixtures/auth.fixture';
import SearchPage from '../../pages/search/SearchPage';

test.describe('P1: Search', () => {
  test.use({ role: 'ADMIN' });

  test('admin can navigate to search', async ({ page }) => {
    const searchPage = new SearchPage(page);
    await searchPage.clickSearch();
    await expect(page).toHaveURL(/search/);
  });
});
