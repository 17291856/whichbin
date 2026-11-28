/* WhichBin core: a tiny neural network (hashed character n-grams -> 40 tanh units -> softmax)
   written from scratch, no libraries. Trains in well under a second in the browser. */
(function (root) {
'use strict';
const BINS = ['paper', 'containers', 'organics', 'landfill', 'special'];
const DIM = 2048, H = 40;

function rng(seed) { // mulberry32, so training is reproducible
  let a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function norm(s) { return String(s).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim(); }

function feats(text) {
  const t = norm(text), m = new Map();
  function add(g) { let h = 2166136261; for (let i = 0; i < g.length; i++) { h ^= g.charCodeAt(i); h = Math.imul(h, 16777619); } const k = (h >>> 0) % DIM; m.set(k, (m.get(k) || 0) + 1); }
  t.split(' ').filter(Boolean).forEach(function (w) {
    add('w:' + w);
    if (/[㐀-鿿]/.test(w)) { for (let n = 1; n <= 3; n++) for (let i = 0; i + n <= w.length; i++) add('c' + n + ':' + w.slice(i, i + n)); }
    else { const p = '^' + w + '$'; for (let n = 3; n <= 5; n++) for (let i = 0; i + n <= p.length; i++) add('g' + n + ':' + p.slice(i, i + n)); }
  });
  let ss = 0; m.forEach(function (v) { ss += v * v; });
  const inv = 1 / Math.sqrt(ss || 1), k = Array.from(m.keys());
  return { k: k, v: k.map(function (x) { return m.get(x) * inv; }) };
}

function Model(seed) {
  const r = rng(seed || 7);
  this.W1 = new Float32Array(DIM * H); this.b1 = new Float32Array(H);
  this.W2 = new Float32Array(H * BINS.length); this.b2 = new Float32Array(BINS.length);
  for (let i = 0; i < this.W1.length; i++) this.W1[i] = (r() - 0.5) * 0.3;
  for (let i = 0; i < this.W2.length; i++) this.W2[i] = (r() - 0.5) * 0.6;
}
Model.prototype.forward = function (f) {
  const h = new Float32Array(H), z = new Float32Array(BINS.length);
  for (let j = 0; j < H; j++) h[j] = this.b1[j];
  for (let q = 0; q < f.k.length; q++) { const o = f.k[q] * H, v = f.v[q]; for (let j = 0; j < H; j++) h[j] += v * this.W1[o + j]; }
  for (let j = 0; j < H; j++) h[j] = Math.tanh(h[j]);
  let mx = -1e9;
  for (let c = 0; c < BINS.length; c++) { let s = this.b2[c]; for (let j = 0; j < H; j++) s += h[j] * this.W2[j * BINS.length + c]; z[c] = s; if (s > mx) mx = s; }
  let sum = 0; for (let c = 0; c < BINS.length; c++) { z[c] = Math.exp(z[c] - mx); sum += z[c]; }
  for (let c = 0; c < BINS.length; c++) z[c] /= sum;
  return { h: h, p: z };
};
Model.prototype.train = function (items, opt) {
  opt = opt || {};
  const epochs = opt.epochs || 80, lr0 = opt.lr || 0.5, r = rng(opt.seed || 11), C = BINS.length;
  const data = items.map(function (it) { return { f: feats(it.text), y: BINS.indexOf(it.bin) }; });
  const order = data.map(function (_, i) { return i; });
  for (let e = 0; e < epochs; e++) {
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = order[i]; order[i] = order[j]; order[j] = t; }
    const lr = lr0 * (1 - 0.8 * e / epochs);
    for (let n = 0; n < order.length; n++) {
      const d = data[order[n]], fw = this.forward(d.f), dz = new Float32Array(C);
      for (let c = 0; c < C; c++) dz[c] = fw.p[c] - (c === d.y ? 1 : 0);
      const dh = new Float32Array(H);
      for (let j = 0; j < H; j++) { let s = 0; for (let c = 0; c < C; c++) s += dz[c] * this.W2[j * C + c]; dh[j] = s * (1 - fw.h[j] * fw.h[j]); }
      for (let j = 0; j < H; j++) for (let c = 0; c < C; c++) this.W2[j * C + c] -= lr * (dz[c] * fw.h[j] + 1e-4 * this.W2[j * C + c]);
      for (let c = 0; c < C; c++) this.b2[c] -= lr * dz[c];
      for (let q = 0; q < d.f.k.length; q++) { const o = d.f.k[q] * H, v = d.f.v[q]; for (let j = 0; j < H; j++) this.W1[o + j] -= lr * dh[j] * v; }
      for (let j = 0; j < H; j++) this.b1[j] -= lr * dh[j];
    }
  }
  return this;
};

function cosine(a, b) { // sparse cosine, features are already L2-normalised
  const m = new Map(); a.k.forEach(function (k, i) { m.set(k, a.v[i]); });
  let s = 0; b.k.forEach(function (k, i) { if (m.has(k)) s += m.get(k) * b.v[i]; }); return s;
}

/* Sorter = model + exact-match rules (rule pack / user corrections) + abstention. */
function Sorter(train, opt) {
  opt = opt || {};
  this.items = train.slice(); this.rules = {}; this.threshold = opt.threshold || 0.6; this.opt = opt;
  this.fit();
}
Sorter.prototype.fit = function () {
  this.model = new Model(this.opt.seed || 7).train(this.items, { epochs: this.opt.epochs || 80, seed: this.opt.seed || 11 });
  this.cache = this.items.map(function (it) { return feats(it.text); });
};
Sorter.prototype.setRule = function (text, bin, prep) { this.rules[norm(text)] = { bin: bin, prep: prep || '' }; };
Sorter.prototype.learn = function (text, bin) { // user correction: remember it exactly, and retrain so look-alikes follow
  this.setRule(text, bin);
  this.items.push({ text: text, bin: bin, prep: '' }); this.fit();
};
Sorter.prototype.predict = function (text) {
  const key = norm(text);
  if (!key) return null;
  if (this.rules[key]) return { source: 'rule', bin: this.rules[key].bin, p: 1, probs: null, unsure: false, prep: this.rules[key].prep, neighbors: [] };
  const f = feats(text), p = this.model.forward(f).p;
  const order = BINS.map(function (_, i) { return i; }).sort(function (a, b) { return p[b] - p[a]; });
  const best = order[0], second = order[1];
  const hasAny = f.k.length > 0;
  const sims = this.cache.map(function (g, i) { return { i: i, s: cosine(f, g) }; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 3).filter(function (x) { return x.s > 0.25; });
  const self = this;
  const near = sims.map(function (x) { return self.items[x.i]; });
  // Prep note comes from the nearest neighbour that has the same bin and a note.
  let prep = ''; for (let i = 0; i < near.length; i++) if (near[i].bin === BINS[best] && near[i].prep) { prep = near[i].prep; break; }
  const unsure = !hasAny || p[best] < this.threshold || sims.length === 0;
  return { source: 'model', bin: BINS[best], p: p[best], second: BINS[second], probs: Array.from(p), unsure: unsure, prep: prep, neighbors: near };
};

function evalSet(sorter, set) {
  let ok = 0, answered = 0, answeredOk = 0;
  set.forEach(function (it) { const r = sorter.predict(it.text); if (r.bin === it.bin) ok++; if (!r.unsure) { answered++; if (r.bin === it.bin) answeredOk++; } });
  return { n: set.length, acc: ok / set.length, answered: answered, answeredAcc: answered ? answeredOk / answered : 0 };
}

function crossVal(items, k, opt) { // k-fold on the training list (deterministic split); unseen items only
  const r = rng(99), idx = items.map(function (_, i) { return i; });
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
  let ok = 0, answered = 0, answeredOk = 0;
  for (let f = 0; f < k; f++) {
    const test = [], train = [];
    idx.forEach(function (ix, n) { (n % k === f ? test : train).push(items[ix]); });
    const s = new Sorter(train, opt);
    test.forEach(function (it) { const p = s.predict(it.text); const hit = p.bin === it.bin; if (hit) ok++; if (!p.unsure) { answered++; if (hit) answeredOk++; } });
  }
  return { n: items.length, acc: ok / items.length, answered: answered, answeredAcc: answered ? answeredOk / answered : 0 };
}

const api = { BINS: BINS, norm: norm, feats: feats, Model: Model, Sorter: Sorter, evalSet: evalSet, crossVal: crossVal };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.WB = api;
})(typeof window !== 'undefined' ? window : globalThis);
