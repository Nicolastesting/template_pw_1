# `pages/components/` — les composants réutilisables

> [⬆ README principal](../../README.md) · Dossiers liés : [`pages/`](../README.md) · [`fixtures/`](../../fixtures/README.md) · [`tests/`](../../tests/README.md)

**Rôle :** représenter un **bloc d'interface présent sur plusieurs écrans** : un en-tête, un menu, une modale, une carte produit... On l'écrit une fois ici, et chaque page qui l'affiche le **possède**. C'est la composition.

## Où tu es dans l'architecture POM

```text
  tests/               QUOI : scénario métier + vérifications (expect)
    │ demande { loginPage, inventoryPage... }
    ▼
  fixtures/            crée les Page Objects et les injecte dans le test
    │
    ▼
  pages/               COMMENT : locators + actions sur l'interface
  pages/components/    blocs communs à plusieurs pages (en-tête...)   ◀── tu es ici
    │
    ▼
  Playwright (page)    pilote le navigateur

  test-data/           DONNÉES : lues par les tests, passées aux actions
```

Un composant fait partie de la couche « COMMENT », comme les pages. La différence : il n'est jamais fourni directement aux tests, il est toujours atteint **à travers une page** (`inventoryPage.header`).

## Contenu du dossier

| Fichier | Bloc représenté | Présent sur | État | Étape |
| --- | --- | --- | --- | --- |
| `HeaderComponent.ts` | en-tête : menu burger, bouton Logout, icône du panier et sa pastille | tous les écrans après connexion | 🚧 squelette | 2 |

## Illustration : un écran = une page + des composants

```text
 InventoryPage (/inventory.html)
 ┌────────────────────────────────────────────────────────────┐
 │ [menu]                   Swag Labs            [panier (2)] │  ◀── HeaderComponent (le même bloc
 │    └─ Logout                                               │      sur CartPage, le checkout...)
 ├────────────────────────────────────────────────────────────┤
 │ Products                              [Name (A to Z) v]    │  ◀── propre à InventoryPage
 │                                                            │
 │ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐         │
 │ │ Backpack     │ │ Bike Light   │ │ Bolt T-Shirt │         │  ◀── propre à InventoryPage
 │ │ $29.99 [Add] │ │ $9.99  [Add] │ │ $15.99 [Add] │         │
 │ └──────────────┘ └──────────────┘ └──────────────┘         │
 └────────────────────────────────────────────────────────────┘
```

Sans composant, les locators de l'en-tête seraient recopiés dans `InventoryPage`, `CartPage`, les pages du checkout... Avec `HeaderComponent`, ils sont écrits une fois, et chaque page s'en sert.

## Composition contre héritage

```text
InventoryPage ──extends──▶ BasePage          une InventoryPage EST une page    (héritage)
InventoryPage ──header───▶ HeaderComponent   une InventoryPage A UN en-tête    (composition)
CartPage      ──header───▶ HeaderComponent   la même classe, réutilisée
```

Dans le code (l'exemple vient du commentaire de `HeaderComponent.ts`) :

```ts
// La page crée son composant avec le même `page` : les deux pilotent le même onglet
export class InventoryPage extends BasePage {
  readonly header: HeaderComponent;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
  }
}
```

```ts
// Le test passe par la page, puis par son composant
await inventoryPage.header.openCart();
await expect(inventoryPage.header.cartBadge).toHaveText('2');
```

## Composant ou page ?

| | Page | Composant |
| --- | --- | --- |
| A sa propre URL | oui (`path`, `goto()`) | non |
| Hérite de `BasePage` | oui | **non** |
| Apparaît sur | un écran | plusieurs écrans |
| Fourni aux tests par | une fixture (`inventoryPage`) | la page qui le possède (`inventoryPage.header`) |
| Exemple | `CartPage` | `HeaderComponent` |

## Quand créer un composant ?

- Un bloc apparaît sur **au moins deux écrans**, et tes tests s'en servent sur chacun : c'est le bon moment.
- Ne factorise pas trop tôt : commence dans la page, et extrais quand la duplication devient gênante.
- Candidat suivant : un `ProductCardComponent` pour la carte produit, qui existe dans le catalogue **et** dans le panier (même attribut `data-test="inventory-item"`, voir le commentaire de `CartPage.ts`).

### Pour aller plus loin : un composant limité à une zone

Le constructeur d'un composant peut recevoir un `Locator` « racine » au lieu de `page`. Ses locators sont alors cherchés **à l'intérieur** de cette zone uniquement. C'est idéal pour un bloc répété, comme les 6 cartes produit :

```ts
export class ProductCardComponent {
  readonly addButton: Locator;

  // `root` = UNE carte précise, pas toute la page
  constructor(readonly root: Locator) {
    this.addButton = root.getByRole('button', { name: 'Add to cart' });
  }
}
```

```ts
// Dans la page : une méthode qui renvoie le composant d'une carte, à partir du nom du produit
card(name: string): ProductCardComponent {
  return new ProductCardComponent(this.page.getByTestId('inventory-item').filter({ hasText: name }));
}

// Dans le test
await inventoryPage.card(PRODUCTS.backpack.name).addButton.click();
```
