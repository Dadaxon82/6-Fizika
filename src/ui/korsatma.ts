/** 3D laboratoriyaning birinchi bosqichi — holatlar ketma-ketligi: qadamda nima bajariladi, kamera qayerda, qaysi tugma ajraladi. Aytiladigan matn: src/content/ovoz/7-1.mjs (l1…l10), bajarish: lab.ts. */
export interface Qadam { id: string; hi?: string; shot: 'umumiy' | 'shkala' | 'tarozi'; amal?: 'osish' | 'nol' | 'yuk' | 'oqish' | 'yozish' | 'palla' | 'tosh' }
export const QADAMLAR: Qadam[] = [
  { id: 'l1', shot: 'umumiy' },
  { id: 'l2', hi: '#lb-mount', shot: 'umumiy', amal: 'osish' },
  { id: 'l3', hi: '[data-shot=yaqin]', shot: 'shkala' },
  { id: 'l4', hi: '#lb-zero', shot: 'shkala', amal: 'nol' },
  { id: 'l5', hi: '#lb-start', shot: 'umumiy', amal: 'yuk' },
  { id: 'l6', hi: '[data-shot=yaqin]', shot: 'shkala', amal: 'oqish' },
  { id: 'l7', hi: '#lb-form', shot: 'umumiy', amal: 'yozish' },
  { id: 'l8', hi: '[data-mode=tarozi]', shot: 'tarozi', amal: 'palla' },
  { id: 'l9', hi: '#lb-et', shot: 'tarozi', amal: 'tosh' },
  { id: 'l10', shot: 'umumiy' },
];
