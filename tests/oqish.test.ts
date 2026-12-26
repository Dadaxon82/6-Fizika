import test from 'node:test'; import assert from 'node:assert/strict'; 
const { ogzaki, SON } = await import('../tools/oqish.mjs' as string);
test('son so‘zga aylanadi', () => {
  assert.equal(SON.uz(1700), 'bir ming yetti yuz'); assert.equal(SON.ru(2021), 'две тысячи двадцать один'); assert.equal(SON.en(1005), 'one thousand and five');
  assert.equal(ogzaki('1-rasm. 3100 dan ortiq, 62,4 % va 20-kun', 'uz'), 'Birinchi rasm. Uch ming bir yuzdan ortiq, oltmish ikki butun o‘ndan to‘rt foiz va yigirmanchi kun');
  assert.equal(ogzaki('Рис. 2. Масса 5 кг', 'ru'), 'Рисунок два. Масса 5 кг'); assert.equal(ogzaki('Fig. 3. 1.7 km', 'en'), 'Figure three. One point seven kilometres'); });
