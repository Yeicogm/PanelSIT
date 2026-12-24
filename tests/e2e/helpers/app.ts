import type { Page } from '@playwright/test';

export async function dismissWizard(page: Page): Promise<void> {
  const wizard = page.getByTestId('wizard');
  await page
    .locator('.konvajs-content canvas')
    .first()
    .waitFor({ state: 'attached', timeout: 15000 });
  const appeared = await wizard
    .waitFor({ state: 'attached', timeout: 3000 })
    .then(() => true)
    .catch(() => false);
  if (!appeared) {
    return;
  }
  await page.getByTestId('wizard-skip').click();
  await wizard.waitFor({ state: 'detached', timeout: 5000 }).catch(() => undefined);
}
