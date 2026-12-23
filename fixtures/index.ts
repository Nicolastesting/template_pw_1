/**
 * =============================================================================
 * fixtures/index.ts — Fixtures personnalisées : injection des Page Objects
 * -----------------------------------------------------------------------------
 * RAPPEL : les fixtures Playwright
 *   Quand tu écris `test('...', async ({ page }) => { ... })`, `page` est une
 *   "fixture" : un objet que Playwright prépare AVANT le test, te fournit en
 *   paramètre, puis nettoie APRÈS le test (ici : ouvre/ferme un onglet).
 *
 *   On peut créer NOS PROPRES fixtures avec `test.extend()`. Ici, chaque Page
 *   Object devient une fixture : au lieu d'écrire dans chaque test
 *       const loginPage = new LoginPage(page);
 *   on demande simplement `loginPage` dans les paramètres du test :
 *       test('...', async ({ loginPage }) => { await loginPage.goto(); });
 *
 *   Avantages : moins de code répété, instanciation à un seul endroit, et
 *   Playwright ne crée la fixture QUE si le test la demande (lazy).
 *
 * TOUS les tests importent `test` et `expect` depuis CE fichier (via l'alias
 * '@fixtures') et non depuis '@playwright/test'. Ainsi, tout ce qu'on ajoute
 * ici devient disponible partout, sans toucher aux imports des tests.
 *
 * Les tests procéduraux actuels n'utilisent que `page` : ça fonctionne
 * toujours, puisque notre `test` étend celui de Playwright.
 *
 * Doc : https://playwright.dev/docs/test-fixtures
 * =============================================================================
 */
import { test as base } from '@playwright/test';
import { CartPage } from '@pages/CartPage';
import { CheckoutCompletePage } from '@pages/CheckoutCompletePage';
import { CheckoutInformationPage } from '@pages/CheckoutInformationPage';
import { CheckoutOverviewPage } from '@pages/CheckoutOverviewPage';
import { InventoryPage } from '@pages/InventoryPage';
import { LoginPage } from '@pages/LoginPage';

/**
 * Le "contrat" des fixtures : nom de la fixture → type de l'objet fourni.
 * C'est ce type qui donne l'autocomplétion `({ loginPage, ... })` dans les tests.
 * Quand tu crées un nouveau Page Object, ajoute-le ici ET dans `base.extend`.
 */
type PageFixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutInformationPage: CheckoutInformationPage;
  checkoutOverviewPage: CheckoutOverviewPage;
  checkoutCompletePage: CheckoutCompletePage;
};

export const test = base.extend<PageFixtures>({
  // Chaque fixture reçoit les fixtures existantes (ici `page`) et une fonction
  // `use`. Tout ce qui est AVANT `use()` = préparation (setup), ce qui est
  // APRÈS = nettoyage (teardown). Nos Page Objects n'ont rien à nettoyer.
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutInformationPage: async ({ page }, use) => {
    await use(new CheckoutInformationPage(page));
  },
  checkoutOverviewPage: async ({ page }, use) => {
    await use(new CheckoutOverviewPage(page));
  },
  checkoutCompletePage: async ({ page }, use) => {
    await use(new CheckoutCompletePage(page));
  },
});

// On ré-exporte `expect` pour n'avoir qu'un seul import dans les tests :
//   import { test, expect } from '@fixtures';
export { expect } from '@playwright/test';
