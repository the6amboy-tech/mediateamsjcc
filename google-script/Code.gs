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
      .setDescription('Enter your details, upload one picture, and confirm your purchase choice.')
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

function saveTeacherSubmission(e) { backfillTeacherResponses(); }
function backfillTeacherResponses() {
  // Resolve responses from their own form; bound-form event proxies can use the student form context.
  const responses = FormApp.openById('1ffBiH85FU71-qTmX1GaY66JGu9mjcklhO0PSd_w9c9g').getResponses();
  responses.forEach(response => saveSubmission({response}, true));
  console.log('Faculty responses synced: ' + responses.length);
}

function saveSubmission(e, teacher) {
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
    const group = teacher ? 'Teachers' : className(answers[TITLES[2]]) || 'UNSPECIFIED';
    if (photoId) {
      const root = DriveApp.getFolderById(props.getProperty('PICTURES_FOLDER_ID'));
      const folders = root.getFoldersByName(group);
      const folder = folders.hasNext() ? folders.next() : root.createFolder(group);
      DriveApp.getFileById(photoId).moveTo(folder);
    }
    const safe = value => /^[=+\-@]/.test(String(value || '')) ? "'" + value : String(value || '');
    sheet.appendRow([id, e.response.getTimestamp().toISOString(), safe(answers[TITLES[0]]), safe(answers[TITLES[1]]), group, safe(answers[TITLES[3]]), safe(answers[TITLES[4]]), safe(answers[TITLES[5]]), photoId, safe(answers[TITLES[2]]), false, '', 'Pending', '', safe(answers['Add caption to your image']), teacher ? 'Teachers' : 'Students']);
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
    const message = String(stamp) + ':' + request.action + ':' + String(request.id || '') + (request.payload === undefined ? '' : ':' + request.payload);
    const expected = Utilities.computeHmacSha256Signature(message, secret, Utilities.Charset.UTF_8).map(b => ('0' + ((b + 256) % 256).toString(16)).slice(-2)).join('');
    const actual = String(request.signature || '');
    let mismatch = actual.length ^ expected.length;
    for (let i = 0; i < expected.length; i++) mismatch |= expected.charCodeAt(i) ^ (actual.charCodeAt(i) || 0);
    if (mismatch) throw new Error('Unauthorized');
    if (['site', 'adminSettings', 'saveSite', 'saveForm', 'updateRecord', 'archiveRecord', 'reviewRecord'].includes(request.action)) return json(adminAction(request));
    const sheet = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('DATA_SHEET_ID')).getSheetByName('Dashboard records');
    const rows = sheet.getDataRange().getValues().slice(1);
    if (request.action === 'list') return json({ok: true, records: rows.filter(r => r[0]).map(r => ({id: String(r[0]), submittedAt: r[1], name: r[2], registration: r[3], className: r[4], contact: r[5], willing: r[6], signature: r[7], hasPhoto: Boolean(r[8]), archived: r[10] === true, version: String(r[11] || r[1]), status: ['Approved','Rejected'].includes(r[12]) ? r[12] : 'Pending', caption: String(r[14] || ''), audience: r[15] === 'Teachers' ? 'Teachers' : 'Students'}))});
    if (request.action === 'photo') {
      const row = rows.find(r => String(r[0]) === String(request.id));
      if (!row || !row[8]) throw new Error('Picture not found');
      const file = DriveApp.getFileById(String(row[8]));
      const blob = file.getBlob();
      if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic', 'image/heif'].includes(blob.getContentType()) || blob.getBytes().length > 10 * 1024 * 1024) throw new Error('Unsupported picture');
      return json({ok: true, mime: blob.getContentType(), data: Utilities.base64Encode(blob.getBytes())});
    }
    throw new Error('Unknown action');
  } catch (error) { console.error(String(error)); return json({ok: false, error: error.message === 'This submission changed. Refresh and try again.' ? error.message : 'Request could not be completed.'}); }
}

function json(value) { return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON); }

