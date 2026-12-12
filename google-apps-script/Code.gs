/**
 * 9th NAF backend: Google Apps Script bound to your Google Sheet.
 * Sheets created automatically: Users, Registrations, ClickSummary, Uploads.
 */
const SALT = "CHANGE_THIS_TO_ANY_RANDOM_TEXT";   // keep the SAME text you already use, otherwise old passwords stop working

// Registration ID prefix for each segment (IDs look like L001, G001, BINGO001...)
const CODES = {
  "Lensation":"L","Glyph Matrix":"G","Scrap Book":"S","Pin Point on Map":"P","Wall Magazine":"W",
  "Survival Saga":"S","Tetris":"T","Hidden Object Quest":"H",
  "Obstacle Ground":"O","Tic Tac Toe":"T","Blitz Ball":"B","Bingo":"BINGO"
};

// Segments whose VERIFIED participants can upload files to your Google Drive (add more names if needed)
const UPLOAD_SEGMENTS = ["Lensation"];
const UPLOAD_FOLDER = "NAF 2027 Uploads";      // created automatically in YOUR Google Drive
// Public link of your logo for the ticket email, e.g. "https://YOUR-SITE.netlify.app/images/logo.png" (leave "" for no logo)
const TICKET_LOGO_URL = "";

/* ---------- entry points ---------- */
function doGet() { return out({ ok: true, msg: "NAF API is running" }); }
function doPost(e) {
  const lock = LockService.getScriptLock(); lock.waitLock(25000);
  try {
    const d = JSON.parse(e.postData.contents), fn = A[d.action];
    return out(fn ? fn(d) : { ok: false, error: "Unknown action" });
  } catch (err) { return out({ ok: false, error: "Server error: " + err }); }
  finally { lock.releaseLock(); }
}
const out = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

/* ---------- helpers ---------- */
function sheet(name, head) {
  const ss = SpreadsheetApp.getActiveSpreadsheet(); let s = ss.getSheetByName(name);
  if (!s) { s = ss.insertSheet(name); s.appendRow(head); s.setFrozenRows(1); }
  return s;
}
const USERS = () => sheet("Users", ["Time","Name","Email","Phone","Institution","PasswordHash","Token"]);
const REGS = () => sheet("Registrations", ["Time","RegID","Segment","Price","Name","Institution","Phone","Email","WhatsApp","TransactionID","Status","TicketEmailed","PayMethod"]);
const CLICKS = () => sheet("ClickSummary", ["Email","Name","Event","Count","LastClick"]);
const UPLOADS = () => sheet("Uploads", ["Time","RegID","Name","Email","Segment","FileName","SizeMB","DriveLink"]);
const clean = v => String(v == null ? "" : v).trim().slice(0, 200);
const txt = v => "'" + clean(v);                       // forces plain text (keeps 017... and blocks formulas)
const hash = p => Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, SALT + p));
const H = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function findUser(email) {
  const s = USERS(), v = s.getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (String(v[i][2]).toLowerCase() === email) return { row: i + 1, r: v[i], s };
  return null;
}
function authed(d) { const u = findUser(clean(d.email).toLowerCase()); return u && d.token && u.r[6] === d.token ? u : null; }
function publicUser(r) { return { name: r[1], email: r[2], phone: r[3], inst: r[4] }; }

// Next unique Reg ID for a prefix, e.g. S001, S002 (shared letters keep counting together, so IDs never repeat)
function nextRegId(prefix) {
  const re = new RegExp("^" + prefix + "(\\d+)$"); let max = 0;
  REGS().getDataRange().getValues().slice(1).forEach(r => { const m = re.exec(String(r[1])); if (m) max = Math.max(max, +m[1]); });
  return prefix + String(max + 1).padStart(3, "0");
}

/* ---------- ticket email (same layout as the NAF ticket) ---------- */
function sendTicket(to, name, inst, segment, regId) {
  const row = (l, v) => `<tr><td style="background:#8a0020;color:#fff;font-weight:bold;font-size:16px;letter-spacing:1px;padding:16px;width:36%;border-bottom:8px solid #2e0014">${l}</td><td style="background:#f0a0aa;color:#111;font-size:18px;padding:16px;border-bottom:8px solid #2e0014">${H(v)}</td></tr>`;
  const logo = TICKET_LOGO_URL ? `<td style="width:90px;padding-right:14px"><img src="${H(TICKET_LOGO_URL)}" width="80" alt="NAF"></td>` : "";
  const html = `<div style="background:#2e0014;padding:28px 12px;font-family:Arial,sans-serif"><div style="max-width:600px;margin:auto">
    <table align="center" style="margin:0 auto 26px"><tr>${logo}<td style="color:#fff;font-weight:bold;letter-spacing:2px;line-height:1.25"><div style="font-size:18px">9TH NATIONAL</div><div style="font-size:24px">ADVENTURE</div><div style="font-size:18px">FESTIVAL <span style="color:#e0203f;font-size:20px">2027</span></div></td></tr></table>
    <table width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse">${row("NAME", name)}${row("INSTITUTION", inst)}${row("EVENT", segment)}${row("REG. ID", regId)}</table>
    <div style="text-align:center;color:#fff;font-size:26px;font-weight:bold;margin-top:20px">WELCOME TO 9<sup style="font-size:14px">TH</sup> NAF</div>
    <div style="text-align:center;color:#d9b9b0;font-size:12px;margin-top:14px">26–27 March 2027 · Notre Dame College, Dhaka<br>Please keep this ticket and show it at the event. You can also open and print it from the Tickets page of the NAF website.</div></div></div>`;
  MailApp.sendEmail({ to, subject: "Your NAF 2027 Ticket: " + segment + " (" + regId + ")", htmlBody: html, name: "9th NAF" });
}

