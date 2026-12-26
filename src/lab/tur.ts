/** Laboratoriya tavsifi. Fizik hisob (`f`, `davom`) sof funksiya: bir xil kirish doim bir xil natija beradi. */
import type { Kit } from './kit.ts';
export type P = Record<string, number | string>;
export interface Boshqaruv { id: string; nom: string; opts?: [number | string, string][]; min?: number; max?: number; step?: number; birlik?: string; d?: number; init: number | string }
export interface Olchov { id: string; nom: string; birlik: string; d: number; tol: number; min?: number; max: number; f: (p: P, t: number, n: number) => number; asbob: string }
export interface Qayd { id: number; n: number; p: P; t: number; v: number[]; a: number[] }
/** Ko‘rsatma qadami. Matn `t` da yoki uch tilli mavzuda ovoz faylida (lab.l1…). `vaqt` — model vaqtining ovoz bo‘laklari chegarasidagi qiymatlari: animatsiya ovozga ergashadi; `bolak` — amal shu bo‘lak o‘qilganda bajariladi. */
export interface Qadam { t?: string; vaqt?: number[]; bolak?: number; p?: P; run?: 'boshla' | 'yoz'; hi?: string; shot?: string }
export interface Oq { nom: string; min: number; max: number; bol: number; d?: number; f?: (q: Qayd) => number }
export interface Lab {
  nom: string; teg: string; ctl: Boshqaruv[]; olchov: Olchov[];
  /** Vaqtli tajriba: davomiyligi (model birligida), 1 real sekundga to‘g‘ri keladigan model vaqti, o‘lchash bekatlari oralig‘i. */
  davom?: (p: P) => number; tez?: number; vaqtB?: string; bekat?: number; boshla?: string;
  guruh?: string; x: Oq; y: Oq; min?: number;
  vazifa: [string, (q: Qayd[]) => [number, number]][]; xulosa: (q: Qayd[]) => string; korsat: Qadam[];
  kadr: Record<string, { nom: string; dan: [number, number, number]; ga: [number, number, number] }>;
  holat: (p: P, t: number, n: number) => string; ustun?: (q: Qayd) => string;
  quri: (k: Kit) => (p: P, t: number, dt: number, n: number, yuradi: boolean) => void;
}
export const sm = (n: number, d = 1): string => n.toFixed(d).replace('.', ',').replace('-', '−');
/** Takroriy o‘lchovdagi kichik tarqoqlik: urinish raqamidan hisoblanadi, tasodifiy emas (−1…1). */
export const tarq = (n: number, tuz = 0): number => { const x = Math.sin((n + 1) * 12.9898 + tuz * 78.233) * 43758.5453; return 2 * (x - Math.floor(x)) - 1; };
export const xilma = <K>(q: Qayd[], f: (q: Qayd) => K): number => new Set(q.map(f)).size;
