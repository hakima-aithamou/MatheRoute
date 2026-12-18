'use strict';
/* Question bank built from the printable worksheets: sums and differences up to 10, 20, 30, 40,
   tables of 2 and 3, and the word problems. Each question: q (text), s (spoken text), a (4 choices), c (right index), img. */
const QZ_THEMES = [
  { id: 'add10', label: 'Addition jusqu’à 10', group: 'Addition' },
  { id: 'add20', label: 'Addition jusqu’à 20', group: 'Addition' },
  { id: 'add30', label: 'Addition jusqu’à 30', group: 'Addition' },
  { id: 'add40', label: 'Addition jusqu’à 40', group: 'Addition' },
  { id: 'sub10', label: 'Soustraction jusqu’à 10', group: 'Soustraction' },
  { id: 'sub20', label: 'Soustraction jusqu’à 20', group: 'Soustraction' },
  { id: 'sub30', label: 'Soustraction jusqu’à 30', group: 'Soustraction' },
  { id: 'sub40', label: 'Soustraction jusqu’à 40', group: 'Soustraction' },
  { id: 'mul2', label: 'Table de 2', group: 'Multiplication' },
  { id: 'mul3', label: 'Table de 3', group: 'Multiplication' },
  { id: 'pbadd', label: 'Problèmes d’addition et de soustraction', group: 'Problèmes en mots' },
  { id: 'pbmul', label: 'Problèmes de multiplication', group: 'Problèmes en mots' }
];

function qzRnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function qzShuffle(t) { for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; }

/* Three wrong answers close to the right one (never negative, never repeated). */
function qzChoices(r, unit) {
  const near = [r + 1, r - 1, r + 2, r - 2, r + 10, r - 10, r + 3, r - 3, r + 5, r - 5];
  const wrong = [];
  for (const v of qzShuffle(near.filter(v => v >= 0 && v !== r))) { if (!wrong.includes(v)) wrong.push(v); if (wrong.length === 3) break; }
  const all = qzShuffle([r, ...wrong]);
  return { a: all.map(v => unit ? `${v} ${unit}` : String(v)), c: all.indexOf(r) };
}

function qzCalc(id) {
  const max = +id.slice(3), lo = max === 10 ? 2 : max - 9;
  let x, y, op, r;
  if (id.startsWith('add')) { r = qzRnd(lo, max); x = qzRnd(1, r - 1); y = r - x; op = '+'; }
  else if (id.startsWith('sub')) { x = qzRnd(Math.max(lo, 3), max); y = qzRnd(1, x - 1); r = x - y; op = '−'; }
  else { const t = +id.slice(3), k = qzRnd(1, 10); [x, y] = Math.random() < 0.5 ? [k, t] : [t, k]; r = x * y; op = '×'; }
  const q = `${x} ${op} ${y} = ?`;
  return { q, s: q, ...qzChoices(r), key: q };
}

function qzProblem(p) {
  return { q: p.t, s: p.t, img: p.img, ...qzChoices(p.r, p.u), key: p.t };
}

/* Builds n different questions from the chosen themes, spread evenly. */
function qzBuild(themes, n) {
  const out = [], seen = new Set();
  const pools = { pbadd: QZ_PROBLEMS.filter(p => p.op !== '×'), pbmul: QZ_PROBLEMS.filter(p => p.op === '×') };
  let guard = 0;
  while (out.length < n && guard++ < 5000) {
    const id = themes[out.length % themes.length];
    const q = pools[id] ? qzProblem(pools[id][qzRnd(0, pools[id].length - 1)]) : qzCalc(id);
    if (seen.has(q.key)) continue;
    seen.add(q.key); delete q.key; out.push(q);
  }
  return qzShuffle(out);
}
