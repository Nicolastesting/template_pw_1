/**
 * =============================================================================
 * pages/CheckoutCompletePage.ts — Checkout étape 3/3 : confirmation
 * (/checkout-complete.html)
 * -----------------------------------------------------------------------------
 * 🎯 ÉTAPE 5 DE LA FEUILLE DE ROUTE (voir README)
 *    Test à migrer : tests/checkout/checkout.spec.ts
 *
 * À faire :
 *   1. Locators : titre de la page, message de confirmation
 *      ("Thank you for your order!"), bouton "Back Home".
 *   2. Action : `backHome()` → clique sur "Back Home".
 *
 * C'est la page la plus simple : parfaite pour vérifier que tu as bien
 * intégré le schéma "locators + actions" sans aide.
 * =============================================================================
 */
import { type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CheckoutCompletePage extends BasePage {
  readonly path = '/checkout-complete.html';

  // TODO : déclarer ici les locators

  constructor(page: Page) {
    super(page);
    // TODO : initialiser ici les locators
  }

  // TODO : ajouter ici l'action backHome()
}