function upgradeAdmin() {
  FormApp.openById(FORM_ID).setDescription('Enter your details, upload one picture, and confirm your purchase choice.');
  const sheet = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('DATA_SHEET_ID')).getSheetByName('Dashboard records');
  sheet.getRange(1, 11, 1, 4).setValues([['Archived', 'Updated at', 'Review status', 'Reviewed at']]);
  console.log('Admin tools enabled and Google Form description shortened.');
}

function adminAction(request) {
  const props = PropertiesService.getScriptProperties();
  const content = JSON.parse(props.getProperty('SITE_CONTENT') || '{}');
  if (request.action === 'site') return {ok: true, content};
  if (request.action === 'adminSettings') {
    const form = FormApp.openById(FORM_ID);
    return {ok: true, content, form: {title: form.getTitle(), description: form.getDescription(), confirmation: form.getConfirmationMessage(), accepting: form.isAcceptingResponses()}};
  }
  if (typeof request.payload !== 'string') throw new Error('Signed payload required');
  const input = JSON.parse(request.payload);
  if (request.action === 'saveSite') {
    const keys = ['brandName','eyebrow','headline','subheadline','buttonLabel','requestTitle','requestDescription','detailsTitle','detailsBody','photoTitle','photoBody','classExample','classHint','footerLine','announcement','theme'];
    if (input.uploadInstructions === undefined) input.uploadInstructions = 'Max one photo per person. Only group photos should be uploaded.';
    keys.push('uploadInstructions');
    if (!input || !keys.every(k => typeof input[k] === 'string' && input[k].length <= 600 && (k === 'announcement' || input[k].trim()))) throw new Error('Invalid content');
    if (!['forest','blue','clay'].includes(input.theme)) throw new Error('Invalid palette');
    const cleaned = {}; keys.forEach(k => cleaned[k] = input[k].trim());
    const serialized = JSON.stringify(cleaned);
    if (Utilities.newBlob(serialized).getBytes().length > 8000) throw new Error('Content too large');
    props.setProperty('SITE_CONTENT', serialized);
    return {ok: true, content: cleaned};
  }
  if (request.action === 'saveForm') {
    if (!input || typeof input.accepting !== 'boolean' || !['title','description','confirmation'].every(k => typeof input[k] === 'string' && input[k].trim() && input[k].length < 1500)) throw new Error('Invalid settings');
    const form = FormApp.openById(FORM_ID);
    form.setTitle(input.title.trim()).setDescription(input.description.trim()).setConfirmationMessage(input.confirmation.trim()).setAcceptingResponses(input.accepting);
    return {ok: true};
  }
  const lock = LockService.getScriptLock(); lock.waitLock(30000);
  try {
    const sheet = SpreadsheetApp.openById(props.getProperty('DATA_SHEET_ID')).getSheetByName('Dashboard records');
    const rows = sheet.getDataRange().getValues();
    const index = rows.findIndex((r, i) => i > 0 && String(r[0]) === String(request.id));
    if (index < 1) throw new Error('Submission not found');
    const row = rows[index].slice(); while (row.length < 16) row.push('');
    if (String(row[11] || row[1]) !== input.version) throw new Error('This submission changed. Refresh and try again.');
    if (request.action === 'reviewRecord') {
      if (!['Pending','Approved','Rejected'].includes(input.status)) throw new Error('Invalid review status');
      row[12] = input.status; row[13] = new Date().toISOString();
    } else if (request.action === 'archiveRecord') {
      if (typeof input.archived !== 'boolean') throw new Error('Invalid archive setting');
      row[10] = input.archived;
    } else if (request.action === 'updateRecord') {
      const teacher = row[15] === 'Teachers';
      if (!(teacher ? ['name','contact','signature'] : ['name','registration','className','contact','signature']).every(k => typeof input[k] === 'string' && input[k].trim() && input[k].length <= 500) || !['Yes','No'].includes(input.willing)) throw new Error('Invalid details');
      const group = teacher ? 'Teachers' : className(input.className); if (!group) throw new Error('Invalid class');
      if (group !== row[4] && row[8]) {
        const root = DriveApp.getFolderById(props.getProperty('PICTURES_FOLDER_ID'));
        const folders = root.getFoldersByName(group);
        DriveApp.getFileById(String(row[8])).moveTo(folders.hasNext() ? folders.next() : root.createFolder(group));
      }
      const safe = v => /^[=+\-@]/.test(v) ? "'" + v : v;
      row[2] = safe(input.name.trim()); row[3] = teacher ? '' : safe(input.registration.trim()); row[4] = group;
      row[5] = safe(input.contact.trim()); row[6] = input.willing; row[7] = safe(input.signature.trim());
      if (input.caption !== undefined) {
        if (typeof input.caption !== 'string' || input.caption.length > 2000) throw new Error('Invalid caption');
        row[14] = safe(input.caption.trim());
      }
    } else throw new Error('Invalid action');
    row[11] = new Date().toISOString();
    sheet.getRange(index + 1, 1, 1, 16).setValues([row.slice(0, 16)]);
    return {ok: true};
  } finally { lock.releaseLock(); }
}

