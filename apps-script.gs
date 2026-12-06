// Paste this into a new Google Sheet: Extensions > Apps Script
const SHEET = 'Registrations';
const COLS = ['created_at','full_name','student_id','phone','email','level','field','experience','notes','skills'];

// Run this function once (creates the sheet and headers)
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
  sh.getRange(1, 1, 1, COLS.length).setValues([COLS]);
  sh.getRange('A:J').setNumberFormat('@');   // text only: keeps the leading zero in phone numbers and blocks formulas
  sh.setFrozenRows(1);
}

function doPost(e) {
  const out = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const d = JSON.parse(e.postData.contents);
    const clean = v => String(v == null ? '' : v).trim().slice(0, 1000);
    const ok = clean(d.full_name).length >= 3 && clean(d.student_id) && clean(d.level) &&
               clean(d.field) && clean(d.experience) && /^(0|\+213)[5-7]\d{8}$/.test(clean(d.phone));
    if (!ok) return out({ok: false, error: 'invalid'});
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET);
    const ids = sh.getRange(2, 3, Math.max(sh.getLastRow() - 1, 1), 1).getValues().flat().map(String);
    if (ids.includes(clean(d.student_id))) return out({ok: false, error: 'duplicate'});
    const vals = [new Date().toISOString()].concat(COLS.slice(1).map(k => clean(d[k])));
    const rng = sh.getRange(sh.getLastRow() + 1, 1, 1, vals.length);
    rng.setNumberFormat('@');
    rng.setValues([vals]);
    return out({ok: true});
  } catch (err) {
    return out({ok: false, error: 'server'});
  } finally {
    lock.releaseLock();
  }
}
