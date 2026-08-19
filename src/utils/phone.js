function normalizePhone(input) {
  if (!input) return null;
  let phone = String(input).trim();
  if (phone.includes('@')) {
    phone = phone.split('@')[0];
  }
  phone = phone.replace(/[^0-9]/g, '');
  return phone || null;
}

function isAuthorizedNumber(phone, authorizedNumbers) {
  const normalized = normalizePhone(phone);
  if (!normalized) return false;
  return authorizedNumbers.some((n) => normalizePhone(n) === normalized);
}

module.exports = { normalizePhone, isAuthorizedNumber };
