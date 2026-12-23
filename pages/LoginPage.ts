/**
 * =============================================================================
 * pages/LoginPage.ts — Page de connexion (https://www.saucedemo.com/)
 * -----------------------------------------------------------------------------
 * 🎯 ÉTAPE 1 DE LA FEUILLE DE ROUTE (voir README)
 *    Test à migrer : tests/auth/login.spec.ts
 *
 * À faire :
 *   1. Déclarer les locators en propriétés `readonly` de type `Locator`
 *      (importer `type Locator` depuis '@playwright/test') :
 *        - champ "Username", champ "Password", bouton "Login",
 *        - message d'erreur.
 *      → Reprends les locators déjà utilisés dans login.spec.ts.
 *   2. Les initialiser dans le constructeur, après `super(page)`,
 *      ex. : `this.loginButton = page.getByRole(...)`.
 *   3. Créer une méthode d'action `login(username, password)` qui remplit
 *      les deux champs et clique sur le bouton.
 *   4. Dans login.spec.ts : remplacer le code procédural par
 *      `loginPage.goto()` et `loginPage.login(...)`, en récupérant `loginPage`
 *      depuis les fixtures (voir fixtures/index.ts).
 *
 * Bonne pratique : une méthode d'action ne fait PAS d'assertion métier.
 * Les vérifications (`expect`) restent dans le test, pour que le test dise
 * clairement ce qu'il vérifie. On peut exposer les locators (ex.
 * `loginPage.errorMessage`) pour que le test fasse son `expect` dessus.
 * =============================================================================
 */
import { type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  // La page de connexion est la racine du site.
  readonly path = '/';

  // TODO : déclarer ici les locators (ex. `readonly usernameInput: Locator;`)

  constructor(page: Page) {
    super(page);
    // TODO : initialiser ici les locators
  }

  // TODO : ajouter ici la méthode `login(username: string, password: string)`
}
