import type { Page, Response } from '@playwright/test';

export class HomePage {
  constructor(private readonly page: Page) {}

  open(): Promise<Response | null> {
    return this.page.goto('/');
  }
}
