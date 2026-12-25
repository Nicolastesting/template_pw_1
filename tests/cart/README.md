# `tests/cart/` — le panier

> [⬆ README principal](../../README.md) · [⬅ `tests/`](../README.md) · Page Objects concernés : [`CartPage`](../../pages/CartPage.ts), [`InventoryPage`](../../pages/InventoryPage.ts), [`HeaderComponent`](../../pages/components/HeaderComponent.ts)

**Rôle :** vérifier le panier : les produits ajoutés y apparaissent, on peut en retirer, et « Continue Shopping » ramène au catalogue.

## Où tu es dans l'architecture POM

```text
  tests/               QUOI : scénario métier + vérifications (expect)   ◀── tu es ici (tests/cart/)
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

## Ce qui est testé : `cart.spec.ts`

| Test | Ce qu'il vérifie |
| --- | --- |
| les produits ajoutés apparaissent dans le panier | URL `/cart.html`, titre « Your Cart », les 2 produits dans l'ordre d'ajout |
| retirer un produit depuis le panier | plus aucune ligne dans le panier, plus de pastille |
| "Continue Shopping" ramène au catalogue | retour sur `/inventory.html`, titre « Products » |

Chaque test commence connecté : la connexion est faite dans le `beforeEach`.

## Notion illustrée : l'isolation des tests

SauceDemo garde le panier dans le navigateur (`localStorage`). Comme chaque test reçoit un **contexte neuf**, chaque test commence avec un panier vide, quel que soit l'ordre d'exécution :

```text
test 1    contexte neuf → panier vide → ajoute 2 produits  → vérifie   ✔
test 2    contexte neuf → panier vide → ajoute 1, retire 1 → vérifie   ✔   ne voit rien du test 1
test 3    contexte neuf → panier vide → Continue Shopping  → vérifie   ✔
```

Les trois tests peuvent même tourner en même temps, sur des workers différents. Un test ne doit jamais compter sur ce qu'un autre a fait avant lui.

> **Pourquoi `getByTestId('shopping-cart-link')` pour l'icône du panier ?** Son nom accessible change selon le contenu du panier (« Cart, empty », puis un libellé avec le nombre d'articles). L'attribut `data-test`, lui, reste fixe.

## Vers le POM : ce qui part où

```text
cart.spec.ts
├── connexion du beforeEach              ──▶ LoginPage.login()               étape 1
├── ajout depuis le catalogue            ──▶ InventoryPage.addToCart()       étape 3
├── icône du panier                      ──▶ HeaderComponent.openCart()      étape 2
├── titre, lignes et noms des articles   ──▶ CartPage (locators)             étape 4
├── bouton Remove d'une ligne            ──▶ CartPage.removeItem()           étape 4
└── bouton Continue Shopping             ──▶ CartPage.continueShopping()     étape 4
```

## À quoi ressemblera le test

C'est l'étape où un test **enchaîne plusieurs Page Objects** :

```ts
test('les produits ajoutés apparaissent dans le panier', async ({ inventoryPage, cartPage }) => {
  await inventoryPage.addToCart(PRODUCTS.backpack.name);
  await inventoryPage.addToCart(PRODUCTS.bikeLight.name);
  await inventoryPage.header.openCart();

  await expect(cartPage.itemNames).toHaveText([PRODUCTS.backpack.name, PRODUCTS.bikeLight.name]);
});
```

`inventoryPage` et `cartPage` pilotent **le même onglet** : la première ajoute les produits et ouvre le panier, la seconde lit l'écran qui vient de s'afficher. Le nom `itemNames` est libre : c'est toi qui le choisis dans `CartPage`.

## Lancer

| Commande | Lance |
| --- | --- |
| `npm test -- tests/cart` | les tests de ce dossier |
| `npm test -- tests/cart --headed` | les mêmes, navigateur visible |
