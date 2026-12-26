/** Hamma laboratoriya va animatsiyalar: kaliti «bob-mavzu». */
import type { Lab } from './tur.ts';
import * as b1 from './bob1.ts';
import * as b2 from './bob2.ts';
import * as b3 from './bob3.ts';
import * as b4 from './bob4.ts';
import * as b5 from './bob5.ts';
import * as b6 from './bob6.ts';
import * as b7 from './bob7.ts';
import * as b8 from './bob8.ts';
import * as b9 from './bob9.ts';
import * as b10 from './bob10.ts';
import * as b11 from './bob11.ts';
export const LABS: Record<string, Lab> = { ...b1.LABS, ...b2.LABS, ...b3.LABS, ...b4.LABS, ...b5.LABS, ...b6.LABS, ...b7.LABS, ...b8.LABS, ...b9.LABS, ...b10.LABS, ...b11.LABS };
