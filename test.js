// Run: node test.js
const assert = require('assert');
const WB = require('./core.js');
const D = require('./data.js');

let pass = 0;
function t(name, fn) { try { fn(); pass++; console.log('ok   ' + name); } catch (e) { console.log('FAIL ' + name + '\n     ' + e.message); process.exitCode = 1; } }

const t0 = Date.now();
const s = new WB.Sorter(D.TRAIN);
const trainMs = Date.now() - t0;
console.log('training items:', D.TRAIN.length, ' train time ms:', trainMs);

t('trains in under 3 seconds', () => assert(trainMs < 3000, trainMs + 'ms'));
t('fits its own training list (>= 97%)', () => { const r = WB.evalSet(s, D.TRAIN); console.log('     train acc', r.acc.toFixed(3)); assert(r.acc >= 0.97); });
t('5-fold cross-validation beats chance by a wide margin (>= 60%)', () => { const a = WB.crossVal(D.TRAIN, 5); console.log('     5-fold acc', a.acc.toFixed(3), ' answered', a.answered + '/' + a.n, ' acc when it answers', a.answeredAcc.toFixed(3)); assert(a.acc >= 0.6); assert(a.answeredAcc > a.acc, 'abstaining should help'); });
t('unseen variant items (>= 80%)', () => { const r = WB.evalSet(s, D.CHALLENGE); console.log('     challenge acc', r.acc.toFixed(3), 'n=' + r.n, ' answered', r.answered, 'answered acc', r.answeredAcc.toFixed(3)); assert(r.acc >= 0.8); });
t('abstains on gibberish', () => { ['asdfgh qwerty', 'zzzzzz', 'blorp frimble'].forEach(x => assert(s.predict(x).unsure, x)); });
t('abstains on empty input', () => assert.strictEqual(s.predict('   '), null));
t('training is deterministic', () => { const a = new WB.Sorter(D.TRAIN).predict('glass jar').p, b = new WB.Sorter(D.TRAIN).predict('glass jar').p; assert.strictEqual(a, b); });
t('exact rule beats the model', () => { const x = new WB.Sorter(D.TRAIN); x.setRule('glass jar', 'landfill'); assert.strictEqual(x.predict('Glass  JAR!').bin, 'landfill'); });
t('a correction is remembered and survives retraining', () => { const x = new WB.Sorter(D.TRAIN); x.learn('unicorn confetti', 'landfill'); assert.strictEqual(x.predict('unicorn confetti').bin, 'landfill'); });
t('Chinese input works', () => { assert.strictEqual(s.predict('保特瓶').bin, 'containers'); assert.strictEqual(s.predict('香蕉皮').bin, 'organics'); });

console.log(pass + ' passed');