function addCaptionQuestion() {
  const form = FormApp.openById(FORM_ID);
  const title = 'Add caption to your image';
  if (!form.getItems().some(item => item.getTitle() === title)) {
    form.addParagraphTextItem().setTitle(title).setHelpText('Type the caption you would like to add to your group photo.').setRequired(false);
  }
  const sheet = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('DATA_SHEET_ID')).getSheetByName('Dashboard records');
  sheet.getRange(1, 15).setValue('Caption');
  console.log('Caption question is ready. Existing form link: ' + form.getPublishedUrl());
}

function setupTeacherForm() {
  const props = PropertiesService.getScriptProperties();
  const form = FormApp.openById('1ffBiH85FU71-qTmX1GaY66JGu9mjcklhO0PSd_w9c9g');
  form.setTitle('SJCC Media Team — Faculty Memories').setDescription(TEACHER_DESCRIPTION)
    .setConfirmationMessage('Thank you. Your memory has been received by the SJCC Media Team.')
    .setPublishingSummary(false).setShowLinkToRespondAgain(false);
  form.getItems().filter(i => ['Registration number','Class'].includes(i.getTitle())).reverse().forEach(i => form.deleteItem(i));
  const caption = form.getItems().find(i => i.getTitle() === 'Add caption to your image');
  if (caption) caption.asParagraphTextItem().setHelpText('Type the caption you would like to add to your photograph.');
  if (!props.getProperty('TEACHER_DESTINATION_READY')) {
    form.setDestination(FormApp.DestinationType.SPREADSHEET, props.getProperty('DATA_SHEET_ID'));
    props.setProperty('TEACHER_DESTINATION_READY', 'true');
  }
  props.setProperty('TEACHER_FORM_ID', form.getId());
  props.setProperty('TEACHER_FORM_URL', form.getPublishedUrl());
  const sheet = SpreadsheetApp.openById(props.getProperty('DATA_SHEET_ID')).getSheetByName('Dashboard records');
  sheet.getRange(1,16).setValue('Audience');
  if (!ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'saveTeacherSubmission')) ScriptApp.newTrigger('saveTeacherSubmission').forForm(form).onFormSubmit().create();
  console.log('Teacher form: ' + form.getPublishedUrl());
}
const TEACHER_DESCRIPTION = `WALK DOWN MEMORY LANE
Moments of Togetherness: A Christmas Celebration

This Christmas, the Media Team invites our beloved faculty to be a part of Walk Down Memory Lane – Moments of Togetherness, a celebration of the people and moments that make life special.

We invite you to share photographs with your family, friends and loved ones, capturing the joy, warmth and togetherness that make this festive season memorable.

Let these photographs bring a little piece of your world to our college hallways, creating a celebration of love, laughter and cherished memories.

Because Christmas is all about togetherness, and every beautiful memory deserves to be celebrated.`;
