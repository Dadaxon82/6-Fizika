/** 7.1 daftarlari bo‘yicha natija: qaysi ko‘nikma egallandi, nechta urinish bo‘ldi va keyin nima qilish kerak. Manba — bosqichma-bosqich tekshiruv yozuvlari (n-yech-…). */
import M71 from '../content/yechim/7-1.mjs';
import { qaydi } from '../yechim/maydon.ts';
import type { Maydon } from '../yechim/tashxis.ts';
import { store } from './page.ts';
import { T, type Uch } from './uch.ts';

interface Konikma { nom: Uch; m: Maydon[]; maslahat: Uch }
export const KONIKMA: Konikma[] = [
  { nom: ['Shartni tahlil qilish', 'Анализ условия', 'Reading the problem'], m: ['berilgan', 'topish'], maslahat: ['Shartdagi har bir sonni birligi bilan yozing va nima so‘ralganini belgilang.', 'Выпишите каждое число из условия с единицей и отметьте, что нужно найти.', 'Write down every number with its unit and mark what is asked.'] },
  { nom: ['Birliklarni o‘tkazish', 'Перевод единиц', 'Converting units'], m: ['birlik'], maslahat: ['Grammni 1000 ga bo‘lib, kilogrammga o‘tkazing. Buni formuladan oldin bajaring.', 'Разделите граммы на 1000, чтобы получить килограммы. Сделайте это до формулы.', 'Divide grams by 1000 to get kilograms. Do this before using the formula.'] },
  { nom: ['Formulani tanlash va ifodalash', 'Выбор и преобразование формулы', 'Choosing and rearranging the formula'], m: ['formula', 'ifoda'], maslahat: ['P = m · g dan boshlang, so‘ng noma’lumni bir tomonda qoldiring.', 'Начните с P = m · g, затем оставьте неизвестное с одной стороны.', 'Start from P = m · g, then leave the unknown on one side.'] },
  { nom: ['Hisoblash', 'Вычисление', 'Calculating'], m: ['qoyish', 'hisob'], maslahat: ['Sonlarni birligi bilan qo‘ying va natijani taxminiy hisob bilan solishtiring.', 'Подставьте числа с единицами и сравните результат с прикидкой.', 'Substitute numbers with units and compare the result with an estimate.'] },
  { nom: ['Javob va xulosa', 'Ответ и вывод', 'Answer and conclusion'], m: ['javob', 'xulosa'], maslahat: ['Javobni birligi bilan yozing va u nimani bildirishini bir gapda ayting.', 'Запишите ответ с единицей и одним предложением объясните его смысл.', 'Write the answer with its unit and say in one sentence what it means.'] },
];
export interface Holat { boshlangan: number; jami: number; yechildi: number; mustaqil: number; urinish: number; yordam: number; yangi: number; ulush: number[]; zaif: number; keyingi: string | null }
/** Boshlangan masalalarda to‘g‘ri bajarilgan qadamlar ulushi; hech narsa boshlanmagan bo‘lsa, ulushlar 0. */
export function hisobla(): Holat {
  const ids = Object.keys(M71), Q = ids.map((id) => ({ id, q: qaydi(id) })), B = Q.filter((x) => x.q.a > 0);
  const ulush = KONIKMA.map((k) => (B.length ? B.reduce((s, x) => s + k.m.filter((m) => x.q.b.includes(m)).length, 0) / (B.length * k.m.length) : 0));
  return { boshlangan: B.length, jami: ids.length, yechildi: B.filter((x) => x.q.ok).length, mustaqil: B.filter((x) => x.q.ok && !x.q.s && !x.q.y).length, urinish: B.reduce((s, x) => s + x.q.a, 0), yordam: B.reduce((s, x) => s + x.q.y + x.q.s, 0), yangi: B.filter((x) => x.q.q).length, ulush, zaif: ulush.indexOf(Math.min(...ulush)), keyingi: Q.find((x) => !x.q.ok)?.id ?? null };
}
export function mountKonikma(): void {
  document.querySelectorAll<HTMLElement>('[data-konikma]').forEach((el) => {
    const t = T(el), chiz = () => {
      const h = hisobla(), yetarli = h.boshlangan >= 3, hammasi = yetarli && h.ulush.every((u) => u >= 0.8), sahifa = h.keyingi?.startsWith('hs') ? 'masala-6-7-1.html' : 'mashq-6-7-1.html', havola = document.querySelector('[data-page]') ? '#p-' + sahifa.replace('.html', '') : sahifa;
      const holat = (u: number) => (!h.boshlangan ? t('hali boshlanmagan', 'ещё не начато', 'not started') : !yetarli ? t('ma’lumot kam', 'мало данных', 'not enough data') : u >= 0.8 ? t('✓ egallandi', '✓ освоено', '✓ mastered') : u >= 0.5 ? t('△ yana mashq kerak', '△ нужна ещё практика', '△ more practice needed') : t('○ qayta o‘rganing', '○ повторите', '○ review this'));
      const tavsiya = !h.boshlangan ? t('Mashq daftaridagi birinchi masaladan boshlang.', 'Начните с первой задачи тетради упражнений.', 'Start with the first problem in the exercise book.') : hammasi && !h.keyingi ? t('Hamma ko‘nikma egallandi. Bitta masalaning sonlarini o‘zgartirib, do‘stingizga bering.', 'Все навыки освоены. Измените числа в одной задаче и дайте её другу.', 'All skills mastered. Change the numbers in one problem and give it to a friend.') : h.ulush[h.zaif] >= 0.8 ? t('Qadamlar yaxshi bajarilyapti. Keyingi masalani yordamsiz yeching.', 'Шаги выполняются хорошо. Решите следующую задачу без подсказок.', 'Your steps are going well. Solve the next problem without hints.') : t(KONIKMA[h.zaif].maslahat);
      const son = (n: string | number, s: string) => `<li><b>${n}</b> ${s}</li>`;
      el.innerHTML = `<h3>${t('7.1. Ko‘nikmalarim', '7.1. Мои навыки', '7.1. My skills')}</h3><ul class="kn-son">${son(`${h.yechildi}/${h.jami}`, t('masala to‘liq yechildi', 'задач решено полностью', 'problems fully solved'))}${son(h.mustaqil, t('tasi yordamsiz', 'без подсказок', 'without hints'))}${son(h.urinish, t('urinish', 'попыток', 'attempts'))}${son(h.yordam, t('yordam ochildi', 'подсказок открыто', 'hints opened'))}${son(h.yangi, t('yangi vaziyat yechildi', 'новых ситуаций решено', 'new situations solved'))}</ul><div class="tw"><table class="t"><thead><tr><th>${t('Ko‘nikma', 'Навык', 'Skill')}</th><th>${t('To‘g‘ri qadamlar', 'Верные шаги', 'Correct steps')}</th><th>${t('Holat', 'Состояние', 'Status')}</th></tr></thead><tbody>${KONIKMA.map((k, i) => `<tr><td>${t(k.nom)}</td><td><span class="kn-ustun" aria-hidden="true"><i style="width:${Math.round(h.ulush[i] * 100)}%"></i></span> ${Math.round(h.ulush[i] * 100)}%</td><td>${holat(h.ulush[i])}</td></tr>`).join('')}</tbody></table></div><p><b>${t('Keyingi qadam:', 'Следующий шаг:', 'Next step:')}</b> ${tavsiya}${h.keyingi ? ` <a href="${havola}">${t('Masalaga o‘tish', 'Перейти к задаче', 'Go to the problem')}</a>` : ''}</p><p class="muted kichik">${store.get('d-lab') ? t('Laboratoriya namoyishi ko‘rilgan. U bahoga kirmaydi.', 'Показ лаборатории просмотрен. На оценку он не влияет.', 'The lab demo was watched. It does not affect your score.') : t('Laboratoriya namoyishi hali oxirigacha ko‘rilmagan. U bahoga kirmaydi.', 'Показ лаборатории ещё не досмотрен. На оценку он не влияет.', 'The lab demo has not been watched to the end yet. It does not affect your score.')}</p>`;
    }; chiz(); addEventListener('f6-natija', chiz); addEventListener('storage', chiz); addEventListener('f6-sahifa', chiz);
  });
}
