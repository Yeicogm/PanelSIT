import { chromium } from '@playwright/test';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
const errors = [];
page.on('pageerror', (error) => errors.push(String(error)));
page.on('console', (message) => {
  if (message.type() === 'error') {
    errors.push(message.text());
  }
});

await page.goto('https://yeicogm.github.io/PanelSIT/', { waitUntil: 'networkidle' });
const skip = page.getByTestId('wizard-skip');
if (await skip.isVisible().catch(() => false)) {
  await skip.click();
} else {
  await page.keyboard.press('Escape');
}
await page.waitForTimeout(300);
await page.getByTestId('add-text').click();
await page.getByTestId('background-text').fill('#ff0000');
await page.getByTestId('background-text').press('Enter');
await page.getByTestId('text-content').fill('Publicado');

const downloadPromise = page.waitForEvent('download');
await page.getByTestId('export').click();
await page.getByTestId('export-png').click();
const download = await downloadPromise;
const file = await download.path();

const { readFileSync } = await import('node:fs');
const buffer = readFileSync(file);
const width = buffer.readUInt32BE(16);
const height = buffer.readUInt32BE(20);

const fontsReady = await page.evaluate(async () => {
  await document.fonts.ready;
  return document.fonts.check('700 16px "Montserrat"');
});

const serviceWorker = await page.evaluate(async () => {
  const registration = await navigator.serviceWorker.getRegistration();
  return Boolean(registration);
});

process.stdout.write('descarga: ' + download.suggestedFilename() + '\n');
process.stdout.write('png: ' + width + 'x' + height + '\n');
process.stdout.write('fuente Montserrat cargada: ' + fontsReady + '\n');
process.stdout.write('service worker registrado: ' + serviceWorker + '\n');
process.stdout.write('errores de consola: ' + (errors.length === 0 ? 'ninguno' : errors.join(' | ')) + '\n');

await browser.close();
