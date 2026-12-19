import { PRODUCTS } from '../data/products.js';

// Mock API: swap the body for a fetch() later without touching the UI.
export function fetchProducts() {
  return new Promise((resolve) => setTimeout(() => resolve(PRODUCTS), 700));
}
