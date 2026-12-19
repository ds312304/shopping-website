// type: 'flat' => value is rupees off. type: 'percent' => value is %, capped by `cap`.
export const COUPONS = [
  {
    code: 'FIRST200', type: 'flat', value: 200, minOrder: 999, expiry: '2027-03-31',
    title: '₹200 off your first haul',
    description: 'Flat ₹200 off on orders of ₹999 and above.',
    terms: ['Valid once per customer.', 'Cannot be combined with other coupons.', 'Applies to the bag value after product discounts.'],
  },
  {
    code: 'KAALI15', type: 'percent', value: 15, cap: 300, minOrder: 1499, expiry: '2027-02-28',
    title: '15% off, up to ₹300',
    description: 'Get 15% off on orders of ₹1,499 and above.',
    terms: ['Maximum discount ₹300.', 'One coupon per order.'],
  },
  {
    code: 'PEELI100', type: 'flat', value: 100, minOrder: 599, expiry: '2027-01-31',
    title: '₹100 off small orders',
    description: 'Flat ₹100 off on orders of ₹599 and above.',
    terms: ['One coupon per order.'],
  },
  {
    code: 'TRAIN10', type: 'percent', value: 10, cap: 150, minOrder: 799, expiry: '2027-01-15',
    title: '10% off, up to ₹150',
    description: 'Get 10% off on orders of ₹799 and above.',
    terms: ['Maximum discount ₹150.', 'One coupon per order.'],
  },
  {
    code: 'BIGBAG25', type: 'percent', value: 25, cap: 600, minOrder: 3000, expiry: '2027-06-30',
    title: '25% off, up to ₹600',
    description: 'Fill the bag, save big. 25% off on orders of ₹3,000 and above.',
    terms: ['Maximum discount ₹600.', 'One coupon per order.'],
  },
  {
    code: 'NYSALE50', type: 'flat', value: 50, minOrder: 299, expiry: '2026-12-15',
    title: '₹50 off (sale ended)',
    description: 'Flat ₹50 off on orders of ₹299 and above.',
    terms: ['Offer has ended.'],
  },
];
