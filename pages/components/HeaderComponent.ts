/**
 * =============================================================================
 * pages/components/HeaderComponent.ts — En-tête commun aux pages connectées
 * -----------------------------------------------------------------------------
 * RAPPEL : les "composants" en POM
 *   Certains blocs d'interface apparaissent sur PLUSIEURS pages : ici l'en-tête
 *   de SauceDemo (menu burger, bouton "Logout", icône panier + pastille avec le
 *   nombre d'articles) est présent sur l'inventaire, le panier, le checkout...
 *   Plutôt que de dupliquer ces locators dans chaque page, on crée une classe
 *   "composant" et chaque page l'UTILISE (composition) :
 *
 *     export class InventoryPage extends BasePage {
 *       readonly header: HeaderComponent;
 *       constructor(page: Page) {
 *         super(page);
 *         this.header = new HeaderComponent(page);
 *       }
 *     }
 *
 *   Dans un test : `await inventoryPage.header.logout();`
 *
 *   Un composant n'hérite PAS de BasePage : ce n'est pas une page, il n'a pas
 *   d'URL propre (pas de `path`, pas de `goto()`).
 *
 * 🎯 ÉTAPE 2 DE LA FEUILLE DE ROUTE (voir README)
 *    Code à reprendre : déconnexion dans tests/auth/login.spec.ts,
 *                       pastille du panier dans tests/inventory/inventory.spec.ts
 *
 * À faire :
 *   1. Locators : bouton du menu burger, bouton "Logout", icône du panier,
 *      pastille (badge) du panier.
 *   2. Actions : `logout()` (ouvre le menu puis clique sur Logout),
 *      `openCart()` (clique sur l'icône panier).
 *   3. Brancher le composant dans les pages qui en ont besoin (cf. exemple
 *      ci-dessus).
 * =============================================================================
 */
import { type Page } from '@playwright/test';

export class HeaderComponent {
  // TODO : déclarer ici les locators (ex. `readonly cartBadge: Locator;`)

  // Même principe que BasePage : `page` est stocké dans `this.page`.
  constructor(protected readonly page: Page) {
    // TODO : initialiser ici les locators à partir de `page`
  }

  // TODO : ajouter ici les méthodes `logout()` et `openCart()`
}
