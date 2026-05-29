import { test } from '@playwright/test';
import LoginPage from '../../pages/auth/LoginPage';
import { PREFIX } from '../../utils/env';

test.describe('P0: Auth', () => {
  test.setTimeout(50000);
  test('login should work', async ({ page }) => {
    const loginPage = new LoginPage(page);

    const email = process.env[`${PREFIX}_DEFAULT_EMAIL`]!;
    const password = process.env[`${PREFIX}_DEFAULT_PASSWORD`]!;

    await loginPage.fullLogin(email, password);
  });
});
