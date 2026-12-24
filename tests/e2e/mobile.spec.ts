import { expect, test } from '@playwright/test';
import { dismissWizard } from './helpers/app';

const MOBILE_WIDTH = 390;
const MOBILE_HEIGHT = 664;

test.describe('Panel SIT en movil', () => {
  test.use({ viewport: { width: MOBILE_WIDTH, height: MOBILE_HEIGHT } });

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await dismissWizard(page);
  });

  test('la barra superior muestra todas las acciones principales dentro de la pantalla', async ({ page }) => {
    const ids = ['add-text', 'add-image', 'undo', 'redo', 'toolbar-more', 'export'];

    for (const id of ids) {
      const control = page.getByTestId(id);
      await expect(control).toBeVisible();
      const box = (await control.boundingBox()) ?? { x: 0, y: 0, width: 0, height: 0 };
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(MOBILE_WIDTH);
    }
  });

  test('el menu Mas agrupa las acciones de proyecto', async ({ page }) => {
    await page.getByTestId('toolbar-more').click();

    await expect(page.getByTestId('new-project')).toBeVisible();
    await expect(page.getByTestId('open-project')).toBeVisible();
    await expect(page.getByTestId('save-project')).toBeVisible();
  });

  test('el asistente ocupa la pantalla completa y no desborda en horizontal', async ({ page }) => {
    await page.getByTestId('toolbar-more').click();
    await page.getByTestId('open-assistant').click();
    await expect(page.getByTestId('wizard')).toBeVisible();

    const paper = (await page.locator('.MuiDialog-paper').boundingBox()) ?? { width: 0 };
    expect(paper.width).toBe(MOBILE_WIDTH);

    const metrics = await page.evaluate(() => {
      const content = document.querySelector('.MuiDialogContent-root');
      return content ? { scrollWidth: content.scrollWidth, clientWidth: content.clientWidth } : null;
    });
    expect(metrics).not.toBeNull();
    expect((metrics?.scrollWidth ?? 0) as number).toBeLessThanOrEqual((metrics?.clientWidth ?? 0) + 1);

    // En movil el stepper se sustituye por un contador de pasos.
    await expect(page.getByText('Paso 1 de 3')).toBeVisible();
  });

  test('el boton del panel se ancla en la esquina inferior derecha', async ({ page }) => {
    const button = page.getByTestId('open-panel');
    await expect(button).toBeVisible();

    const box = (await button.boundingBox()) ?? { x: 0, y: 0, width: 0, height: 0 };
    expect(box.x + box.width / 2).toBeGreaterThan(MOBILE_WIDTH / 2);
    expect(box.y + box.height / 2).toBeGreaterThan(MOBILE_HEIGHT / 2);
    expect(box.x + box.width).toBeLessThanOrEqual(MOBILE_WIDTH);
    expect(box.y + box.height).toBeLessThanOrEqual(MOBILE_HEIGHT);
  });

  test('anade texto y abre el panel lateral desde la barra compacta', async ({ page }) => {
    await page.getByTestId('add-text').click();
    await page.getByLabel('Mostrar panel').click();

    await expect(page.getByTestId('layer-row')).toHaveCount(1);
  });
});
