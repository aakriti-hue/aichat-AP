import { expect, Page } from '@playwright/test';
import { pauseForStepReview } from '../../utils/viewCase';

const PASSWORD_LOGIN_PATH = '/auth/login/password';
const PASSWORD_LOGIN_URL = /\/auth\/login\/password/;
const DASHBOARD_URL = /\/dashboard/;

export default class LoginAichatPage {
  constructor(private page: Page) {}

  emailInput() {
    return this.page
      .getByRole('textbox', { name: /^Email$/i })
      .or(this.page.getByLabel('Email', { exact: true }))
      .or(this.page.locator('input[name="email"]'))
      .first();
  }

  passwordInput() {
    return this.page
      .getByRole('textbox', { name: /^Password$/i })
      .or(this.page.getByLabel('Password', { exact: true }))
      .or(this.page.locator('input[type="password"]'))
      .first();
  }

  loginButton() {
    return this.page.getByRole('button', { name: /^Login$/i });
  }

  async goto() {
    await this.gotoPasswordLogin();
  }

  async gotoPasswordLogin() {
    await this.page.goto(PASSWORD_LOGIN_PATH);
    await expect(this.page).toHaveURL(PASSWORD_LOGIN_URL);
    await this.reviewStep('Opened password login page');
    await this.expectPasswordLoginForm();
  }

  async openPasswordLogin() {
    if (!PASSWORD_LOGIN_URL.test(this.page.url())) {
      await this.gotoPasswordLogin();
      return;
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
    await this.expectPasswordLoginForm();
    await this.fillPasswordCredentials(email, password);
    await this.submitLogin();
  }

  async selectWorkspace(workspaceName: string) {
    if (DASHBOARD_URL.test(this.page.url())) {
      return;
    }

    const workspace = this.page.getByRole('button', {
      name: new RegExp(escapeRegExp(workspaceName), 'i'),
    });

    try {
      await workspace.waitFor({ state: 'visible', timeout: 15000 });
      await this.reviewStep(`Workspace visible: ${workspaceName}`);
      await workspace.click();
      await this.reviewStep(`Workspace selected: ${workspaceName}`);
    } catch {
      if (!DASHBOARD_URL.test(this.page.url())) {
        throw new Error(`Workspace "${workspaceName}" was not visible and the page did not reach dashboard.`);
      }
    }
  }

  async fullLogin(email: string, password: string, workspaceName = 'Aakriti WS') {
    await this.gotoPasswordLogin();
    await this.loginWithPassword(email, password);
    await this.selectWorkspace(workspaceName);
    await expect(this.page).toHaveURL(DASHBOARD_URL);
    await this.reviewStep('Dashboard is visible');
  }

  private async reviewStep(label: string) {
    await pauseForStepReview(this.page, label);
  }
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
