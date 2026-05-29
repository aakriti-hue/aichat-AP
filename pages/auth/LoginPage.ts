import { Page } from '@playwright/test';
import env from '../../utils/env';
import { expect } from '@playwright/test';

export default class LoginPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto(env.baseURL);
  }

  async openLogin() {
    await this.page.getByRole('button', { name: 'Sign up/Login' }).click();
    await this.page.waitForURL(/register/);
    await this.page.waitForTimeout(1000);
    await this.page.getByText('Sign in', { exact: true }).click();
    await this.page.waitForURL(/login/);
    await expect(this.page.getByRole('heading', { name: 'Sign in to your account' })).toBeVisible();
  }

  async loginWithEmail(email: string, password: string) {
    await this.page.getByRole('button', { name: 'Continue with email' }).click();

    await this.page.getByRole('textbox', { name: 'Email' }).fill(email);
    await this.page.getByRole('button', { name: 'Continue', exact: true }).click();

    await this.page.getByRole('textbox', { name: 'Password' }).fill(password);
    await this.page.getByRole('button', { name: 'Continue', exact: true }).click();
    await this.page.waitForURL(/dashboard|profile|onboarding/);
  }

  async fullLogin(email: string, password: string) {
    await this.goto();
    await this.openLogin();
    await this.loginWithEmail(email, password);
  }
}
