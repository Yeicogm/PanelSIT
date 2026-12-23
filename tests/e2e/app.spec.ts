import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { containsColor, decodePng, pixelAt } from './helpers/png';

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

test.describe('TextToImg', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('add-text')).toBeVisible();
    await expect(page.getByTestId('canvas-width')).toHaveValue('1920');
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
    expect(image.width).toBe(1920);
    expect(image.height).toBe(1080);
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
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.getByTestId('add-text').click();

    await context.setOffline(true);
    await page.reload();

    await expect(page.getByTestId('add-text')).toBeVisible();
    await page.getByTestId('add-text').click();
    await expect(page.getByTestId('layer-row')).toHaveCount(1);

    const downloadPromise = page.waitForEvent('download');
    await page.getByTestId('export').click();
    await page.getByTestId('export-png').click();
    const download = await downloadPromise;
    const file = await download.path();
    const image = decodePng(readFileSync(file as string));
    expect(image.width).toBe(1920);
    expect(image.height).toBe(1080);

    await context.setOffline(false);
  });
});
