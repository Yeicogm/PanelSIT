import '@fontsource/inter/400.css';
import '@fontsource/inter/700.css';
import '@fontsource/montserrat/400.css';
import '@fontsource/montserrat/700.css';
import '@fontsource/playfair-display/400.css';
import '@fontsource/playfair-display/700.css';
import '@fontsource/bebas-neue/400.css';
import '@fontsource/lora/400.css';
import '@fontsource/lora/700.css';
import '@fontsource/roboto-mono/400.css';
import '@fontsource/roboto-mono/700.css';
import '@fontsource/kalam/400.css';
import '@fontsource/kalam/700.css';
import '@fontsource/anton/400.css';

import type { FontWeight } from './model/project';

export interface FontOption {
  id: string;
  label: string;
  family: string;
  weights: FontWeight[];
}

export const FONTS: FontOption[] = [
  { id: 'inter', label: 'Inter', family: 'Inter', weights: [400, 700] },
  { id: 'montserrat', label: 'Montserrat', family: 'Montserrat', weights: [400, 700] },
  { id: 'playfair', label: 'Playfair Display', family: 'Playfair Display', weights: [400, 700] },
  { id: 'bebas', label: 'Bebas Neue', family: 'Bebas Neue', weights: [400] },
  { id: 'lora', label: 'Lora', family: 'Lora', weights: [400, 700] },
  { id: 'roboto-mono', label: 'Roboto Mono', family: 'Roboto Mono', weights: [400, 700] },
  { id: 'kalam', label: 'Kalam', family: 'Kalam', weights: [400, 700] },
  { id: 'anton', label: 'Anton', family: 'Anton', weights: [400] }
];

export function fontByFamily(family: string): FontOption | undefined {
  return FONTS.find((font) => font.family === family);
}

export async function loadFonts(): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) {
    return;
  }
  const requests: Promise<unknown>[] = [];
  for (const font of FONTS) {
    for (const weight of font.weights) {
      requests.push(document.fonts.load(weight + ' 16px "' + font.family + '"'));
    }
  }
  await Promise.all(requests);
  await document.fonts.ready;
}
