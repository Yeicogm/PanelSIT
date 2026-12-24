import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { containsColor, decodePng, pixelAt } from './helpers/png';
import { dismissWizard } from './helpers/app';

const FIXTURE = 'tests/e2e/fixtures/sample.png';

interface StageGeometry {
  left: number;
  top: number;
  width: number;
  height: number;
}

async function stageGeometry(page: Page): Promise<StageGeometry> {
  return page.evaluate(() => {
    const canvas = document.querySelector('.konvajs-content canvas') as HTMLCanvasElement | null;
    if (!canvas) {
      throw new Error('No se encuentra el lienzo');
    }
    const rect = canvas.getBoundingClientRect();
    return { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
  });
}

async function canvasPixel(page: Page, x: number, y: number): Promise<number[]> {
  return page.evaluate(
    ([px, py]) => {
      const canvas = document.querySelector('.konvajs-content canvas') as HTMLCanvasElement;
      const context = canvas.getContext('2d');
      if (!context) {
        throw new Error('No hay contexto 2D');
      }
      return Array.from(context.getImageData(px as number, py as number, 1, 1).data);
    },
    [x, y]
  );
}

async function setHex(page: Page, testId: string, value: string): Promise<void> {
  const field = page.getByTestId(testId);
  await field.fill(value);
  await field.press('Enter');
}

test.describe('Panel SIT', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await dismissWizard(page);
    await expect(page.getByTestId('add-text')).toBeVisible();
    await expect(page.getByTestId('canvas-width')).toHaveValue('512');
  });

  test('el asistente crea un panel con el texto pedido', async ({ page }) => {
    await page.getByTestId('open-assistant').click();
    await expect(page.getByTestId('wizard')).toBeVisible();
    await page.getByTestId('wizard-text').fill('SIT 2026');
    await page.getByTestId('wizard-next').click();
    await page.getByTestId('wizard-image-no').click();
    await page.getByTestId('wizard-create').click();

    await expect(page.getByTestId('wizard')).toHaveCount(0);
    await expect(page.getByTestId('layer-row')).toHaveCount(1);
    await expect(page.getByTestId('canvas-width')).toHaveValue('512');
    await expect(page.getByTestId('canvas-height')).toHaveValue('384');

    await page.locator('[data-testid^="layer-item-"]').first().click();
    await expect(page.getByTestId('text-content')).toHaveValue('SIT 2026');
    expect(Number(await page.getByTestId('text-font-size').inputValue())).toBeGreaterThan(0);
  });

  test('el asistente coloca la imagen a la izquierda y el texto a la derecha', async ({ page }) => {
    await page.getByTestId('open-assistant').click();
    await expect(page.getByTestId('wizard')).toBeVisible();
    await page.getByTestId('wizard-text').fill('SIT 2026');
    await page.getByTestId('wizard-next').click();
    await page.getByTestId('wizard-image-yes').click();
    await page.locator('[data-testid="wizard-image-input"]').setInputFiles(FIXTURE);
    await page.getByTestId('wizard-next').click();
    await page.getByTestId('wizard-placement-left').click();
    await page.getByTestId('wizard-next').click();
    await page.getByTestId('wizard-create').click();

    await expect(page.getByTestId('wizard')).toHaveCount(0);
    await expect(page.getByTestId('layer-row')).toHaveCount(2);

    const items = page.locator('[data-testid^="layer-item-"]');
    await items.nth(0).click();
    const textX = Number(await page.getByTestId('layer-x').inputValue());
    await items.nth(1).click();
    const imageX = Number(await page.getByTestId('layer-x').inputValue());

    expect(imageX).toBeLessThan(textX);
    expect(imageX).toBeLessThan(60);
    expect(textX).toBeGreaterThan(200);
  });

  test('el asistente ofrece un paso para elegir donde se coloca la imagen', async ({ page }) => {
    await page.getByTestId('open-assistant').click();
    await page.getByTestId('wizard-text').fill('SIT 2026');
    await page.getByTestId('wizard-next').click();
    await page.getByTestId('wizard-image-yes').click();
    await page.locator('[data-testid="wizard-image-input"]').setInputFiles(FIXTURE);

    // El paso de colocacion solo aparece cuando hay imagen.
    await page.getByTestId('wizard-next').click();
    await expect(page.getByTestId('wizard-placement')).toBeVisible();

    await page.getByTestId('wizard-placement-top').click();
    await page.getByTestId('wizard-next').click();
    await page.getByTestId('wizard-create').click();

    await expect(page.getByTestId('wizard')).toHaveCount(0);
    await expect(page.getByTestId('layer-row')).toHaveCount(2);

    const items = page.locator('[data-testid^="layer-item-"]');
    await items.nth(0).click();
    const textY = Number(await page.getByTestId('layer-y').inputValue());
    await items.nth(1).click();
    const imageY = Number(await page.getByTestId('layer-y').inputValue());

    expect(imageY).toBeLessThan(textY);
  });

  test('el asistente puede usar el escudo de Marbella y colocarlo a la derecha', async ({ page }) => {
    await page.getByTestId('open-assistant').click();
    await page.getByTestId('wizard-text').fill('SIT 2026');
    await page.getByTestId('wizard-next').click();
    await page.getByTestId('wizard-image-yes').click();
    await page.getByTestId('wizard-image-escudo').click();
    await expect(page.getByText('escudo-marbella.png')).toBeVisible();

    await page.getByTestId('wizard-next').click();
    await expect(page.getByTestId('wizard-placement')).toBeVisible();
    await page.getByTestId('wizard-placement-right').click();
    await page.getByTestId('wizard-next').click();
    await page.getByTestId('wizard-create').click();

    await expect(page.getByTestId('wizard')).toHaveCount(0);
    await expect(page.getByTestId('layer-row')).toHaveCount(2);

    const items = page.locator('[data-testid^="layer-item-"]');
    await items.nth(0).click();
    const textX = Number(await page.getByTestId('layer-x').inputValue());
    await items.nth(1).click();
    const imageX = Number(await page.getByTestId('layer-x').inputValue());

    expect(imageX).toBeGreaterThan(textX);
    expect(imageX).toBeGreaterThan(250);
  });

  test('anade texto y cambia los colores del texto y del fondo', async ({ page }) => {
    await page.getByTestId('add-text').click();
    await expect(page.getByTestId('layer-row')).toHaveCount(1);

    await setHex(page, 'background-text', '#ff0000');
    await setHex(page, 'text-color-text', '#0000ff');

    await expect(page.getByTestId('background-text')).toHaveValue('#ff0000');
    await expect(page.getByTestId('text-color-text')).toHaveValue('#0000ff');

    const pixel = await canvasPixel(page, 3, 3);
    expect(pixel[0]).toBeGreaterThan(240);
    expect(pixel[1]).toBeLessThan(15);
    expect(pixel[2]).toBeLessThan(15);
  });

  test('el tamano del panel se mantiene tras cambiarlo', async ({ page }) => {
    await page.getByTestId('preset-panel-hd').click();
    await expect(page.getByTestId('canvas-width')).toHaveValue('1024');
    await expect(page.getByTestId('canvas-height')).toHaveValue('768');

    await page.waitForTimeout(1200);
    await expect(page.getByTestId('canvas-width')).toHaveValue('1024');

    await page.reload();
    await dismissWizard(page);
    await expect(page.getByTestId('canvas-width')).toHaveValue('1024');
    await expect(page.getByTestId('canvas-height')).toHaveValue('768');
  });

  test('cambia el tamano del lienzo', async ({ page }) => {
    await page.getByTestId('canvas-width').fill('800');
    await page.getByTestId('canvas-width').press('Enter');
    await page.getByTestId('canvas-height').fill('600');
    await page.getByTestId('canvas-height').press('Enter');

    await expect(page.getByTestId('canvas-width')).toHaveValue('800');
    await expect(page.getByTestId('canvas-height')).toHaveValue('600');

    const geometry = await stageGeometry(page);
    const ratio = geometry.width / geometry.height;
    expect(ratio).toBeGreaterThan(1.32);
    expect(ratio).toBeLessThan(1.35);
  });

  test('anade una imagen y mueve el texto y la imagen', async ({ page }) => {
    await page.locator('[data-testid="image-input"]').setInputFiles(FIXTURE);
    await expect(page.getByTestId('layer-row')).toHaveCount(1);

    const canvasWidth = Number(await page.getByTestId('canvas-width').inputValue());
    const canvasHeight = Number(await page.getByTestId('canvas-height').inputValue());
    const geometry = await stageGeometry(page);
    const scale = geometry.width / canvasWidth;

    await page.getByTestId('layer-row').first().locator('[data-testid^="layer-item-"]').click();
    const imageX = Number(await page.getByTestId('layer-x').inputValue());
    const imageY = Number(await page.getByTestId('layer-y').inputValue());

    const startX = geometry.left + (imageX + 30) * scale;
    const startY = geometry.top + (imageY + 30) * scale;
    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(startX + 60, startY + 40, { steps: 8 });
    await page.mouse.up();

    await expect
      .poll(async () => Number(await page.getByTestId('layer-x').inputValue()))
      .toBeGreaterThan(imageX);

    await page.getByTestId('add-text').click();
    await expect(page.getByTestId('layer-row')).toHaveCount(2);
    const textX = Number(await page.getByTestId('layer-x').inputValue());
    const textY = Number(await page.getByTestId('layer-y').inputValue());

    const textStartX = geometry.left + (textX + 10) * scale;
    const textStartY = geometry.top + (textY + 10) * scale;
    await page.mouse.move(textStartX, textStartY);
    await page.mouse.down();
    await page.mouse.move(textStartX + 30, textStartY + 20, { steps: 6 });
    await page.mouse.up();

    await expect
      .poll(async () => Number(await page.getByTestId('layer-x').inputValue()))
      .toBeGreaterThan(textX);
    expect(canvasHeight).toBeGreaterThan(0);
  });

  test('quita el color de fondo de una imagen eligiendolo en el lienzo', async ({ page }) => {
    await setHex(page, 'background-text', '#ff0000');
    await page.locator('[data-testid="image-input"]').setInputFiles(FIXTURE);
    await expect(page.getByTestId('layer-row')).toHaveCount(1);

    await page.locator('[data-testid^="layer-item-"]').first().click();
    await expect(page.getByTestId('pick-background-color')).toBeVisible();

    const imageX = Number(await page.getByTestId('layer-x').inputValue());
    const imageY = Number(await page.getByTestId('layer-y').inputValue());
    const canvasWidth = Number(await page.getByTestId('canvas-width').inputValue());
    const geometry = await stageGeometry(page);
    const scale = geometry.width / canvasWidth;

    await page.getByTestId('pick-background-color').click();
    await expect(page.getByTestId('pick-color-hint')).toBeVisible();

    await page.mouse.click(geometry.left + (imageX + 12) * scale, geometry.top + (imageY + 12) * scale);

    await expect(page.getByTestId('apply-color-key')).toBeEnabled();
    await page.getByTestId('apply-color-key').click();

    const downloadPromise = page.waitForEvent('download');
    await page.getByTestId('export').click();
    await page.getByTestId('export-png').click();
    const download = await downloadPromise;
    const image = decodePng(readFileSync((await download.path()) as string));

    expect(image.width).toBe(512);
    expect(image.height).toBe(384);

    // El fondo de la imagen se vuelve transparente y asoma el rojo del panel.
    const corner = pixelAt(image, Math.round(imageX + 12), Math.round(imageY + 12));
    expect(corner[0]).toBeGreaterThan(240);
    expect(corner[1]).toBeLessThan(15);
    expect(corner[2]).toBeLessThan(15);

    const centre = pixelAt(image, 256, 192);
    expect(centre[0]).toBeGreaterThan(20);
    expect(centre[0]).toBeLessThan(60);
    expect(centre[3]).toBe(255);
  });

  test('exporta un PNG del tamano exacto del lienzo', async ({ page }) => {
    await setHex(page, 'background-text', '#ff0000');
    await page.getByTestId('add-text').click();
    await setHex(page, 'text-color-text', '#0000ff');

    const downloadPromise = page.waitForEvent('download');
    await page.getByTestId('export').click();
    await page.getByTestId('export-png').click();
    const download = await downloadPromise;
    const file = await download.path();
    expect(file).toBeTruthy();

    const image = decodePng(readFileSync(file as string));
    expect(image.width).toBe(512);
    expect(image.height).toBe(384);
    expect(pixelAt(image, 4, 4)).toEqual([255, 0, 0, 255]);
    expect(containsColor(image, [0, 0, 255])).toBe(true);
  });

  test('restaura el proyecto al recargar', async ({ page }) => {
    await page.getByTestId('add-text').click();
    await setHex(page, 'background-text', '#00ff00');
    await page.waitForTimeout(1200);

    await page.reload();
    await expect(page.getByTestId('background-text')).toHaveValue('#00ff00');
    await expect(page.getByTestId('layer-row')).toHaveCount(1);
  });

  test('exporta e importa un archivo de proyecto', async ({ page }) => {
    await page.getByTestId('add-text').click();
    await page.getByTestId('text-content').fill('Hola mundo');

    const downloadPromise = page.waitForEvent('download');
    await page.getByTestId('save-project').click();
    const download = await downloadPromise;
    const file = await download.path();
    expect(file).toBeTruthy();

    await page.getByTestId('text-content').fill('Texto cambiado');
    await expect(page.getByTestId('text-content')).toHaveValue('Texto cambiado');

    await page.locator('[data-testid="project-input"]').setInputFiles(file as string);
    await page.getByTestId('layer-row').first().locator('[data-testid^="layer-item-"]').click();
    await expect(page.getByTestId('text-content')).toHaveValue('Hola mundo');
  });

  test('sigue funcionando sin conexion', async ({ page, context }) => {
    await page.goto('/');
    await dismissWizard(page);
    await page
      .waitForFunction(() => Boolean(navigator.serviceWorker?.controller), undefined, { timeout: 20000 })
      .catch(() => undefined);
    await page.getByTestId('add-text').click();

    await context.setOffline(true);
    await page.reload();
    await dismissWizard(page);

    await expect(page.getByTestId('add-text')).toBeVisible();
    await page.getByTestId('add-text').click();
    await expect(page.getByTestId('layer-row')).toHaveCount(1);

    const downloadPromise = page.waitForEvent('download');
    await page.getByTestId('export').click();
    await page.getByTestId('export-png').click();
    const download = await downloadPromise;
    const file = await download.path();
    const image = decodePng(readFileSync(file as string));
    expect(image.width).toBe(512);
    expect(image.height).toBe(384);

    await context.setOffline(false);
  });
});
