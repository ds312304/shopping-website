const P = (id, brand, name, category, price, mrp, variantLabel, variants, image, color, tag) => ({
  id, brand, name, category, price, mrp, variantLabel, variants, image, color, tag,
});

export const PRODUCTS = [
  P('p1', 'Kaali Peeli Co.', 'Peeli Boxy Tee', 'Apparel', 899, 1299, 'Size', ['S', 'M', 'L', 'XL'], '/images/boxy-tee.webp', '#ffc400', 'Bestseller'),
  P('p2', 'Local Train', 'Oversized Tee', 'Apparel', 1099, 1799, 'Size', ['S', 'M', 'L', 'XL'], '/images/oversised-tee.webp', '#a9dcc0', 'New'),
  P('p3', 'Kaali Peeli Co.', 'Hoodie', 'Apparel', 2199, 3499, 'Size', ['M', 'L', 'XL'], '/images/hoodiee.png', '#ff4f2e', null),
  P('p4', 'Chowpatty', 'Varsity Jacket', 'Apparel', 5499, 7999, 'Size', ['M', 'L', 'XL'], '/images/varsity-jacket.jpg', '#9fd0ff', 'Limited'),
  P('p5', 'Chai Tapri', 'Cutting Chai Tote', 'Accessories', 499, 799, 'Colour', ['Black', 'Cream', 'Yellow'], '/images/tote-bag.jpg', '#f6c1d4', null),
  P('p6', 'Marine Drive', 'Sunset Dad Cap', 'Accessories', 599, 999, 'Colour', ['Black', 'Tomato', 'Mint'], '/images/cap.webp', '#ffc400', 'New'),
  P('p7', 'Chai Tapri', 'Enamel Mug', 'Home', 349, 599, 'Colour', ['Yellow', 'Black'], '/images/mug.jpg', '#a9dcc0', 'Bestseller'),
  P('p8', 'Gully Press', 'Bombay Sticker keychain', 'Accessories', 149, 249, 'Pack', ['30 stickers', '60 stickers'], '/images/keychain.jpg', '#ff4f2e', null),
  P('p9', 'Gully Press', 'Bombay Notebook', 'Desk', 299, 449, 'Ruling', ['Ruled', 'Dotted', 'Blank'], '/images/mumbai-diary.jpg', '#9fd0ff', null),
  P('p14', 'Gully Press', 'Sea Link Poster Set', 'Home', 449, 749, 'Size', ['A4', 'A3'], '/images/poster.jpeg', '#9fd0ff', null),
];

export const CATEGORIES = ['Apparel', 'Accessories', 'Desk', 'Home'];

export const PRODUCT_MAP = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));

export const discountPct = (p) => Math.round(((p.mrp - p.price) / p.mrp) * 100);
