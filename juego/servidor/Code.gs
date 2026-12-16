// Ruta Segura SIXCO · servidor del ranking (Google Apps Script vinculado a una planilla de Google Sheets)
const HOJA = 'Puntajes';

// El juego vive en GitHub Pages (juego/index.html) y llama a esta app web.
function doGet(e) {
  return json_(getTop());
}

function doPost(e) {
  return json_(saveScore(JSON.parse(e.postData.contents)));
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function hoja_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(HOJA);
  if (!sh) {
    sh = ss.insertSheet(HOJA);
    sh.appendRow(['Fecha', 'Jugador (id)', 'Alias', 'Puntos', 'Llegó a', 'Aciertos']);
    sh.setFrozenRows(1);
  }
  return sh;
}

// Mejor puntaje por jugador, ordenado de mayor a menor
function getTop() {
  const sh = hoja_();
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  const data = sh.getRange(2, 1, n, 6).getValues();
  const best = {};
  data.forEach(function (r) {
    const id = String(r[1]); if (!id) return;
    const p = best[id];
    const games = (p ? p.games : 0) + 1;
    if (!p || Number(r[3]) > p.score) {
      best[id] = { id: id, alias: String(r[2]), score: Number(r[3]), nivel: String(r[4]), ok: Number(r[5]), games: games };
    } else { p.games = games; p.alias = String(r[2]) || p.alias; }
  });
  return Object.keys(best).map(function (k) { return best[k]; })
    .sort(function (a, b) { return b.score - a.score; }).slice(0, 30);
}

function saveScore(s) {
  const id = String(s.id || '').slice(0, 40);
  const alias = String(s.alias || 'Sin nombre').replace(/[=+\-@]/g, '').slice(0, 24);
  const score = Math.max(0, Math.min(100000, Math.floor(Number(s.score) || 0)));
  const nivel = String(s.nivel || '').replace(/[=+\-@]/g, '').slice(0, 30);
  const ok = Math.max(0, Math.min(500, Math.floor(Number(s.ok) || 0)));
  if (!id) throw new Error('Falta jugador');
  const before = getTop().filter(function (r) { return r.id === id; })[0];
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try { hoja_().appendRow([new Date(), id, alias, score, nivel, ok]); } finally { lock.releaseLock(); }
  return { best: !before || score > before.score, prev: before ? before.score : null, top: getTop() };
}
