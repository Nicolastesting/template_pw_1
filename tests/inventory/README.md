# `tests/inventory/` — le catalogue produits

> [⬆ README principal](../../README.md) · [⬅ `tests/`](../README.md) · Page Objects concernés : [`InventoryPage`](../../pages/InventoryPage.ts), [`HeaderComponent`](../../pages/components/HeaderComponent.ts), [`LoginPage`](../../pages/LoginPage.ts)

**Rôle :** vérifier le catalogue : la liste des produits, les tris, l'ajout et le retrait au panier depuis le catalogue, et la fiche détaillée d'un produit.

## Où tu es dans l'architecture POM

```text
  tests/               QUOI : scénario métier + vérifications (expect)   ◀── tu es ici (tests/inventory/)
    │ demande { loginPage, inventoryPage... }
    ▼
  fixtures/            crée les Page Objects et les injecte dans le test
    │
    ▼
  pages/               COMMENT : locators + actions sur l'interface
  pages/components/    blocs communs à plusieurs pages (en-tête...)
    │
    ▼
  Playwright (page)    pilote le navigateur

  test-data/           DONNÉES : lues par les tests, passées aux actions
```

## Ce qui est testé : `inventory.spec.ts`

| Test | Ce qu'il vérifie |
| --- | --- |
| affiche tous les produits du catalogue `@smoke` | 6 cartes produit, noms triés de A à Z par défaut |
| trie les produits par nom de Z à A | l'ordre des noms après le tri |
| trie les produits par prix croissant | l'ordre des prix après le tri |
| ajouter puis retirer un produit met à jour le panier | la pastille du panier : absente, puis « 1 », puis absente |
| ouvre la fiche détaillée d'un produit | l'URL, le nom et le prix de la fiche, puis le retour au catalogue |

Chaque test commence connecté : la connexion est faite dans le `beforeEach`.

## Notions Playwright illustrées

- **Assertions sur une liste** : `toHaveCount(6)`, et `toHaveText([...])` qui vérifie le contenu **et l'ordre** de tous les éléments.
- **`selectOption`** : choisir une valeur dans un `<select>` (rôle ARIA `combobox`).
- **Locators paresseux** : un locator ne cherche l'élément qu'au moment de l'action ou de l'assertion, on peut donc le déclarer à l'avance dans une constante.
- **Chaînage + `filter({ hasText })`** : il y a 6 boutons « Add to cart » sur la page. Le chaînage cible celui de la bonne carte :

```text
page.getByTestId('inventory-item')                 → les 6 cartes produit
    .filter({ hasText: 'Sauce Labs Backpack' })    → 1 seule carte : celle du sac à dos
    .getByRole('button', { name: 'Add to cart' })  → LE bouton « Add to cart » de cette carte
```

## Vers le POM : ce qui part où

```text
inventory.spec.ts
├── connexion du beforeEach              ──▶ LoginPage.login()               étape 1
├── pastille du panier                   ──▶ HeaderComponent.cartBadge       étape 2
├── cartes, noms et prix des produits    ──▶ InventoryPage (locators)        étape 3
├── menu de tri                          ──▶ InventoryPage.sortBy()          étape 3
├── bouton Add to cart d'une carte       ──▶ InventoryPage.addToCart()       étape 3
├── bouton Remove d'une carte            ──▶ InventoryPage.removeFromCart()  étape 3
└── lien vers la fiche produit           ──▶ ProductDetailsPage              bonus A (sans squelette)
```

## À quoi ressemblera le test

```ts
test.beforeEach(async ({ loginPage }) => {
  await loginPage.goto();
  await loginPage.login(USERS.standard.username, USERS.standard.password);
});

test('ajouter puis retirer un produit met à jour le panier', async ({ inventoryPage }) => {
  await expect(inventoryPage.header.cartBadge).toBeHidden();

  await inventoryPage.addToCart(PRODUCTS.backpack.name);
  await expect(inventoryPage.header.cartBadge).toHaveText('1');

  await inventoryPage.removeFromCart(PRODUCTS.backpack.name);
  await expect(inventoryPage.header.cartBadge).toBeHidden();
});

test('trie les produits par nom de Z à A', async ({ inventoryPage }) => {
  await inventoryPage.sortBy('za'); // type union : 'az' | 'za' | 'lohi' | 'hilo'
  await expect(inventoryPage.productNames).toHaveText(expectedNames);
});
```

- `loginPage` (dans le `beforeEach`) et `inventoryPage` (dans le test) pilotent **le même onglet** : la connexion mène au catalogue, que `inventoryPage` manipule ensuite.
- Les noms des locators (`productNames`...) sont libres : c'est toi qui les choisis dans `InventoryPage`.
- La fiche produit n'a pas de squelette : créer `ProductDetailsPage` (fichier, classe et fixture) sans aide, c'est le **bonus A**.

## Lancer

| Commande | Lance |
| --- | --- |
| `npm test -- tests/inventory` | les tests de ce dossier |
| `npm test -- tests/inventory --headed` | les mêmes, navigateur visible |