// Google Drive folder for one participant: "NAF 2027 Uploads / L001 - Name"
function userFolder(regId, name) {
  const it = DriveApp.getFoldersByName(UPLOAD_FOLDER), root = it.hasNext() ? it.next() : DriveApp.createFolder(UPLOAD_FOLDER);
  const nm = regId + " - " + clean(name).replace(/[\/\\]/g, ""), sub = root.getFoldersByName(nm);
  return sub.hasNext() ? sub.next() : root.createFolder(nm);
}

/* ---------- actions ---------- */
const A = {
  signup(d) {
    const email = clean(d.email).toLowerCase(), name = clean(d.name), pw = String(d.password || "");
    if (!name) return { ok: false, error: "Please enter your name." };
    if (!/^\S+@\S+\.\S+$/.test(email)) return { ok: false, error: "Enter a valid email." };
    if (pw.length < 6) return { ok: false, error: "Password must be at least 6 characters." };
    if (findUser(email)) return { ok: false, error: "This email is already registered. Please login." };
    const token = Utilities.getUuid();
    USERS().appendRow([new Date(), txt(name), txt(email), txt(d.phone), txt(d.inst), hash(pw), token]);
    return { ok: true, token, user: { name, email, phone: clean(d.phone), inst: clean(d.inst) } };
  },
  login(d) {
    const u = findUser(clean(d.email).toLowerCase());
    if (!u || u.r[5] !== hash(String(d.password || ""))) return { ok: false, error: "Wrong email or password." };
    const token = Utilities.getUuid(); u.s.getRange(u.row, 7).setValue(token);
    return { ok: true, token, user: publicUser(u.r) };
  },
  register(d) {                                         // LOGIN REQUIRED (checked on the server too)
    const u = authed(d); if (!u) return { ok: false, error: "auth" };
    const seg = clean(d.segment), prefix = CODES[seg], email = u.r[2];
    if (!prefix) return { ok: false, error: "Unknown segment." };
    const f = { name: clean(d.name), inst: clean(d.inst), phone: clean(d.phone), wa: clean(d.whatsapp), trx: clean(d.trx) };
    if (!f.name || !f.inst || !f.phone || !f.wa || !f.trx) return { ok: false, error: "Please fill in all fields." };
    const pm = ["bKash", "Nagad"].includes(clean(d.payMethod)) ? clean(d.payMethod) : "";
    if (!pm) return { ok: false, error: "Please choose bKash or Nagad." };
    const rows = REGS().getDataRange().getValues().slice(1);
    if (rows.some(r => String(r[7]).toLowerCase() === String(email).toLowerCase() && r[2] === seg)) return { ok: false, error: "You already registered for this segment." };
    if (rows.some(r => String(r[9]) === f.trx)) return { ok: false, error: "This Transaction ID was already used." };
    const regId = nextRegId(prefix);
    // No email here: the ticket is sent when YOU set Status = "Verified" in the sheet (see onStatusEdit)
    REGS().appendRow([new Date(), regId, seg, +d.price || 0, txt(f.name), txt(f.inst), txt(f.phone), txt(email), txt(f.wa), txt(f.trx), "Pending", "", pm]);
    return { ok: true, regId };
  },
  mine(d) {
    const u = authed(d); if (!u) return { ok: false, error: "auth" };
    const em = String(u.r[2]).toLowerCase();
    return { ok: true, list: REGS().getDataRange().getValues().slice(1).filter(r => String(r[7]).toLowerCase() === em).map(r => ({ regId: r[1], segment: r[2], price: r[3], status: r[10], name: r[4], inst: r[5], up: r[10] === "Verified" && UPLOAD_SEGMENTS.includes(r[2]) })) };
  },
  uploadInit(d) {                                       // step 1: give the browser a private Drive upload link (any file size)
    const u = authed(d); if (!u) return { ok: false, error: "auth" };
    const em = String(u.r[2]).toLowerCase(), id = clean(d.regId);
    const row = REGS().getDataRange().getValues().slice(1).find(r => String(r[1]) === id && String(r[7]).toLowerCase() === em);
    if (!row) return { ok: false, error: "Registration not found." };
    if (row[10] !== "Verified" || !UPLOAD_SEGMENTS.includes(row[2])) return { ok: false, error: "Uploads are not open for this registration." };
    const mime = clean(d.mime) || "application/octet-stream";
    const res = UrlFetchApp.fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true", {
      method: "post", contentType: "application/json; charset=UTF-8", muteHttpExceptions: true,
      headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken(), "X-Upload-Content-Type": mime, Origin: clean(d.origin) },
      payload: JSON.stringify({ name: clean(d.name), parents: [userFolder(row[1], row[4]).getId()] })
    });
    const h = res.getHeaders(), loc = h["Location"] || h["location"];
    return loc ? { ok: true, url: loc } : { ok: false, error: "Could not start upload." };
  },
  uploadDone(d) {                                       // step 2: write a line in the "Uploads" sheet
    const u = authed(d); if (!u) return { ok: false, error: "auth" };
    const link = /^[\w-]+$/.test(clean(d.fileId)) ? "https://drive.google.com/file/d/" + clean(d.fileId) + "/view" : "";
    UPLOADS().appendRow([new Date(), txt(d.regId), txt(u.r[1]), txt(u.r[2]), "", txt(d.fileName), Math.round((+d.size || 0) / 1048576 * 100) / 100, link]);
    return { ok: true };
  },
  track(d) {                                            // counts clicks per person per button
    const u = authed(d), email = u ? u.r[2] : "guest", name = u ? u.r[1] : "", ev = clean(d.event).slice(0, 60);
    if (!ev) return { ok: true };
    const s = CLICKS(), v = s.getDataRange().getValues();
    [ev, "ALL CLICKS"].forEach(e => {
      let hit = 0;
      for (let i = 1; i < v.length; i++) if (v[i][0] === email && v[i][2] === e) { hit = i + 1; break; }
      if (hit) { s.getRange(hit, 4, 1, 2).setValues([[(+s.getRange(hit, 4).getValue() || 0) + 1, new Date()]]); }
      else { s.appendRow([txt(email), txt(name), txt(e), 1, new Date()]); v.push([email, name, e]); }
    });
    return { ok: true };
  }
};

