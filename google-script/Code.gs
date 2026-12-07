const FORM_ID = '1O3UJ7jpwEznmy6JQRFJ-OFGfi7tKR8wxDleolmEesnQ';
const TITLES = ['Full name', 'Registration number', 'Class', 'Contact number', 'Are you willing to buy the picture?', 'Electronic signature', 'Upload your picture'];

function setupForm() {
  const form = FormApp.openById(FORM_ID);
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('FORM_READY')) {
    if (form.getResponses().length) throw new Error('Existing responses found. No questions were changed.');
    const uploads = form.getItems().filter(i => i.getType() === FormApp.ItemType.FILE_UPLOAD);
    form.getItems().filter(i => i.getType() !== FormApp.ItemType.FILE_UPLOAD).reverse().forEach(i => form.deleteItem(i));
    form.setTitle('SJCC Media Team — Photo Purchase Form')
      .setDescription('Fill in your details and tell us whether you would like to buy your picture. Type your class and section together, for example: 2 BBA B. Your details and uploaded picture are for the SJCC media team only.')
      .setConfirmationMessage('Thank you. Your response has been received by the SJCC media team.')
      .setPublishingSummary(false).setShowLinkToRespondAgain(false);
    form.addTextItem().setTitle(TITLES[0]).setRequired(true);
    form.addTextItem().setTitle(TITLES[1]).setRequired(true);
    form.addTextItem().setTitle(TITLES[2]).setHelpText('Type your class and section together. Example: 2 BBA B').setRequired(true);
    form.addTextItem().setTitle(TITLES[3]).setRequired(true).setValidation(FormApp.createTextValidation().requireTextMatchesPattern('\\+?[0-9 ()-]{7,20}').setHelpText('Enter a valid contact number, including the country code if needed.').build());
    form.addMultipleChoiceItem().setTitle(TITLES[4]).setChoiceValues(['Yes', 'No']).setRequired(true);
    form.addTextItem().setTitle(TITLES[5]).setHelpText('Type your full name to confirm that the information and choice above are correct.').setRequired(true);
    uploads.forEach(i => { i.setTitle(TITLES[6]); form.moveItem(i, form.getItems().length - 1); });
    props.setProperty('FORM_READY', 'true');
  }
  if (!props.getProperty('DATA_SHEET_ID')) {
    const book = SpreadsheetApp.create('SJCC Media Team — Photo Responses');
    book.getSheets()[0].setName('Dashboard records').appendRow(['Response ID', 'Submitted at', 'Full name', 'Registration number', 'Class', 'Contact number', 'Willing to buy', 'Signature', 'Picture file ID', 'Original class']);
    book.getSheets()[0].setFrozenRows(1);
    form.setDestination(FormApp.DestinationType.SPREADSHEET, book.getId());
    props.setProperty('DATA_SHEET_ID', book.getId());
  }
  if (!props.getProperty('PICTURES_FOLDER_ID')) props.setProperty('PICTURES_FOLDER_ID', DriveApp.createFolder('SJCC Media Team — Class-wise Pictures').getId());
  if (!props.getProperty('DASHBOARD_SECRET')) props.setProperty('DASHBOARD_SECRET', Utilities.getUuid() + Utilities.getUuid());
  if (!ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'saveSubmission')) ScriptApp.newTrigger('saveSubmission').forForm(form).onFormSubmit().create();
  console.log('Form editor: ' + form.getEditUrl());
  console.log('Responses: https://docs.google.com/spreadsheets/d/' + props.getProperty('DATA_SHEET_ID'));
  console.log('Pictures: https://drive.google.com/drive/folders/' + props.getProperty('PICTURES_FOLDER_ID'));
  console.log('Form ready. Add one File upload question in Google Forms: images only, maximum 1 file, maximum 10 MB.');
}

function className(value) {
  return String(value || '').normalize('NFKC').trim().toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim().replace(/^(\d)([A-Z])/, '$1 $2');
}

function saveSubmission(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const props = PropertiesService.getScriptProperties();
    const sheet = SpreadsheetApp.openById(props.getProperty('DATA_SHEET_ID')).getSheetByName('Dashboard records');
    const id = e.response.getId();
    const rows = sheet.getDataRange().getValues();
    if (rows.slice(1).some(r => String(r[0]) === id)) return;
    const answers = {};
    let photoId = '';
    e.response.getItemResponses().forEach(r => {
      if (r.getItem().getType() === FormApp.ItemType.FILE_UPLOAD) photoId = String((r.getResponse() || [])[0] || '');
      else answers[r.getItem().getTitle()] = r.getResponse();
    });
    const group = className(answers[TITLES[2]]) || 'UNSPECIFIED';
    if (photoId) {
      const root = DriveApp.getFolderById(props.getProperty('PICTURES_FOLDER_ID'));
      const folders = root.getFoldersByName(group);
      const folder = folders.hasNext() ? folders.next() : root.createFolder(group);
      DriveApp.getFileById(photoId).moveTo(folder);
    }
    const safe = value => /^[=+\-@]/.test(String(value || '')) ? "'" + value : String(value || '');
    sheet.appendRow([id, e.response.getTimestamp().toISOString(), safe(answers[TITLES[0]]), safe(answers[TITLES[1]]), group, safe(answers[TITLES[3]]), safe(answers[TITLES[4]]), safe(answers[TITLES[5]]), photoId, safe(answers[TITLES[2]])]);
  } finally { lock.releaseLock(); }
}

function backfillResponses() {
  FormApp.openById(FORM_ID).getResponses().forEach(response => saveSubmission({response}));
}

function doPost(e) {
  try {
    const request = JSON.parse(e.postData.contents);
    const secret = PropertiesService.getScriptProperties().getProperty('DASHBOARD_SECRET');
    const stamp = Number(request.timestamp);
    if (!secret || !Number.isFinite(stamp) || Math.abs(Date.now() - stamp) > 60000) throw new Error('Unauthorized');
    const message = String(stamp) + ':' + request.action + ':' + String(request.id || '');
    const expected = Utilities.computeHmacSha256Signature(message, secret).map(b => ('0' + ((b + 256) % 256).toString(16)).slice(-2)).join('');
    const actual = String(request.signature || '');
    let mismatch = actual.length ^ expected.length;
    for (let i = 0; i < expected.length; i++) mismatch |= expected.charCodeAt(i) ^ (actual.charCodeAt(i) || 0);
    if (mismatch) throw new Error('Unauthorized');
    const sheet = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('DATA_SHEET_ID')).getSheetByName('Dashboard records');
    const rows = sheet.getDataRange().getValues().slice(1);
    if (request.action === 'list') return json({ok: true, records: rows.filter(r => r[0]).map(r => ({id: String(r[0]), submittedAt: r[1], name: r[2], registration: r[3], className: r[4], contact: r[5], willing: r[6], signature: r[7], hasPhoto: Boolean(r[8])}))});
    if (request.action === 'photo') {
      const row = rows.find(r => String(r[0]) === String(request.id));
      if (!row || !row[8]) throw new Error('Picture not found');
      const file = DriveApp.getFileById(String(row[8]));
      const blob = file.getBlob();
      if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic', 'image/heif'].includes(blob.getContentType()) || blob.getBytes().length > 10 * 1024 * 1024) throw new Error('Unsupported picture');
      return json({ok: true, mime: blob.getContentType(), data: Utilities.base64Encode(blob.getBytes())});
    }
    throw new Error('Unknown action');
  } catch (error) { console.error(String(error)); return json({ok: false, error: 'Request could not be completed.'}); }
}

function json(value) { return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON); }
