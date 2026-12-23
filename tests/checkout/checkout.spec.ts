/**
 * =============================================================================
 * tests/checkout/checkout.spec.ts — Tunnel de commande
 * -----------------------------------------------------------------------------
 * ⚙️ VERSION PROCÉDURALE (point de départ) — voir README, étape 5.
 *
 *   Ce qui partira dans les Page Objects :
 *     - connexion, ajout au panier, ouverture du panier → pages déjà migrées
 *     - formulaire client     → CheckoutInformationPage
 *     - récapitulatif/montants → CheckoutOverviewPage
 *     - confirmation          → CheckoutCompletePage
 *
 * Notions Playwright illustrées ici :
 *   - `test.step()` : découpe un long scénario en étapes nommées, visibles
 *     dans le rapport HTML et dans la trace (très utile pour lire un échec) ;
 *   - lecture d'une valeur (`innerText()`) pour faire un calcul, quand une
 *     assertion directe ne suffit pas.
 * =============================================================================
 */
import { test, expect } from '@fixtures';
import { DEFAULT_CUSTOMER } from '@data/customers';
import { PRODUCTS, formatPrice } from '@data/products';
import { USERS } from '@data/users';

/**
 * Extrait le montant d'un libellé : "Item total: $79.98" → 79.98.
 * (Dans la version POM, ce genre de logique ira dans CheckoutOverviewPage.)
 */
function parseAmount(label: string): number {
  return Number(label.replace(/[^0-9.]/g, ''));
}

test.describe('Checkout', () => {
  test.beforeEach(async ({ page }) => {
    // Connexion.
    await page.goto('/');
    await page.getByPlaceholder('Username').fill(USERS.standard.username);
    await page.getByPlaceholder('Password').fill(USERS.standard.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page).toHaveURL(/\/inventory\.html$/);

    // Un produit dans le panier : prérequis commun à tous les tests du fichier.
    await page
      .getByTestId('inventory-item')
      .filter({ hasText: PRODUCTS.backpack.name })
      .getByRole('button', { name: 'Add to cart' })
      .click();
  });

  test("parcours d'achat complet", { tag: '@smoke' }, async ({ page }) => {
    await test.step('Ouvrir le panier et lancer la commande', async () => {
      await page.getByTestId('shopping-cart-link').click();
      await page.getByRole('button', { name: 'Checkout' }).click();
      await expect(page.getByTestId('title')).toHaveText('Checkout: Your Information');
    });

    await test.step('Renseigner les informations client', async () => {
      await page.getByPlaceholder('First Name').fill(DEFAULT_CUSTOMER.firstName);
      await page.getByPlaceholder('Last Name').fill(DEFAULT_CUSTOMER.lastName);
      await page.getByPlaceholder('Zip/Postal Code').fill(DEFAULT_CUSTOMER.postalCode);
      await page.getByRole('button', { name: 'Continue' }).click();
    });

    await test.step('Vérifier le récapitulatif puis valider', async () => {
      await expect(page.getByTestId('title')).toHaveText('Checkout: Overview');
      await expect(page.getByTestId('inventory-item-name')).toHaveText([PRODUCTS.backpack.name]);
      await page.getByRole('button', { name: 'Finish' }).click();
    });

    await test.step('Vérifier la confirmation de commande', async () => {
      await expect(page).toHaveURL(/\/checkout-complete\.html$/);
      await expect(page.getByTestId('complete-header')).toHaveText('Thank you for your order!');
    });
  });

  test('le total correspond au sous-total plus les taxes', async ({ page }) => {
    // Un deuxième produit pour rendre le calcul plus intéressant.
    await page
      .getByTestId('inventory-item')
      .filter({ hasText: PRODUCTS.fleeceJacket.name })
      .getByRole('button', { name: 'Add to cart' })
      .click();

    // Aller jusqu'au récapitulatif.
    await page.getByTestId('shopping-cart-link').click();
    await page.getByRole('button', { name: 'Checkout' }).click();
    await page.getByPlaceholder('First Name').fill(DEFAULT_CUSTOMER.firstName);
    await page.getByPlaceholder('Last Name').fill(DEFAULT_CUSTOMER.lastName);
    await page.getByPlaceholder('Zip/Postal Code').fill(DEFAULT_CUSTOMER.postalCode);
    await page.getByRole('button', { name: 'Continue' }).click();

    // 1. Le sous-total = somme des prix de nos données de test.
    //    Assertion web-first classique, sur le texte complet attendu.
    const expectedSubtotal = PRODUCTS.backpack.price + PRODUCTS.fleeceJacket.price;
    await expect(page.getByTestId('subtotal-label')).toHaveText(
      `Item total: ${formatPrice(expectedSubtotal)}`,
    );

    // 2. Total = sous-total + taxes. Le montant des taxes est calculé par le
    //    site : on le LIT, puis on vérifie l'arithmétique.
    //    `innerText()` lit le texte à l'instant T (pas de réessai automatique) :
    //    c'est sans risque ici car l'assertion précédente a déjà attendu que
    //    la page soit chargée.
    const tax = parseAmount(await page.getByTestId('tax-label').innerText());
    const total = parseAmount(await page.getByTestId('total-label').innerText());

    // toBeCloseTo : comparaison de décimaux en tolérant les arrondis
    // (en JS, 0.1 + 0.2 = 0.30000000000000004). Le 2 = précision à 2 décimales.
    expect(total).toBeCloseTo(expectedSubtotal + tax, 2);
  });

  test('le prénom est obligatoire', async ({ page }) => {
    await page.getByTestId('shopping-cart-link').click();
    await page.getByRole('button', { name: 'Checkout' }).click();

    // On remplit tout SAUF le prénom.
    await page.getByPlaceholder('Last Name').fill(DEFAULT_CUSTOMER.lastName);
    await page.getByPlaceholder('Zip/Postal Code').fill(DEFAULT_CUSTOMER.postalCode);
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.getByTestId('error')).toHaveText('Error: First Name is required');
    // On n'a pas avancé à l'étape suivante.
    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
  });
});
