/**
 * =============================================================================
 * tests/auth/login.spec.ts — Connexion / déconnexion
 * -----------------------------------------------------------------------------
 * ⚙️ VERSION PROCÉDURALE (point de départ)
 *   Les tests manipulent directement `page` et les locators. C'est voulu :
 *   tu vas les migrer vers le POM pas à pas (voir README, étapes 1 et 2).
 *
 *   Ce qui partira dans les Page Objects :
 *     - les locators du formulaire + l'action de connexion → LoginPage
 *     - le menu burger + la déconnexion                     → HeaderComponent
 *
 * Notions Playwright illustrées ici :
 *   - test.describe / test.beforeEach : regrouper des tests et factoriser
 *     leur préparation ;
 *   - tags (`{ tag: '@smoke' }`) : lancer un sous-ensemble (`npm run test:smoke`) ;
 *   - tests paramétrés (data-driven) : une boucle génère un test par cas ;
 *   - assertions "web-first" : `await expect(locator).toHaveText(...)`
 *     réessaie automatiquement jusqu'au timeout → jamais de `waitForTimeout`.
 * =============================================================================
 */
import { test, expect } from '@fixtures';
import { USERS } from '@data/users';

// `describe` regroupe des tests liés : le rapport les affiche ensemble.
test.describe('Connexion', () => {
  // Exécuté avant CHAQUE test du bloc. Chaque test a son propre navigateur
  // "propre" (contexte isolé) : on repart donc de la page de login à chaque fois.
  test.beforeEach(async ({ page }) => {
    // '/' est résolu à partir du baseURL de playwright.config.ts.
    await page.goto('/');
  });

  test('un utilisateur standard peut se connecter', { tag: '@smoke' }, async ({ page }) => {
    // Locators "orientés utilisateur" : on cherche les éléments comme un
    // humain les voit (placeholder, rôle + nom accessible), pas par CSS/XPath.
    await page.getByPlaceholder('Username').fill(USERS.standard.username);
    await page.getByPlaceholder('Password').fill(USERS.standard.password);
    await page.getByRole('button', { name: 'Login' }).click();

    // On vérifie le RÉSULTAT visible : redirection + titre de la page suivante.
    await expect(page).toHaveURL(/\/inventory\.html$/);
    // getByTestId cible [data-test="title"] (cf. testIdAttribute dans la config).
    await expect(page.getByTestId('title')).toHaveText('Products');
  });

  // ---------------------------------------------------------------------------
  // Tests paramétrés : un tableau de cas + une boucle = un test par cas.
  // Ajouter un cas = ajouter une ligne, sans dupliquer le code du test.
  // Chaque titre doit être UNIQUE (Playwright refuse deux tests au même nom).
  // ---------------------------------------------------------------------------
  const invalidLoginCases = [
    {
      title: 'utilisateur bloqué',
      username: USERS.lockedOut.username,
      password: USERS.lockedOut.password,
      expectedError: 'Epic sadface: Sorry, this user has been locked out.',
    },
    {
      title: 'identifiants invalides',
      username: USERS.invalid.username,
      password: USERS.invalid.password,
      expectedError: 'Epic sadface: Username and password do not match any user in this service',
    },
    {
      title: "nom d'utilisateur manquant",
      username: '',
      password: USERS.standard.password,
      expectedError: 'Epic sadface: Username is required',
    },
    {
      title: 'mot de passe manquant',
      username: USERS.standard.username,
      password: '',
      expectedError: 'Epic sadface: Password is required',
    },
  ];

  for (const { title, username, password, expectedError } of invalidLoginCases) {
    test(`refuse la connexion : ${title}`, async ({ page }) => {
      await page.getByPlaceholder('Username').fill(username);
      await page.getByPlaceholder('Password').fill(password);
      await page.getByRole('button', { name: 'Login' }).click();

      // Le message d'erreur s'affiche et on reste sur la page de login.
      await expect(page.getByTestId('error')).toHaveText(expectedError);
      await expect(page).not.toHaveURL(/inventory/);
    });
  }
});

test.describe('Déconnexion', () => {
  test('un utilisateur connecté peut se déconnecter', async ({ page }) => {
    // Connexion (code dupliqué avec les autres fichiers : c'est exactement ce
    // que `loginPage.login()` permettra de supprimer).
    await page.goto('/');
    await page.getByPlaceholder('Username').fill(USERS.standard.username);
    await page.getByPlaceholder('Password').fill(USERS.standard.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page).toHaveURL(/\/inventory\.html$/);

    // Ouverture du menu burger puis clic sur "Logout".
    // Pas besoin d'attendre la fin de l'animation du menu : avant chaque
    // clic, Playwright attend que l'élément soit visible, stable et cliquable
    // (c'est l'"auto-waiting").
    await page.getByRole('button', { name: 'Open Menu' }).click();
    await page.getByRole('button', { name: 'Logout' }).click();

    // Retour sur le formulaire de connexion.
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
    await expect(page).not.toHaveURL(/inventory/);
  });
});
