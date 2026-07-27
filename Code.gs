const SHEET_NAME = 'シート1';

function doGet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet) {
    return jsonResponse({ error: `シート「${SHEET_NAME}」が見つかりません。` });
  }

  const values = sheet.getDataRange().getDisplayValues();
  if (values.length < 2) return jsonResponse([]);

  const headers = values[0].map(header => header.trim());
  const rows = values.slice(1)
    .filter(row => row.some(cell => cell !== ''))
    .map(row => Object.fromEntries(headers.map((header, index) => [header, row[index] ?? ''])));

  return jsonResponse(rows);
}

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
