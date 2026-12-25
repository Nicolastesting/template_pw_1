/**
 * =============================================================================
 * tests/multi-user/simple-two-users.spec.ts — Version MINIMALE, pour comprendre
 * -----------------------------------------------------------------------------
 * But : avoir quelque chose de simple qui marche, tout dans ce fichier.
 *   - identifiants en clair (à passer en variables d'environnement plus tard) ;
 *   - aucun import du template (ni fixtures, ni test-data) : copiable tel quel ;
 *   - sélecteurs CSS simples sur l'attribut data-test.
 *
 * Deux briques, de la plus simple à la plus avancée :
 *   BRIQUE 1 : UN seul test qui ouvre deux contextes et connecte A et B.
 *   BRIQUE 2 : la même chose découpée en PLUSIEURS tests qui alternent A / B.
 *
 * Pour regarder (navigateur visible), une brique à la fois :
 *   npx playwright test tests/multi-user/simple-two-users.spec.ts -g "brique 1" --headed
 *   npx playwright test tests/multi-user/simple-two-users.spec.ts -g "brique 2" --headed
 * Ajoute `$env:SLOWMO=800;` devant la commande pour voir au ralenti.
 * =============================================================================
 */
import { test, expect, type Page } from '@playwright/test';

// --- Données en clair (temporaire) ------------------------------------------
const URL = 'https://www.saucedemo.com/';

const USER_A_LOGIN = 'standard_user';
const USER_A_PASSWORD = 'secret_sauce';

const USER_B_LOGIN = 'visual_user';
const USER_B_PASSWORD = 'secret_sauce';

// =============================================================================
// BRIQUE 1 : deux contextes, deux logins, dans UN seul test
// =============================================================================
//
// `browser` = le navigateur (Chromium) lancé par Playwright.
// Dans un navigateur, on peut ouvrir plusieurs CONTEXTES : chacun est comme une
// fenêtre de navigation privée, avec ses propres cookies. Deux contextes =
// deux sessions séparées = deux utilisateurs connectés en même temps.
//
// Remarque : on ne demande PAS `page` dans les paramètres du test (la fenêtre
// fournie par défaut), on crée nos deux fenêtres nous-mêmes.
test('brique 1 : A et B se connectent chacun dans son contexte', async ({ browser }) => {
  // 1. Création des deux contextes, et d'une page (onglet) dans chacun.
  const contextA = await browser.newContext();
  const pageA = await contextA.newPage();

  const contextB = await browser.newContext();
  const pageB = await contextB.newPage();

  // 2. Connexion de A dans SA page.
  await pageA.goto(URL);
  await pageA.locator('[data-test="username"]').fill(USER_A_LOGIN);
  await pageA.locator('[data-test="password"]').fill(USER_A_PASSWORD);
  await pageA.locator('[data-test="login-button"]').click();

  // 3. Connexion de B dans SA page. C'est exactement le même code : seule la
  //    page (pageB au lieu de pageA) et les identifiants changent.
  await pageB.goto(URL);
  await pageB.locator('[data-test="username"]').fill(USER_B_LOGIN);
  await pageB.locator('[data-test="password"]').fill(USER_B_PASSWORD);
  await pageB.locator('[data-test="login-button"]').click();

  // 4. Vérification : les DEUX sont connectés en même temps.
  //    Avec un seul contexte, la connexion de B aurait remplacé celle de A
  //    (même cookie de session) : c'est tout l'intérêt des deux contextes.
  await expect(pageA).toHaveURL(/inventory\.html/);
  await expect(pageB).toHaveURL(/inventory\.html/);

  // 5. Fermeture des deux contextes (= des deux fenêtres).
  //    Si le test plante avant, Playwright les fermera quand même avec le
  //    navigateur, à la fin de l'exécution.
  await contextA.close();
  await contextB.close();
});

// =============================================================================
// BRIQUE 2 : les mêmes deux utilisateurs, mais en PLUSIEURS tests alternés
// =============================================================================
//
// Problème : chaque test est normalement indépendant. Si on crée pageA dans un
// test, elle n'existe plus dans le test suivant.
// Solution, en 3 points :
//   a) déclarer pageA et pageB AU-DESSUS des tests (variables `let`), pour que
//      tous les tests du bloc puissent s'en servir ;
//   b) les créer UNE fois dans `beforeAll` (exécuté avant le 1er test du bloc)
//      et les fermer dans `afterAll` (exécuté après le dernier) ;
//   c) mode `serial` : les tests du bloc s'exécutent dans l'ordre où ils sont
//      écrits, l'un après l'autre. Si l'un échoue, les suivants sont sautés.
test.describe('brique 2 : tests alternés entre A et B', () => {
  // c) Exécution dans l'ordre, l'un après l'autre.
  test.describe.configure({ mode: 'serial' });

  // a) Les deux pages, partagées par tous les tests du bloc.
  let pageA: Page;
  let pageB: Page;

  // b) Ouverture des deux contextes, une seule fois pour tout le bloc.
  test.beforeAll(async ({ browser }) => {
    const contextA = await browser.newContext();
    pageA = await contextA.newPage();

    const contextB = await browser.newContext();
    pageB = await contextB.newPage();
  });

  // b) Fermeture après le dernier test. `pageA.context()` retrouve le contexte
  //    de la page. Le `?.` évite une erreur si beforeAll a planté avant de
  //    créer la page.
  test.afterAll(async () => {
    await pageA?.context().close();
    await pageB?.context().close();
  });

  // Les tests, dans l'ordre d'exécution : A, B, A, B, A.
  // `bringToFront()` sert uniquement en mode visible (--headed) : il met la
  // fenêtre de l'utilisateur qui agit au premier plan, pour voir l'alternance.

  test('A1 - user A se connecte', async () => {
    await pageA.bringToFront();

    await pageA.goto(URL);
    await pageA.locator('[data-test="username"]').fill(USER_A_LOGIN);
    await pageA.locator('[data-test="password"]').fill(USER_A_PASSWORD);
    await pageA.locator('[data-test="login-button"]').click();

    await expect(pageA).toHaveURL(/inventory\.html/);
  });

  test('B1 - user B se connecte', async () => {
    await pageB.bringToFront();

    await pageB.goto(URL);
    await pageB.locator('[data-test="username"]').fill(USER_B_LOGIN);
    await pageB.locator('[data-test="password"]').fill(USER_B_PASSWORD);
    await pageB.locator('[data-test="login-button"]').click();

    await expect(pageB).toHaveURL(/inventory\.html/);
  });

  test('A2 - user A ajoute 1 produit au panier', async () => {
    await pageA.bringToFront();

    // pageA est toujours connectée : elle a gardé son état depuis le test A1.
    await pageA.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();

    await expect(pageA.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');
  });

  test('B2 - user B ajoute 2 produits au panier', async () => {
    await pageB.bringToFront();

    await pageB.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
    await pageB.locator('[data-test="add-to-cart-sauce-labs-onesie"]').click();

    // 2 et pas 3 : le produit ajouté par A n'est pas dans le panier de B.
    await expect(pageB.locator('[data-test="shopping-cart-badge"]')).toHaveText('2');
  });

  test('A3 - user A a toujours 1 seul produit', async () => {
    await pageA.bringToFront();

    // Les ajouts de B n'ont rien changé chez A : chaque contexte a ses données.
    await expect(pageA.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');
  });
});
