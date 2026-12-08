/**
 * RSVP -> Google Sheet
 * Paste this into your sheet: Extensions > Apps Script. Run "setup" once, then
 * Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 * This file is NOT uploaded with the website.
 */
var SHEET_NAME = 'RSVP';
var HEADERS = ['Received at', 'Guest name', 'Attendance', 'Guests', 'Message', 'Reply ID'];

/** Creates the RSVP and Summary tabs. Safe to run more than once. */
function setup() {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  if (!book.getSheetByName('Summary')) {
    var summary = book.insertSheet('Summary');
    summary.getRange('A1:B3').setValues([
      ['Replies accepting', '=COUNTIF(RSVP!C:C,"Accepted")'],
      ['Total guests coming', '=SUM(RSVP!D:D)'],
      ['Replies declining', '=COUNTIF(RSVP!C:C,"Declined")']
    ]);
    summary.setColumnWidth(1, 180);
  }
  return sheet;
}

/** Open the web app address in a browser to check that it is live. */
function doGet() {
  return reply({ ok: true, message: 'RSVP service is working' });
}

/** Receives one RSVP from the website and adds one row. */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var data = JSON.parse(e.postData.contents);
    var name = clean(data.name, 80);
    var accepted = data.attendance === 'accept';
    if (name.length < 2 || (!accepted && data.attendance !== 'decline')) {
      return reply({ ok: false, error: 'Invalid reply' });
    }
    var guests = accepted ? Math.min(20, Math.max(1, parseInt(data.guests, 10) || 1)) : 0;
    var id = clean(data.id, 40);

    lock.waitLock(10000); // two guests may reply at the same moment
    var sheet = setup();
    // A retry of the same reply must not create a second row
    var rows = sheet.getLastRow();
    if (id && rows > 1) {
      var ids = sheet.getRange(2, 6, rows - 1, 1).getValues();
      for (var i = 0; i < ids.length; i++) {
        if (ids[i][0] === id) {
          sheet.getRange(i + 2, 1, 1, HEADERS.length).setValues([[new Date(), name, accepted ? 'Accepted' : 'Declined', guests, clean(data.message, 500), id]]);
          return reply({ ok: true });
        }
      }
    }
    sheet.appendRow([new Date(), name, accepted ? 'Accepted' : 'Declined', guests, clean(data.message, 500), id]);
    return reply({ ok: true });
  } catch (error) {
    return reply({ ok: false, error: String(error) });
  } finally {
    lock.releaseLock();
  }
}

/** Trim, limit length and stop text being run as a spreadsheet formula. */
function clean(value, max) {
  var text = String(value || '').trim().slice(0, max);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function reply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
