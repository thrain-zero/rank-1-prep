/* Loads the browser files in Node. */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
module.exports = function (...files) { const w = {}; w.window = w; const ctx = { window: w }; for (const f of files) new Function('window', 'module', fs.readFileSync(path.join(R, f), 'utf8')).call(w, w, undefined); return w; };
