import { expect, Locator, Page } from '@playwright/test';
import { pauseForStepReview } from '../../utils/viewCase';

export default class LoginAichatPage {
  constructor(private page: Page) {}

  passwordLoginLink() {
    return this.page.getByRole('link', { name: /^Login with Password$/i });
  }

  emailInput() {
    return this.page
      .getByLabel('Email', { exact: true })
      .or(this.page.getByRole('textbox', { name: /^Email$/i }))
      .first();
  }

  passwordInput() {
    return this.page
      .getByLabel('Password', { exact: true })
      .or(this.page.locator('input[type="password"]'))
      .first();
  }

  loginButton() {
    return this.page.getByRole('button', { name: /^Login$/i });
  }

  async goto() {
    await this.page.goto('/auth/login');
    await this.reviewStep('Opened login page');
  }

  async gotoPasswordLogin() {
    await this.goto();
    await this.openPasswordLogin();
  }

  async openPasswordLogin() {
    const passwordLoginLink = this.passwordLoginLink();

    if (await this.isVisible(passwordLoginLink)) {
      await Promise.all([
        this.page.waitForURL(/\/auth\/login\/password/, { timeout: 10000 }).catch(() => undefined),
        passwordLoginLink.click(),
      ]);
      await this.reviewStep('Clicked Login with Password');
    }

    await this.expectPasswordLoginForm();
  }

  async expectPasswordLoginForm() {
    await expect(this.emailInput()).toBeVisible();
    await expect(this.passwordInput()).toBeVisible();
    await expect(this.loginButton()).toBeVisible();
    await this.reviewStep('Password login form is visible');
  }

  async fillPasswordCredentials(email: string, password: string) {
    const emailInput = this.emailInput();
    const passwordInput = this.passwordInput();

    await expect(emailInput).toBeVisible();
    await emailInput.fill(email);
    await expect(emailInput).toHaveValue(email);
    await this.reviewStep(`Email entered: ${email}`);

    await passwordInput.fill(password);
    await expect(passwordInput).toHaveValue(password);
    await this.reviewStep(password ? 'Password entered' : 'Password field left empty');
  }

  async submitLogin() {
    await this.loginButton().click();
    await this.reviewStep('Login submitted');
  }

  async submitLoginIfEnabled() {
    const loginButton = this.loginButton();

    await expect(loginButton).toBeVisible();

    if (await loginButton.isEnabled().catch(() => false)) {
      await loginButton.click();
      await this.reviewStep('Login submitted');
    } else {
      await this.reviewStep('Login button is disabled');
    }
  }

  async loginWithPassword(email: string, password: string) {
    await this.openPasswordLogin();
    await this.fillPasswordCredentials(email, password);
    await this.submitLogin();
  }

  async selectWorkspace(workspaceName: string) {
    if (/\/dashboard/.test(this.page.url())) {
      return;
    }

    const workspace = this.page.getByRole('button', { name: workspaceName });

    try {
      await workspace.waitFor({ state: 'visible', timeout: 15000 });
      await this.reviewStep(`Workspace visible: ${workspaceName}`);
      await workspace.click();
      await this.reviewStep(`Workspace selected: ${workspaceName}`);
    } catch {
      if (!/\/dashboard/.test(this.page.url())) {
        throw new Error(`Workspace "${workspaceName}" was not visible and the page did not reach dashboard.`);
      }
    }
  }

  async fullLogin(email: string, password: string, workspaceName = 'CG CGRM') {
    await this.goto();
    await this.loginWithPassword(email, password);
    await this.selectWorkspace(workspaceName);
    await expect(this.page).toHaveURL(/\/dashboard/);
    await this.reviewStep('Dashboard is visible');
  }

  private async reviewStep(label: string) {
    await pauseForStepReview(this.page, label);
  }

  private async isVisible(locator: Locator, timeout = 5000) {
    try {
      await locator.waitFor({ state: 'visible', timeout });
      return true;
    } catch {
      return false;
    }
  }
}
