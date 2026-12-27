import test from 'node:test'; import assert from 'node:assert/strict'; 
const { ogzaki, SON } = await import('../tools/son.mjs' as string);
test('ruscha son: kelishik, sana va birlik; noaniq joyda raqam qoladi', () => { assert.equal(ogzaki('более 900 дней, равна 5 кг, 8 декабря 2026 года, 1,5 Н/кг', 'ru'), 'более девятисот дней, равна 5 кг, восьмого декабря две тысячи двадцать шестого года, одна целая пять десятых ньютона на килограмм'); assert.equal(ogzaki('400 km dan', 'uz'), 'To‘rt yuz kilometrdan'); });
test('son so‘zga aylanadi', () => {
  assert.equal(SON.uz(1700), 'bir ming yetti yuz'); assert.equal(SON.ru(2021), 'две тысячи двадцать один'); assert.equal(SON.en(1005), 'one thousand and five');
  assert.equal(ogzaki('1-rasm. 3100 dan ortiq, 62,4 % va 20-kun', 'uz'), 'Birinchi rasm. Uch ming bir yuzdan ortiq, oltmish ikki butun o‘ndan to‘rt foiz va yigirmanchi kun');
  assert.equal(ogzaki('Рис. 2. Масса 5 кг', 'ru'), 'Рисунок два. Масса пять килограммов'); assert.equal(ogzaki('Fig. 3. 1.7 km', 'en'), 'Figure three. One point seven kilometres');
  assert.equal(ogzaki('Tezligi 0,4 m/s, necha km/s?', 'uz'), 'Tezligi sekundiga nol butun o‘ndan to‘rt metr, sekundiga necha kilometr?'); assert.equal(ogzaki('At 2 m/s. How many km/s? 90° − 35°', 'en'), 'At two metres per second. How many kilometres per second? Ninety degrees minus thirty five degrees'); assert.equal(ogzaki('Скорость 36 км/ч, сколько км/с? Солнце 800 Вт/м²', 'ru'), 'Скорость тридцать шесть километров в час, сколько километров в секунду? Солнце восемьсот ватт на квадратный метр'); });
test('sonsiz qolgan birlik so‘z bilan aytiladi', () => {
  assert.equal(ogzaki('mg va mkg ni almashtirib yubormadimi?', 'uz'), 'milligramm va mikrogrammni almashtirib yubormadimi?'); assert.equal(ogzaki('на каждый км', 'ru'), 'на каждый километр'); assert.equal(ogzaki('Did it mix up kJ and kcal?', 'en'), 'Did it mix up kilojoules and kilocalories?');
});
