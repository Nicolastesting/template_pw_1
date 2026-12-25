/**
 * =============================================================================
 * tests/multi-user/two-users.spec.ts — Deux utilisateurs connectés en même temps
 * -----------------------------------------------------------------------------
 * ⚙️ VERSION PROCÉDURALE (point de départ) — voir README, étape 6.
 *
 * LE BESOIN
 *   Deux fenêtres de navigateur restent ouvertes pendant TOUTE la suite :
 *     - la fenêtre d'Alice, connectée avec `standard_user` ;
 *     - la fenêtre de Bob, connectée avec `performance_glitch_user`.
 *   Les tests s'enchaînent en ALTERNANT : Alice agit, puis Bob, puis Alice...
 *   Chaque test reprend la fenêtre là où le test précédent l'a laissée.
 *
 * LES 3 BRIQUES QUI RENDENT ÇA POSSIBLE
 *
 *   1. Deux BrowserContext (un par utilisateur)
 *      Un contexte = une session de navigation isolée, comme une fenêtre de
 *      navigation privée : cookies, localStorage et session lui sont propres.
 *      Deux contextes = deux logins différents en même temps, sans conflit.
 *      Les deux contextes vivent dans le MÊME navigateur Chromium (un seul
 *      processus lancé), ce qui est plus léger que deux navigateurs complets.
 *
 *   2. `beforeAll` / `afterAll` au lieu de la fixture `page`
 *      La fixture `page` est recréée à CHAQUE test (fenêtre neuve, session
 *      vide). Ici on veut garder les fenêtres ouvertes d'un test à l'autre :
 *      on les crée donc UNE fois dans `beforeAll` (à partir de la fixture
 *      `browser`, partagée par tout le worker) et on les ferme dans `afterAll`.
 *      ⚠️ Conséquence : dans ce fichier, aucun test ne doit demander `page`
 *      (cela ouvrirait une 3e fenêtre, vide et non connectée).
 *
 *   3. Le mode `serial`
 *      Par défaut (fullyParallel dans la config), les tests d'un fichier
 *      peuvent tourner en parallèle et dans n'importe quel ordre. Le mode
 *      serial garantit pour ce groupe :
 *        - un seul worker (donc les mêmes fenêtres pour tous les tests) ;
 *        - l'ordre d'écriture du fichier ;
 *        - si un test échoue, les suivants sont sautés (ils dépendent de lui) ;
 *        - en cas de retry (CI), TOUT le groupe est rejoué depuis le début.
 *
 * ⚖️ COMPROMIS À CONNAÎTRE
 *   Ces tests ne sont plus indépendants : le test 5 n'a de sens que si les
 *   tests 1 à 4 sont passés. On ne peut pas lancer un test seul au milieu de
 *   la série. C'est acceptable pour un scénario multi-utilisateurs de bout en
 *   bout, mais la règle par défaut reste : des tests isolés. Garde ce mode
 *   pour les scénarios qui en ont vraiment besoin.
 *
 * 🔍 DÉBOGAGE
 *   Quand un test échoue, Playwright fournit (dans test-results/ et le
 *   rapport HTML) :
 *     - la trace du test en échec, avec les actions faites dans les fenêtres ;
 *     - UNE CAPTURE PAR FENÊTRE ouverte (test-failed-1.png, test-failed-2.png) :
 *       tu vois l'état d'Alice ET de Bob au moment de l'échec.
 *   En revanche, pas de vidéo : une vidéo n'est finalisée qu'à la fermeture
 *   de son contexte, ici dans `afterAll`, donc après la fin des tests.
 *   Les tests suivants celui en échec apparaissent comme "did not run".
 *   Pour regarder la suite se dérouler :
 *     npm run test:multi                     (les deux fenêtres s'affichent)
 *     $env:SLOWMO=800; npm run test:multi    (au ralenti, pour suivre l'alternance)
 *
 * POURQUOI CE SITE ?
 *   Sur SauceDemo, le panier est stocké dans le navigateur, pas sur un serveur
 *   partagé : Alice et Bob ne peuvent donc pas interagir entre eux. La suite
 *   vérifie l'autre propriété essentielle d'un test multi-utilisateurs :
 *   ce que fait l'un n'a AUCUN effet sur la session de l'autre. Sur ton autre
 *   projet (chat, workflow de validation, admin / client...), tu vérifieras
 *   en plus que l'action de l'un est VISIBLE chez l'autre.
 * =============================================================================
 */
