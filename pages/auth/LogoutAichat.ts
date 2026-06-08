import { expect, Locator, Page } from '@playwright/test';
import { pauseForStepReview } from '../../utils/viewCase';

const DASHBOARD_URL = /\/dashboard/;
const LOGIN_URL = /\/auth\/login|\/login|\/register/;
const LOGOUT_ACTION = /^\s*(log\s*out|logout|sign\s*out)\s*$/i;
const CONFIRM_ACTION = /^\s*(log\s*out|logout|sign\s*out|confirm|yes)\s*$/i;

export default class LogoutAichatPage {
  constructor(private page: Page) {}

  accountMenuTrigger() {
    return this.page
      .locator('[data-sidebar="footer"] [aria-haspopup="menu"]')
      .or(this.page.locator('[data-sidebar="footer"] button').filter({ hasText: /@/ }))
      .last();
  }

  logoutAction() {
    return this.page
      .getByRole('menuitem', { name: LOGOUT_ACTION })
      .or(this.page.getByRole('button', { name: LOGOUT_ACTION }))
      .or(this.page.getByText(LOGOUT_ACTION))
      .last();
  }

  currentPath() {
    const url = new URL(this.page.url());
    return `${url.pathname}${url.search}${url.hash}`;
  }

  async expectDashboardVisible() {
    await expect(this.page).toHaveURL(DASHBOARD_URL);
    await expect(this.page.getByText('Dashboard', { exact: true }).first()).toBeVisible();
    await this.reviewStep('Dashboard is visible before logout');
  }

  async openAccountMenu() {
    const accountMenuTrigger = this.accountMenuTrigger();

    await expect(accountMenuTrigger).toBeVisible();
    await accountMenuTrigger.click();
    await this.reviewStep('Opened account menu');
    await expect(this.logoutAction()).toBeVisible();
  }

  async submitLogout() {
    await this.logoutAction().click();
    await this.reviewStep('Logout clicked');
    await this.confirmLogoutIfPrompted();
  }

  async logout() {
    await this.openAccountMenu();
    await this.submitLogout();
    await this.waitForLogoutRedirect();
  }

  async visitProtectedPath(path: string) {
    await this.page.goto(path);
    await this.page.waitForLoadState('domcontentloaded');
    await this.reviewStep(`Opened protected path: ${path}`);
  }

  async expectLoggedOut() {
    await expect(this.page).toHaveURL(LOGIN_URL, { timeout: 20000 });
    await expect(this.page).not.toHaveURL(DASHBOARD_URL);
    await expect(this.page.getByText(/Login to AiChat/i).first()).toBeVisible();
    await this.reviewStep('Login page is visible after logout');
  }

  private async confirmLogoutIfPrompted() {
    const dialog = this.page
      .getByRole('dialog')
      .filter({ hasText: /log\s*out|logout|sign\s*out/i })
      .first();

    if (!(await this.isVisible(dialog, 3000))) {
      return;
    }

    await dialog.getByRole('button', { name: CONFIRM_ACTION }).last().click();
    await this.reviewStep('Confirmed logout');
  }

  private async waitForLogoutRedirect() {
    await this.page.waitForURL(LOGIN_URL, { timeout: 20000 }).catch(async () => {
      await this.page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => undefined);
    });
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