/* ---------- VERIFY = SEND TICKET ----------
 * When you change Status (column K) to "Verified" in the Registrations sheet,
 * this runs automatically and emails the ticket to that person (only once).
 * (Do not Run this one by hand from the editor: it needs the sheet's edit event.) */
function onStatusEdit(e) {
  const r = e.range, s = r.getSheet();
  if (s.getName() !== "Registrations" || r.getColumn() > 11 || r.getLastColumn() < 11) return;
  for (let i = 0; i < r.getNumRows(); i++) {
    const rowNo = r.getRow() + i; if (rowNo < 2) continue;
    const row = s.getRange(rowNo, 1, 1, 12).getValues()[0];
    if (String(row[10]).trim() !== "Verified" || String(row[11]).indexOf("Yes") === 0) continue;
    try { sendTicket(row[7], row[4], row[5], row[2], row[1]); s.getRange(rowNo, 12).setValue("Yes"); }
    catch (err) { s.getRange(rowNo, 12).setValue("FAILED: " + err); }
  }
}

/* OPTIONAL: run by hand to email tickets to every "Verified" row that has not been emailed yet
 * (useful for rows verified before the trigger existed, or rows marked FAILED). */
function sendPendingTickets() {
  const s = REGS(), v = s.getDataRange().getValues();
  for (let i = 1; i < v.length; i++) {
    const row = v[i];
    if (String(row[10]).trim() !== "Verified" || String(row[11]).indexOf("Yes") === 0) continue;
    try { sendTicket(row[7], row[4], row[5], row[2], row[1]); s.getRange(i + 1, 12).setValue("Yes"); }
    catch (err) { s.getRange(i + 1, 12).setValue("FAILED: " + err); }
  }
}

/* RUN THIS ONCE from the Apps Script editor (select "setup" > Run):
 * creates the sheet tabs, the Pending/Verified/Rejected dropdown, green color, and the auto-email trigger. */
function setup() {
  ScriptApp.getProjectTriggers().forEach(t => { if (t.getHandlerFunction() === "onStatusEdit") ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger("onStatusEdit").forSpreadsheet(SpreadsheetApp.getActive()).onEdit().create();
  USERS(); CLICKS(); UPLOADS();
  const s = REGS(), col = s.getRange("K2:K2000");
  col.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(["Pending", "Verified", "Rejected"], true).build());
  s.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("Verified").setBackground("#b7e1cd").setRanges([col]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo("Rejected").setBackground("#f4c7c3").setRanges([col]).build()
  ]);
}
function authorize() {
  DriveApp.getRootFolder();
  UrlFetchApp.fetch("https://www.google.com");
  MailApp.getRemainingDailyQuota();
}
