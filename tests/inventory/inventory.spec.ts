/**
 * =============================================================================
 * tests/inventory/inventory.spec.ts — Catalogue produits
 * -----------------------------------------------------------------------------
 * ⚙️ VERSION PROCÉDURALE (point de départ) — voir README, étape 3.
 *
 *   Ce qui partira dans les Page Objects :
 *     - la connexion du beforeEach          → LoginPage.login()
 *     - liste, tri, ajout/retrait au panier → InventoryPage
 *     - la pastille du panier               → HeaderComponent
 *     - la fiche produit                    → ProductDetailsPage (étape bonus,
 *                                             à créer toi-même de A à Z)
 *
 * Notions Playwright illustrées ici :
 *   - `toHaveCount` / `toHaveText([...])` : assertions sur une LISTE
 *     d'éléments (nombre, contenu et ordre), elles aussi web-first ;
 *   - `selectOption` : choisir une valeur dans un <select> ;
 *   - chaînage + `filter({ hasText })` : cibler un bouton À L'INTÉRIEUR d'une
 *     carte produit précise (il y a 6 boutons "Add to cart" sur la page !).
 * =============================================================================
 */
import { test, expect } from '@fixtures';
import { ALL_PRODUCTS, PRODUCTS, formatPrice } from '@data/products';
import { USERS } from '@data/users';

test.describe('Catalogue produits', () => {
  test.beforeEach(async ({ page }) => {
    // Connexion avant chaque test (dupliquée dans chaque fichier pour l'instant).
    await page.goto('/');
    await page.getByPlaceholder('Username').fill(USERS.standard.username);
    await page.getByPlaceholder('Password').fill(USERS.standard.password);
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page).toHaveURL(/\/inventory\.html$/);
  });

  test('affiche tous les produits du catalogue', { tag: '@smoke' }, async ({ page }) => {
    // Un locator peut correspondre à PLUSIEURS éléments : ici les 6 cartes.
    await expect(page.getByTestId('inventory-item')).toHaveCount(ALL_PRODUCTS.length);

    // Par défaut, la liste est triée par nom de A à Z.
    // `map()` crée un NOUVEAU tableau : `sort()`, qui trie "sur place", ne
    // modifie donc pas ALL_PRODUCTS.
    const expectedNames = ALL_PRODUCTS.map((product) => product.name).sort();
    await expect(page.getByTestId('inventory-item-name')).toHaveText(expectedNames);
  });

  test('trie les produits par nom de Z à A', async ({ page }) => {
    // Le menu de tri est un <select> : son rôle ARIA est "combobox", et son nom
    // accessible "Sort products". On choisit l'option par son libellé visible.
    await page
      .getByRole('combobox', { name: 'Sort products' })
      .selectOption({ label: 'Name (Z to A)' });

    const expectedNames = ALL_PRODUCTS.map((product) => product.name)
      .sort()
      .reverse();
    await expect(page.getByTestId('inventory-item-name')).toHaveText(expectedNames);
  });

  test('trie les produits par prix croissant', async ({ page }) => {
    await page
      .getByRole('combobox', { name: 'Sort products' })
      .selectOption({ label: 'Price (low to high)' });

    // Prix attendus, triés numériquement puis formatés comme sur la page ("$7.99").
    const expectedPrices = ALL_PRODUCTS.map((product) => product.price)
      .sort((a, b) => a - b)
      .map(formatPrice);
    await expect(page.getByTestId('inventory-item-price')).toHaveText(expectedPrices);
  });

  test('ajouter puis retirer un produit met à jour le panier', async ({ page }) => {
    // On stocke les locators dans des constantes pour les réutiliser.
    // Un locator est "paresseux" : il ne cherche l'élément qu'au moment de
    // l'action ou de l'assertion, on peut donc le déclarer à l'avance.
    const backpackCard = page
      .getByTestId('inventory-item')
      .filter({ hasText: PRODUCTS.backpack.name });
    const cartBadge = page.getByTestId('shopping-cart-badge');

    // Panier vide : la pastille n'est pas affichée.
    await expect(cartBadge).toBeHidden();

    await backpackCard.getByRole('button', { name: 'Add to cart' }).click();
    await expect(cartBadge).toHaveText('1');

    // Une fois ajouté, le bouton de CETTE carte devient "Remove".
    await backpackCard.getByRole('button', { name: 'Remove' }).click();
    await expect(cartBadge).toBeHidden();
  });

  test("ouvre la fiche détaillée d'un produit", async ({ page }) => {
    const product = PRODUCTS.fleeceJacket;

    // `exact: true` : le texte doit correspondre entièrement (pas une sous-chaîne).
    await page.getByText(product.name, { exact: true }).click();

    await expect(page).toHaveURL(/\/inventory-item\.html\?id=\d+$/);
    await expect(page.getByTestId('inventory-item-name')).toHaveText(product.name);
    await expect(page.getByTestId('inventory-item-price')).toHaveText(formatPrice(product.price));

    // Retour au catalogue.
    await page.getByRole('button', { name: 'Back to products' }).click();
    await expect(page).toHaveURL(/\/inventory\.html$/);
  });
});
