export const digits = (s) => s.replace(/\D/g, '');

const UPI_RE = /^[a-z0-9.\-_]{2,256}@[a-z]{2,64}$/i;
export const isValidUpi = (v) => UPI_RE.test(v.trim());

export function cardBrand(num) {
  const n = digits(num);
  if (/^(508|60|65|81|82|353|356)/.test(n)) return 'RuPay';
  if (/^4/.test(n)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(n)) return 'Mastercard';
  return null;
}

export function luhn(num) {
  const n = digits(num);
  if (n.length < 13) return false;
  let sum = 0;
  let dbl = false;
  for (let i = n.length - 1; i >= 0; i--) {
    let d = Number(n[i]);
    if (dbl) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
    dbl = !dbl;
  }
  return sum % 10 === 0;
}

export const formatCard = (v) => digits(v).slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

export function formatExpiry(v) {
  const d = digits(v).slice(0, 4);
  return d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d;
}

export function expiryValid(v, now = new Date()) {
  const m = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(v);
  if (!m) return false;
  const end = new Date(2000 + Number(m[2]), Number(m[1]), 0, 23, 59, 59);
  return end >= now;
}

export const isValidPhone = (v) => /^[6-9]\d{9}$/.test(digits(v));
export const isValidPin = (v) => /^[1-9]\d{5}$/.test(digits(v));
