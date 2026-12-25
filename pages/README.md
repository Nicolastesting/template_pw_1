# `pages/` — les Page Objects

> [⬆ README principal](../README.md) · Dossiers liés : [`pages/components/`](components/README.md) · [`fixtures/`](../fixtures/README.md) · [`tests/`](../tests/README.md) · [`test-data/`](../test-data/README.md)

**Rôle :** une classe par écran de l'application. Chaque classe sait **où** sont les éléments de son écran (les *locators*) et **comment** l'utilisateur s'en sert (les *actions*). Les tests n'ont plus qu'à raconter le scénario et à vérifier le résultat.

## Où tu es dans l'architecture POM

```text
  tests/               QUOI : scénario métier + vérifications (expect)
    │ demande { loginPage, inventoryPage... }
    ▼
  fixtures/            crée les Page Objects et les injecte dans le test
    │
    ▼
  pages/               COMMENT : locators + actions sur l'interface   ◀── tu es ici
  pages/components/    blocs communs à plusieurs pages (en-tête...)
    │
    ▼
  Playwright (page)    pilote le navigateur

  test-data/           DONNÉES : lues par les tests, passées aux actions
```

`pages/` est la **seule couche qui connaît l'interface** : sélecteurs, libellés des boutons, structure HTML. Si SauceDemo renomme un bouton, on corrige le Page Object concerné, une seule fois, et tous les tests qui s'en servent sont réparés.

## Contenu du dossier

| Fichier | Écran | `path` | État | Étape | Test à migrer |
| --- | --- | --- | --- | --- | --- |
| `BasePage.ts` | classe mère de toutes les pages | — | ✅ complète | — | — |
| `LoginPage.ts` | connexion | `/` | 🚧 squelette | 1 | `tests/auth/login.spec.ts` |
| `components/HeaderComponent.ts` | en-tête commun | — | 🚧 squelette | 2 | `login.spec.ts` (déconnexion), `inventory.spec.ts` (pastille) |
| `InventoryPage.ts` | catalogue | `/inventory.html` | 🚧 squelette | 3 | `tests/inventory/inventory.spec.ts` |
| `CartPage.ts` | panier | `/cart.html` | 🚧 squelette | 4 | `tests/cart/cart.spec.ts` |
| `CheckoutInformationPage.ts` | checkout 1/3 : informations client | `/checkout-step-one.html` | 🚧 squelette | 5 | `tests/checkout/checkout.spec.ts` |
| `CheckoutOverviewPage.ts` | checkout 2/3 : récapitulatif | `/checkout-step-two.html` | 🚧 squelette | 5 | `tests/checkout/checkout.spec.ts` |
| `CheckoutCompletePage.ts` | checkout 3/3 : confirmation | `/checkout-complete.html` | 🚧 squelette | 5 | `tests/checkout/checkout.spec.ts` |

Le commentaire `🎯 ÉTAPE n` en tête de chaque squelette détaille quoi faire. Les numéros d'étape renvoient à la [feuille de route](../README.md#feuille-de-route--migrer-vers-le-pom).

## Un écran = une classe

Le parcours d'achat de SauceDemo, avec le Page Object de chaque écran, son URL et les actions que suggèrent les squelettes :

```text
LoginPage                  /                         login()
   │
   ▼
InventoryPage              /inventory.html           sortBy(), addToCart(), removeFromCart()
   │  header.openCart()
   ▼
CartPage                   /cart.html                removeItem(), continueShopping(), checkout()
   │
   ▼
CheckoutInformationPage    /checkout-step-one.html   fillInformation(), continue()
   │
   ▼
CheckoutOverviewPage       /checkout-step-two.html   getAmounts(), finish()
   │
   ▼
CheckoutCompletePage       /checkout-complete.html   backHome()  → retour à InventoryPage
```

C'est toi qui écris ces méthodes. L'en-tête (`HeaderComponent`) est affiché sur tous ces écrans, sauf la page de connexion.

## Héritage et composition

Les pages sont reliées entre elles de deux façons :

