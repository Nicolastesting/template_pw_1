/**
 * =============================================================================
 * pages/CheckoutInformationPage.ts — Checkout étape 1/3 : informations client
 * (/checkout-step-one.html)
 * -----------------------------------------------------------------------------
 * 🎯 ÉTAPE 5 DE LA FEUILLE DE ROUTE (voir README)
 *    Test à migrer : tests/checkout/checkout.spec.ts
 *
 * Pourquoi 3 Page Objects pour le checkout ? Parce que ce sont 3 écrans
 * distincts (3 URLs, 3 contenus différents). Règle simple : un écran = une
 * classe. Une classe "CheckoutPage" fourre-tout grossirait vite et
 * mélangerait des responsabilités.
 *
 * À faire :
 *   1. Locators : champs First Name / Last Name / Zip-Postal Code, bouton
 *      "Continue", message d'erreur.
 *   2. Action : `fillInformation(customer)` qui remplit le formulaire.
 *      Astuce : accepte directement un objet `Customer` (voir
 *      test-data/customers.ts) plutôt que 3 paramètres séparés.
 *   3. Action : `continue()` → clique sur "Continue".
 * =============================================================================
 */
import { type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CheckoutInformationPage extends BasePage {
  readonly path = '/checkout-step-one.html';

  // TODO : déclarer ici les locators

  constructor(page: Page) {
    super(page);
    // TODO : initialiser ici les locators
  }

  // TODO : ajouter ici les actions (fillInformation, continue)
}
