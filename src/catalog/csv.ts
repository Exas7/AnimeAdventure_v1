/**
 * Minimal CSV reader for the character list (D-017): comma or semicolon
 * separator (Italian Excel uses the semicolon), quoted fields with
 * separators, line breaks or doubled quotes inside, CRLF or LF line ends,
 * and the byte order mark that Excel puts at the start of "CSV UTF-8".
 */
export function parseCsv(text: string): string[][] {
  const source = text.startsWith('﻿') ? text.slice(1) : text;
  const separator = detectSeparator(source);
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;

  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (quoted) {
      if (char === '"') {
        if (source[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          quoted = false;
        }
      } else {
        field += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === separator) {
      row.push(field);
      field = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && source[i + 1] === '\n') {
        i++;
      }
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += char;
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

/** Why a file that is not UTF-8 is refused, and how to save it again (spec 099, 2.8). */
export const NOT_UTF8 =
  'Il file non è in UTF-8 e le lettere accentate andrebbero perse: in Excel salvalo come «CSV UTF-8» e importalo di nuovo.';

/**
 * Was the file saved in another encoding, such as Excel's plain "CSV"? The
 * browser reads every file as UTF-8 and puts this sign where it cannot: the
 * accents are lost, so "sì" would be read as "no".
 */
export function isNotUtf8(text: string): boolean {
  return text.includes('\uFFFD');
}

/** Semicolon if the first line has more semicolons than commas outside quotes. */
function detectSeparator(text: string): ',' | ';' {
  let commas = 0;
  let semicolons = 0;
  let quoted = false;
  for (const char of text) {
    if (char === '"') {
      quoted = !quoted;
    } else if (!quoted && (char === '\n' || char === '\r')) {
      break;
    } else if (!quoted && char === ',') {
      commas++;
    } else if (!quoted && char === ';') {
      semicolons++;
    }
  }
  return semicolons > commas ? ';' : ',';
}
