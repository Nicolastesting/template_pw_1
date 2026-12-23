/**
 * =============================================================================
 * tests/cart/cart.spec.ts — Panier
 * -----------------------------------------------------------------------------
 * ⚙️ VERSION PROCÉDURALE (point de départ) — voir README, étape 4.
 *
 *   Ce qui partira dans les Page Objects :
 *     - la connexion du beforeEach      → LoginPage.login()
 *     - l'ajout de produits             → InventoryPage.addToCart()
 *     - l'ouverture du panier           → HeaderComponent.openCart()
 *     - le contenu et les actions du panier → CartPage
 *
 * Notion illustrée ici : l'ISOLATION des tests.
 *   SauceDemo stocke le panier dans le navigateur (localStorage). Comme chaque
 *   test reçoit un contexte de navigateur neuf, chaque test commence avec un
 *   panier vide, quel que soit l'ordre d'exécution. Un test ne doit jamais
 *   compter sur ce qu'un autre test a fait avant lui.
 * =============================================================================
 */
import { test, expect } from '@fixtures';
import { PRODUCTS } from '@data/products';
import { USERS } from '@data/users';

test.describe('Panier', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByPlaceholder('Username').fill(USERS.standard.username);
    await page.getByPlaceholder('Password').fill(USERS.standard.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page).toHaveURL(/\/inventory\.html$/);
  });

  test('les produits ajoutés apparaissent dans le panier', async ({ page }) => {
    // Ajout de deux produits depuis le catalogue.
    await page
      .getByTestId('inventory-item')
      .filter({ hasText: PRODUCTS.backpack.name })
      .getByRole('button', { name: 'Add to cart' })
      .click();
    await page
      .getByTestId('inventory-item')
      .filter({ hasText: PRODUCTS.bikeLight.name })
      .getByRole('button', { name: 'Add to cart' })
      .click();

    // Ouverture du panier via l'icône de l'en-tête.
    // Pourquoi getByTestId ici plutôt que getByRole ? Le nom accessible de ce
    // bouton change selon le contenu du panier ("Cart, empty", puis un libellé
    // avec le nombre d'articles) : le data-test, lui, reste fixe.
    await page.getByTestId('shopping-cart-link').click();

    await expect(page).toHaveURL(/\/cart\.html$/);
    await expect(page.getByTestId('title')).toHaveText('Your Cart');
    // Les articles apparaissent dans l'ordre d'ajout.
    await expect(page.getByTestId('inventory-item-name')).toHaveText([
      PRODUCTS.backpack.name,
      PRODUCTS.bikeLight.name,
    ]);
  });

  test('retirer un produit depuis le panier', async ({ page }) => {
    await page
      .getByTestId('inventory-item')
      .filter({ hasText: PRODUCTS.backpack.name })
      .getByRole('button', { name: 'Add to cart' })
      .click();
    await page.getByTestId('shopping-cart-link').click();

    // Clic sur "Remove" dans la ligne du produit concerné.
    await page
      .getByTestId('inventory-item')
      .filter({ hasText: PRODUCTS.backpack.name })
      .getByRole('button', { name: 'Remove' })
      .click();

    // Le panier est vide : plus aucune ligne, plus de pastille.
    await expect(page.getByTestId('inventory-item')).toHaveCount(0);
    await expect(page.getByTestId('shopping-cart-badge')).toBeHidden();
  });

  test('"Continue Shopping" ramène au catalogue', async ({ page }) => {
    await page.getByTestId('shopping-cart-link').click();
    await expect(page).toHaveURL(/\/cart\.html$/);

    await page.getByRole('button', { name: 'Continue Shopping' }).click();

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(page.getByTestId('title')).toHaveText('Products');
  });
});
