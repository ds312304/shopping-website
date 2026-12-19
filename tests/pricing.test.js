import test from 'node:test';
import assert from 'node:assert/strict';
import { computeTotals, evaluateCoupon } from '../src/lib/pricing.js';
import { COUPONS } from '../src/data/coupons.js';
import { luhn, cardBrand, isValidUpi, expiryValid } from '../src/lib/validators.js';

const mk = (price, mrp, qty = 1) => ({ product: { price, mrp }, qty });
const now = new Date('2026-12-19T12:00:00');
const get = (code) => COUPONS.find((c) => c.code === code);

test('totals add up and delivery fee applies under the threshold', () => {
  const t = computeTotals([mk(499, 799)], null, now);
  assert.equal(t.subtotal, 499);
  assert.equal(t.productDiscount, 300);
  assert.equal(t.delivery, 49);
  assert.equal(t.payable, 548);
  assert.equal(t.freeDeliveryGap, 501);
});

test('free delivery at 1000 and above', () => {
  const t = computeTotals([mk(1000, 1500)], null, now);
  assert.equal(t.delivery, 0);
  assert.equal(t.payable, 1000);
});

test('percentage coupon respects cap', () => {
  const r = evaluateCoupon(get('BIGBAG25'), 5000, now);
  assert.equal(r.discount, 600); // 25% of 5000 = 1250, capped to 600
});

test('flat coupon with minimum order and expiry reasons', () => {
  assert.equal(evaluateCoupon(get('FIRST200'), 700, now).reason, 'Add ₹299 more to unlock');
  assert.match(evaluateCoupon(get('NYSALE50'), 900, now).reason, /^Expired on/);
  assert.equal(evaluateCoupon(get('FIRST200'), 1200, now).discount, 200);
});

test('coupon discount reduces payable', () => {
  const t = computeTotals([mk(1499, 2000)], get('KAALI15'), now);
  assert.equal(t.couponDiscount, 225); // 15% of 1499 = 224.85 -> 225
  assert.equal(t.payable, 1499 - 225);
});

test('invalid coupon contributes nothing', () => {
  const t = computeTotals([mk(500, 700)], get('KAALI15'), now);
  assert.equal(t.couponValid, false);
  assert.equal(t.couponDiscount, 0);
});

test('validators', () => {
  assert.ok(luhn('4111 1111 1111 1111'));
  assert.ok(!luhn('4111 1111 1111 1112'));
  assert.equal(cardBrand('4111111111111111'), 'Visa');
  assert.equal(cardBrand('5500000000000004'), 'Mastercard');
  assert.equal(cardBrand('6521000000000000'), 'RuPay');
  assert.ok(isValidUpi('diya@okhdfc'));
  assert.ok(!isValidUpi('diya@'));
  assert.ok(expiryValid('12/30', now));
  assert.ok(!expiryValid('01/20', now));
});
