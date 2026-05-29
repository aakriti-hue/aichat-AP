import { Page } from '@playwright/test';

export default class SearchPage {
  constructor(private page: Page) {}

  async clickSearch() {
    await this.page.getByRole('link', { name: 'Search', exact: true }).click();
  }
}
