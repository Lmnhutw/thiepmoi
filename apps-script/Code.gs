const RSVP_TAB = 'Hồi âm từ thiệp';
const WISHES_TAB = 'Lời chúc từ thiệp';
const SHEET_ID_PROPERTY = 'WEDDING_SPREADSHEET_ID';
const WISHES_CACHE_KEY = 'wedding-public-wishes-v1';
const TABLES = [
  { name: RSVP_TAB, headers: ['Mã hồi âm', 'Họ và tên', 'Tham dự', 'Số khách', 'Cập nhật lúc', 'Mã kiểm tra'] },
  { name: WISHES_TAB, headers: ['Mã lời chúc', 'Mã hồi âm', 'Tên hiển thị', 'Lời chúc', 'Gửi lúc'] },
];

function setup() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) throw new Error('Mở Apps Script từ Google Sheet cần dùng.');

  for (const { name, headers } of TABLES) {
    const sheet = spreadsheet.getSheetByName(name);
    if (sheet && sheet.getLastRow() && JSON.stringify(sheet.getRange(1, 1, 1, headers.length).getValues()[0]) !== JSON.stringify(headers)) {
      throw new Error('Tiêu đề tab "' + name + '" khác cấu trúc của thiệp.');
    }
  }
  for (const { name, headers } of TABLES) {
    const sheet = spreadsheet.getSheetByName(name) || spreadsheet.insertSheet(name);
    if (!sheet.getLastRow()) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
  }
  PropertiesService.getScriptProperties().setProperty(SHEET_ID_PROPERTY, spreadsheet.getId());
}

function doGet() {
  try {
    const cache = CacheService.getScriptCache();
    const cached = cache.get(WISHES_CACHE_KEY);
    if (cached) return response_(cached);

    const sheet = spreadsheet_().getSheetByName(WISHES_TAB);
    const count = sheet.getLastRow() - 1;
    const wishes = count > 0
      ? sheet.getRange(2, 1, count, 4).getDisplayValues().map(publicWish_).filter(Boolean)
      : [];
    const payload = JSON.stringify({ ok: true, wishes });
    if (payload.length < 24000) cache.put(WISHES_CACHE_KEY, payload, 5);
    return response_(payload);
  } catch (error) {
    console.error(String(error));
    return response_({ ok: false, error: 'unavailable' });
  }
}

function doPost(event) {
  const request = parseRequest_(event);
  if (!request) return response_({ ok: false, error: 'invalid' });

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return response_({ ok: false, error: 'busy' });

  try {
    const spreadsheet = spreadsheet_();
    const rsvps = spreadsheet.getSheetByName(RSVP_TAB);
    const rsvpRow = findRow_(rsvps, request.rsvpId);
    const tokenHash = tokenHash_(request.token);
    if (rsvpRow && rsvps.getRange(rsvpRow, 6).getValue() !== tokenHash) {
      return response_({ ok: false, error: 'invalid' });
    }

    if (request.action === 'rsvp') {
      const row = rsvpRow || rsvps.getLastRow() + 1;
      rsvps.getRange(row, 1, 1, TABLES[0].headers.length).setValues([[
        request.rsvpId, textCell_(request.guest), request.attendance === 'yes' ? 'Có' : 'Không',
        request.guests, new Date(), tokenHash,
      ]]);
      SpreadsheetApp.flush();
      return response_({ ok: true });
    }
    if (!rsvpRow) return response_({ ok: false, error: 'missing_rsvp' });

    const wishes = spreadsheet.getSheetByName(WISHES_TAB);
    const wishRow = findRow_(wishes, request.wishId);
    if (wishRow) {
      const row = wishes.getRange(wishRow, 1, 1, 4).getDisplayValues()[0];
      return row[1] === request.rsvpId
        ? response_({ ok: true, wish: publicWish_(row) })
        : response_({ ok: false, error: 'invalid' });
    }
    const author = rsvps.getRange(rsvpRow, 2).getDisplayValue();
    if (!author) return response_({ ok: false, error: 'missing_rsvp' });

    wishes.appendRow([request.wishId, request.rsvpId, textCell_(author), textCell_(request.message), new Date()]);
    SpreadsheetApp.flush();
    CacheService.getScriptCache().remove(WISHES_CACHE_KEY);
    return response_({ ok: true, wish: { id: request.wishId, author, message: request.message } });
  } catch (error) {
    console.error(String(error));
    return response_({ ok: false, error: 'unavailable' });
  } finally {
    lock.releaseLock();
  }
}

function parseRequest_(event) {
  const content = event && event.postData && event.postData.contents;
  if (!content || content.length > 3000) return null;
  try {
    const input = JSON.parse(content);
    if (!input || !isUuid_(input.rsvpId) || !isUuid_(input.token)) return null;
    if (input.action === 'rsvp' && typeof input.guest === 'string') {
      const guest = input.guest.trim();
      const validAttendance = input.attendance === 'yes'
        ? Number.isInteger(input.guests) && input.guests >= 1 && input.guests <= 5
        : input.attendance === 'no' && input.guests === 0;
      if (guest && guest.length <= 100 && validAttendance) return { ...input, guest };
    }
    if (input.action === 'wish' && isUuid_(input.wishId) && typeof input.message === 'string') {
      const message = input.message.trim();
      if (message && message.length <= 280) return { ...input, message };
    }
  } catch {
    return null;
  }
  return null;
}

function spreadsheet_() {
  const id = PropertiesService.getScriptProperties().getProperty(SHEET_ID_PROPERTY);
  if (!id) throw new Error('Chạy setup trước khi dùng Web App.');
  return SpreadsheetApp.openById(id);
}

function findRow_(sheet, id) {
  const count = sheet.getLastRow() - 1;
  if (count < 1) return 0;
  const cell = sheet.getRange(2, 1, count, 1).createTextFinder(id).matchEntireCell(true).findNext();
  return cell ? cell.getRow() : 0;
}

function isUuid_(value) {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(value);
}

function tokenHash_(token) {
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token, Utilities.Charset.UTF_8);
  return Utilities.base64EncodeWebSafe(digest);
}

function textCell_(value) {
  // Keep user input as text even when it starts with a spreadsheet formula.
  return "'" + value;
}

function publicWish_([id, , author, message]) {
  return isUuid_(id) && author && message ? { id, author, message } : null;
}

function response_(payload) {
  return ContentService.createTextOutput(typeof payload === 'string' ? payload : JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
