/**
 * =============================================================================
 * pages/CartPage.ts — Panier (/cart.html)
 * -----------------------------------------------------------------------------
 * 🎯 ÉTAPE 4 DE LA FEUILLE DE ROUTE (voir README)
 *    Test à migrer : tests/cart/cart.spec.ts
 *
 * À faire :
 *   1. Locators : titre, lignes du panier, noms des articles, boutons
 *      "Continue Shopping" et "Checkout".
 *   2. Composant : `readonly header: HeaderComponent`.
 *   3. Actions : `removeItem(productName)`, `continueShopping()`,
 *      `checkout()`.
 *
 * Remarque : une carte produit du panier ressemble beaucoup à celle de
 * l'inventaire (même attribut data-test="inventory-item"). Tu pourrais à terme
 * en faire un composant `ProductCardComponent`... mais ne factorise pas trop
 * tôt : commence simple, et extrais quand la duplication devient gênante.
 * =============================================================================
 */
import { type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  readonly path = '/cart.html';

  // TODO : déclarer ici les locators et le composant header

  constructor(page: Page) {
    super(page);
    // TODO : initialiser ici les locators et `this.header`
  }

  // TODO : ajouter ici les actions (removeItem, continueShopping, checkout)
}
