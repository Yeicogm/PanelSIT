import { chromium, devices } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const base = process.argv[2] ?? 'http://127.0.0.1:4174/PanelSIT/';
const outDir = process.argv[3] ?? '.impeccable/shots';
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();

const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await desktop.goto(base, { waitUntil: 'networkidle' });
await desktop.getByTestId('add-text').click();
await desktop.getByTestId('text-content').fill('Panel SIT');
await desktop.getByTestId('background-text').fill('#c9edf5');
await desktop.getByTestId('background-text').press('Enter');
await desktop.waitForTimeout(400);
await desktop.screenshot({ path: outDir + '/editor.png' });

const phone = await browser.newPage({ ...devices['iPhone 13'] });
await phone.goto(base, { waitUntil: 'networkidle' });
await phone.waitForTimeout(400);
await phone.screenshot({ path: outDir + '/mobile.png' });

await browser.close();
process.stdout.write('capturas listas\n');
