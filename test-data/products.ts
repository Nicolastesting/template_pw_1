/**
 * =============================================================================
 * test-data/products.ts — Catalogue produits attendu sur SauceDemo
 * -----------------------------------------------------------------------------
 * Sert de "référence" : les tests comparent ce que la page affiche avec ces
 * données (nombre de produits, ordre après un tri, prix, totaux...).
 * =============================================================================
 */

/** Forme d'un produit du catalogue. */
export type Product = {
  name: string;
  /** Prix en dollars, sous forme de nombre (pratique pour les calculs). */
  price: number;
};

/**
 * Produits individuels, nommés pour être réutilisés facilement dans les tests :
 * `PRODUCTS.backpack.name`, `PRODUCTS.bikeLight.price`...
 */
export const PRODUCTS = {
  backpack: { name: 'Sauce Labs Backpack', price: 29.99 },
  bikeLight: { name: 'Sauce Labs Bike Light', price: 9.99 },
  boltTShirt: { name: 'Sauce Labs Bolt T-Shirt', price: 15.99 },
  fleeceJacket: { name: 'Sauce Labs Fleece Jacket', price: 49.99 },
  onesie: { name: 'Sauce Labs Onesie', price: 7.99 },
  redTShirt: { name: 'Test.allTheThings() T-Shirt (Red)', price: 15.99 },
} as const satisfies Record<string, Product>;

/** Liste de tous les produits (utile pour les vérifications globales). */
export const ALL_PRODUCTS: Product[] = Object.values(PRODUCTS);

/**
 * Formate un prix comme l'affiche SauceDemo : 29.99 → "$29.99".
 * `toFixed(2)` garantit toujours 2 décimales (7.9 → "7.90").
 */
export function formatPrice(price: number): string {
  return `$${price.toFixed(2)}`;
}
