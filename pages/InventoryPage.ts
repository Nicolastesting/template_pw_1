/**
 * =============================================================================
 * pages/InventoryPage.ts — Catalogue produits (/inventory.html)
 * -----------------------------------------------------------------------------
 * 🎯 ÉTAPE 3 DE LA FEUILLE DE ROUTE (voir README)
 *    Test à migrer : tests/inventory/inventory.spec.ts
 *
 * À faire :
 *   1. Locators : titre de la page, liste des produits (cartes), noms des
 *      produits, prix des produits, menu déroulant de tri.
 *   2. Composant : ajouter `readonly header: HeaderComponent` (étape 2).
 *   3. Actions :
 *        - `sortBy(option)` : choisit un tri dans le menu déroulant ;
 *        - `addToCart(productName)` / `removeFromCart(productName)`.
 *   4. Astuce : une méthode qui renvoie le locator d'UNE carte produit à
 *      partir de son nom évite de répéter le `.filter({ hasText })` :
 *        `productCard(name: string): Locator { return ...; }`
 *
 * Bonus typage : le tri accepte 4 valeurs ('az', 'za', 'lohi', 'hilo').
 * Un type union `type SortOption = 'az' | 'za' | 'lohi' | 'hilo';` empêche
 * de passer une valeur invalide : TypeScript te prévient avant le run.
 * =============================================================================
 */
import { type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class InventoryPage extends BasePage {
  readonly path = '/inventory.html';

  // TODO : déclarer ici les locators et le composant header

  constructor(page: Page) {
    super(page);
    // TODO : initialiser ici les locators et `this.header`
  }

  // TODO : ajouter ici les actions (sortBy, addToCart, removeFromCart...)
}
