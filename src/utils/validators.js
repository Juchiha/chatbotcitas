const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseDateDDMMYYYY(input) {
  const text = String(input || '').trim();
  const match = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return null;
  const day = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const year = parseInt(match[3], 10);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return {
    iso: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    display: `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`,
  };
}

function isValidEmail(input) {
  return EMAIL_RE.test(String(input || '').trim());
}

function isDigitsOnly(input, minLength = 3) {
  const text = String(input || '').trim();
  return /^\d+$/.test(text) && text.length >= minLength;
}

function parseConfirmationMessage(text) {
  const body = String(text || '').trim();
  const dateMatch = body.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (!dateMatch) return null;
  const parsedDate = parseDateDDMMYYYY(
    `${dateMatch[1]}/${dateMatch[2]}/${dateMatch[3]}`
  );
  if (!parsedDate) return null;
  const timeMatch = body.match(
    /(\d{1,2}):(\d{2})\s*([AaPp]\.?[Mm]\.?)?/
  );
  let hora = null;
  if (timeMatch) {
    let hours = parseInt(timeMatch[1], 10);
    const minutes = timeMatch[2];
    const meridiem = (timeMatch[3] || '').replace(/\./g, '').toLowerCase();
    if (meridiem === 'pm' && hours < 12) hours += 12;
    if (meridiem === 'am' && hours === 12) hours = 0;
    if (hours <= 23 && minutes <= 59) {
      hora = `${String(hours).padStart(2, '0')}:${minutes}`;
    }
  }
  return { fecha: parsedDate.iso, hora };
}

module.exports = {
  parseDateDDMMYYYY,
  isValidEmail,
  isDigitsOnly,
  parseConfirmationMessage,
};