```text
                    BasePage                (abstract : jamais instanciée seule)
                    ├── path                chaque page fille définit son URL
                    ├── page                l'onglet Playwright (protected)
                    └── goto()              ouvre `path`
                        ▲
                        │  extends = « est une page »
       ┌────────────────┼────────────────┬──────────────────────┐
       │                │                │                      │
   LoginPage      InventoryPage      CartPage        CheckoutInformationPage
                        │                │           CheckoutOverviewPage
                        │                │           CheckoutCompletePage
                        └──── header ────┘
                                │  composition = « possède un en-tête »
                                ▼
                         HeaderComponent    (pages/components/)
```

- **Héritage** (`class CartPage extends BasePage`) : ce qui est commun à **toutes** les pages, c'est-à-dire une URL (`path`) et une façon de s'y rendre (`goto()`). Garde `BasePage` petite : une méthode qui ne sert qu'à une page va dans cette page.
- **Composition** (`readonly header: HeaderComponent`) : un bloc présent sur **plusieurs** pages. La page *possède* le composant, elle n'en hérite pas. Voir [`components/`](components/README.md).

## Anatomie d'une page

```ts
import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ExamplePage extends BasePage {
  // 1. L'URL de l'écran, relative au baseURL (exigée par BasePage)
  readonly path = '/example.html';

  // 2. Les locators : déclarés ici...
  readonly submitButton: Locator;

  constructor(page: Page) {
    super(page); // transmet `page` à BasePage, qui le range dans this.page
    // ...et initialisés ici
    this.submitButton = page.getByRole('button', { name: 'Submit' });
  }

  // 3. Les actions : ce que fait l'utilisateur, nommé en langage métier
  async submit(): Promise<void> {
    await this.submitButton.click();
  }
}
```

Un exemple complet sur une page fictive, avec le test avant et après : [Anatomie d'un Page Object](../README.md#anatomie-dun-page-object).

## Comment une page est branchée au reste

```text
pages/LoginPage.ts     DÉFINIT    les locators et login(username, password)
fixtures/index.ts      CRÉE       new LoginPage(page), fourni aux tests sous le nom `loginPage`
tests/auth/            UTILISE    await loginPage.login(USERS.standard.username, USERS.standard.password)
test-data/users.ts     FOURNIT    les valeurs passées en paramètre (USERS.standard)
```

**Sens des dépendances :** une page importe Playwright, `BasePage` et ses composants (éventuellement un *type* de `test-data/`, comme `Customer`). Elle n'importe **jamais** un test ni une fixture : ce sont eux qui dépendent d'elle.

**Cas particulier :** dans la suite multi-utilisateurs, la même classe est instanciée une fois par fenêtre (`new LoginPage(alicePage)`, `new LoginPage(bobPage)`). Voir [`tests/multi-user/`](../tests/multi-user/README.md).

## Ce qui va dans une page, et ce qui n'y va pas

| ✅ Dans une page | ❌ Pas dans une page (et où le mettre) |
| --- | --- |
| Les locators de l'écran | Les `expect` métier (« le total est juste ») → dans le **test** |
| Des actions nommées en langage métier : `login()`, `addToCart()` | Des données en dur (`'standard_user'`) → dans **`test-data/`** |
| Des locators dynamiques : `productCard(name)` | Un scénario qui enchaîne plusieurs écrans → dans le **test** |
| La lecture d'une valeur affichée : `getAmounts()` | La création de contextes ou de sessions → dans le **test** ou une **fixture** |
| Un composant possédé : `readonly header: HeaderComponent` | Des `waitForTimeout()` → nulle part : actions et assertions attendent toutes seules |

## Ajouter une nouvelle page

1. Créer `pages/MaPage.ts` avec `export class MaPage extends BasePage` et son `path`.
2. Déclarer ses locators, puis ses actions.
3. La déclarer dans `fixtures/index.ts`, dans le type **et** dans `base.extend` (voir [`fixtures/`](../fixtures/README.md#ajouter-un-page-object-aux-fixtures)).
4. La demander dans un test : `async ({ maPage }) => { ... }`.

C'est l'exercice du **bonus A** de la feuille de route : `ProductDetailsPage`, la fiche produit, n'a pas de squelette.
