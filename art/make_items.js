// Turns art/items.js into number grids inside src/08h_item_art.js, between the two marker lines.
// Each line is a picture: its own colours (places in PALETTE), then runs of "colour letter + length".
const fs = require('fs'), path = require('path'), A = require('./items.js'), file = path.join(__dirname, '..', 'src', '08h_item_art.js');
const L = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const pack = p => { const cols = [...new Set(p.px)].filter(c => c >= 0).sort((a, b) => a - b); if (cols.length > L.length) throw new Error('too many colours'); let s = ''; for (let i = 0; i < p.px.length;) { let n = 1; while (p.px[i + n] === p.px[i]) n++; s += (p.px[i] < 0 ? '.' : L[cols.indexOf(p.px[i])]) + (n > 1 ? n : ''); i += n; } return `'${cols.join(' ')}|${s}'`; };
const body = Object.keys(A).map(k => `  '${k}': ${pack(A[k])}`).join(',\n'), src = fs.readFileSync(file, 'utf8'), [a, b] = ['const ITEM_ART = {\n', '\n}; // end of ITEM_ART'], i = src.indexOf(a) + a.length, j = src.indexOf(b);
if (i < a.length || j < 0) throw new Error('markers not found'); fs.writeFileSync(file, src.slice(0, i) + body + src.slice(j)); console.log(Object.keys(A).length, 'pictures,', body.length, 'bytes');