import { test, expect } from '@fixtures';
import { type BrowserContext, type Page } from '@playwright/test';
import { DEFAULT_CUSTOMER } from '@data/customers';
import { PRODUCTS } from '@data/products';
import { USERS } from '@data/users';

// Les deux comptes utilisés, nommés pour rendre les tests lisibles.
const ALICE = USERS.standard;
const BOB = USERS.performanceGlitch;

// `tag` sur le describe : tous les tests du groupe héritent du tag @multi-user
// (c'est lui que filtre `npm run test:multi`).
test.describe('Deux utilisateurs connectés en même temps', { tag: '@multi-user' }, () => {
  // Brique 3 : les tests de ce groupe s'exécutent en série, dans l'ordre.
  test.describe.configure({ mode: 'serial' });

  // ---------------------------------------------------------------------------
  // État partagé entre les tests du groupe.
  // Déclarées avec `let` ICI (et pas dans un test) pour être visibles par
  // tous les tests et hooks du describe. Elles sont remplies dans `beforeAll`.
  // ---------------------------------------------------------------------------
  let aliceContext: BrowserContext;
  let alicePage: Page;
  let bobContext: BrowserContext;
  let bobPage: Page;

  // Brique 1 + 2 : création des deux sessions, UNE SEULE FOIS pour tout le groupe.
  test.beforeAll(async ({ browser }) => {
    // `browser` est la fixture partagée du worker : le Chromium déjà lancé.
    // Chaque `newContext()` crée une session vierge, isolée des autres.
    // Les options `use` de playwright.config.ts (baseURL, testIdAttribute...)
    // s'appliquent automatiquement à ces contextes : `goto('/')` fonctionne.
    aliceContext = await browser.newContext();
    alicePage = await aliceContext.newPage();

    bobContext = await browser.newContext();
    bobPage = await bobContext.newPage();
  });

  // Fermeture des deux sessions après le dernier test du groupe (même en cas
  // d'échec). Le `?.` évite une seconde erreur si `beforeAll` a planté avant
  // d'avoir créé un des contextes.
  test.afterAll(async () => {
    await aliceContext?.close();
    await bobContext?.close();
  });

  // ===========================================================================
  // Les tests, dans l'ordre d'exécution. Le préfixe [Alice] / [Bob] du titre
  // indique quelle fenêtre agit : on le retrouve dans le terminal et le rapport.
  //
  // `bringToFront()` en début de test : en mode visible (--headed), met la
  // fenêtre de l'utilisateur concerné au premier plan, pour que tu VOIES
  // l'alternance. Sans effet (et sans risque) en mode headless.
  // ===========================================================================

  test('1. [Alice] se connecte', async () => {
    await alicePage.bringToFront();

    await alicePage.goto('/');
    await alicePage.getByPlaceholder('Username').fill(ALICE.username);
    await alicePage.getByPlaceholder('Password').fill(ALICE.password);
    await alicePage.getByRole('button', { name: 'Login' }).click();

    await expect(alicePage).toHaveURL(/\/inventory\.html$/);
    await expect(alicePage.getByTestId('title')).toHaveText('Products');
  });

  test('2. [Bob] se connecte avec un autre compte', async () => {
    await bobPage.bringToFront();

    await bobPage.goto('/');
    await bobPage.getByPlaceholder('Username').fill(BOB.username);
    await bobPage.getByPlaceholder('Password').fill(BOB.password);
    await bobPage.getByRole('button', { name: 'Login' }).click();

    // Le compte de Bob est volontairement lent sur SauceDemo : on allonge le
    // délai de CETTE assertion uniquement (15 s au lieu des 5 s de la config),
    // plutôt que de ralentir tous les tests en changeant la config globale.
    await expect(bobPage).toHaveURL(/\/inventory\.html$/, { timeout: 15_000 });

    // Les deux sessions coexistent : la connexion de Bob n'a pas déconnecté
    // Alice (avec un seul contexte, le 2e login aurait écrasé le 1er).
    await expect(alicePage).toHaveURL(/\/inventory\.html$/);
  });

  test('3. [Alice] ajoute le sac à dos au panier', async () => {
    await alicePage.bringToFront();

    await alicePage
      .getByTestId('inventory-item')
      .filter({ hasText: PRODUCTS.backpack.name })
      .getByRole('button', { name: 'Add to cart' })
      .click();

    await expect(alicePage.getByTestId('shopping-cart-badge')).toHaveText('1');
  });

  test("4. [Bob] a un panier vide, puis ajoute deux produits", async () => {
    await bobPage.bringToFront();

    // Isolation : l'ajout d'Alice (test 3) n'apparaît pas chez Bob.
    await expect(bobPage.getByTestId('shopping-cart-badge')).toBeHidden();

    await bobPage
      .getByTestId('inventory-item')
      .filter({ hasText: PRODUCTS.bikeLight.name })
      .getByRole('button', { name: 'Add to cart' })
      .click();
    await bobPage
      .getByTestId('inventory-item')
      .filter({ hasText: PRODUCTS.onesie.name })
      .getByRole('button', { name: 'Add to cart' })
      .click();

    await expect(bobPage.getByTestId('shopping-cart-badge')).toHaveText('2');
  });

  test("5. [Alice] retrouve son panier intact malgré les ajouts de Bob", async () => {
    await alicePage.bringToFront();

    // La fenêtre d'Alice est restée sur le catalogue depuis le test 3 :
    // son panier contient toujours 1 article, pas 3.
    await expect(alicePage.getByTestId('shopping-cart-badge')).toHaveText('1');

    await alicePage.getByTestId('shopping-cart-link').click();
    await expect(alicePage.getByTestId('inventory-item-name')).toHaveText([
      PRODUCTS.backpack.name,
    ]);
  });

  test('6. [Bob] retire un produit de son panier', async () => {
    await bobPage.bringToFront();

    await bobPage.getByTestId('shopping-cart-link').click();
    await expect(bobPage.getByTestId('inventory-item-name')).toHaveText([
      PRODUCTS.bikeLight.name,
      PRODUCTS.onesie.name,
    ]);

    await bobPage
      .getByTestId('inventory-item')
      .filter({ hasText: PRODUCTS.onesie.name })
      .getByRole('button', { name: 'Remove' })
      .click();

    await expect(bobPage.getByTestId('inventory-item-name')).toHaveText([
      PRODUCTS.bikeLight.name,
    ]);
    await expect(bobPage.getByTestId('shopping-cart-badge')).toHaveText('1');
  });

  test('7. [Alice] passe sa commande', async () => {
    await alicePage.bringToFront();

    // Alice est sur son panier depuis le test 5 : on enchaîne directement.
    await alicePage.getByRole('button', { name: 'Checkout' }).click();
    await alicePage.getByPlaceholder('First Name').fill(DEFAULT_CUSTOMER.firstName);
    await alicePage.getByPlaceholder('Last Name').fill(DEFAULT_CUSTOMER.lastName);
    await alicePage.getByPlaceholder('Zip/Postal Code').fill(DEFAULT_CUSTOMER.postalCode);
    await alicePage.getByRole('button', { name: 'Continue' }).click();
    await alicePage.getByRole('button', { name: 'Finish' }).click();

    await expect(alicePage.getByTestId('complete-header')).toHaveText(
      'Thank you for your order!',
    );
  });

  test('8. [Bob] se déconnecte', async () => {
    await bobPage.bringToFront();

    await bobPage.getByRole('button', { name: 'Open Menu' }).click();
    await bobPage.getByRole('button', { name: 'Logout' }).click();

    await expect(bobPage.getByRole('button', { name: 'Login' })).toBeVisible();
  });

  test("9. [Alice] reste connectée après la déconnexion de Bob", async () => {
    await alicePage.bringToFront();

    await alicePage.getByRole('button', { name: 'Back Home' }).click();

    // Recharger la page oblige le site à relire la session (cookie) d'Alice :
    // si la déconnexion de Bob l'avait affectée, on serait renvoyé au login.
    await alicePage.reload();
    await expect(alicePage).toHaveURL(/\/inventory\.html$/);
    await expect(alicePage.getByTestId('title')).toHaveText('Products');

    // Commande terminée : le panier d'Alice a été vidé.
    await expect(alicePage.getByTestId('shopping-cart-badge')).toBeHidden();
  });
});
