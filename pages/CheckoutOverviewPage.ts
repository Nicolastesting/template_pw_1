/**
 * =============================================================================
 * pages/CheckoutOverviewPage.ts — Checkout étape 2/3 : récapitulatif
 * (/checkout-step-two.html)
 * -----------------------------------------------------------------------------
 * 🎯 ÉTAPE 5 DE LA FEUILLE DE ROUTE (voir README)
 *    Test à migrer : tests/checkout/checkout.spec.ts
 *
 * À faire :
 *   1. Locators : lignes de la commande, "Item total" (sous-total),
 *      "Tax", "Total", bouton "Finish".
 *   2. Action : `finish()` → clique sur "Finish".
 *   3. (Optionnel) Méthode de lecture : `getAmounts()` qui renvoie
 *      `{ subtotal, tax, total }` sous forme de nombres. C'est le bon endroit
 *      pour la logique de parsing ("Item total: $29.99" → 29.99) qui est
 *      aujourd'hui dans le test : le test n'a pas à savoir comment la page
 *      affiche les montants.
 * =============================================================================
 */
import { type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CheckoutOverviewPage extends BasePage {
  readonly path = '/checkout-step-two.html';

  // TODO : déclarer ici les locators

  constructor(page: Page) {
    super(page);
    // TODO : initialiser ici les locators
  }

  // TODO : ajouter ici les actions (finish, getAmounts...)
}
