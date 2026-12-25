# Template Playwright + TypeScript — Page Object Model

Template d'automatisation de tests end-to-end avec [Playwright](https://playwright.dev), écrit en TypeScript et organisé selon le pattern **Page Object Model (POM)**.

L'application testée est [SauceDemo](https://www.saucedemo.com), un site e-commerce de démonstration (connexion, catalogue, panier, commande).

> **État actuel : tests procéduraux + squelette POM.**
> Les tests de `tests/` fonctionnent et passent, mais ils manipulent directement `page`. Les Page Objects de `pages/` sont des squelettes commentés que tu vas compléter brique par brique, en suivant la [feuille de route](#feuille-de-route--migrer-vers-le-pom).

---

## Sommaire

1. [Prérequis et installation](#prérequis-et-installation)
2. [Commandes](#commandes)
3. [Structure du projet](#structure-du-projet)
4. [Comment les morceaux s'emboîtent](#comment-les-morceaux-semboîtent)
5. [Bonnes pratiques intégrées](#bonnes-pratiques-intégrées)
6. [Feuille de route : migrer vers le POM](#feuille-de-route--migrer-vers-le-pom)
7. [Anatomie d'un Page Object](#anatomie-dun-page-object)
8. [Suite multi-utilisateurs](#suite-multi-utilisateurs)
9. [Déboguer un test](#déboguer-un-test)
10. [Ressources](#ressources)

---

## Prérequis et installation

- **Node.js 20 ou plus récent** (le projet a été initialisé avec Node 22)
- **npm** (installé avec Node)

```powershell
npm install
```

```powershell
npx playwright install chromium
```

La première commande installe les dépendances listées dans `package.json`, la seconde télécharge le navigateur utilisé par les tests.

Pour vérifier que tout fonctionne :

```powershell
npm test
```

> 💡 Installe l'extension VS Code **Playwright Test for VSCode** (Microsoft) : elle permet de lancer, déboguer et enregistrer des tests directement depuis l'éditeur.

---

## Commandes

> 📋 **Aide-mémoire complet : [COMMANDES.md](COMMANDES.md).** Toutes les commandes utiles, classées par situation (lancer, relancer, déboguer, écrire, Git...), avec des recettes pour les enchaînements courants.

Les scripts sont définis dans `package.json` (le JSON n'acceptant pas de commentaires, ils sont documentés ici).

| Commande               | Ce qu'elle fait                                                                     |
| ---------------------- | ----------------------------------------------------------------------------------- |
| `npm test`             | Lance tous les tests, sans afficher le navigateur (mode headless).                  |
| `npm run test:headed`  | Lance les tests en affichant le navigateur.                                         |
| `npm run test:ui`      | Ouvre le **mode UI** : liste des tests, exécution pas à pas, time-travel. Idéal pour apprendre. |
| `npm run test:debug`   | Lance les tests avec l'inspecteur Playwright (exécution action par action).         |
| `npm run test:smoke`   | Lance uniquement les tests tagués `@smoke` (les parcours critiques).                |
| `npm run test:multi`   | Lance la [suite multi-utilisateurs](#suite-multi-utilisateurs), navigateur visible (deux fenêtres). |
| `npm run report`       | Ouvre le rapport HTML du dernier run.                                               |
| `npm run codegen`      | Ouvre SauceDemo et **génère le code** des actions que tu fais à la souris.          |
| `npm run typecheck`    | Vérifie les types TypeScript (Playwright ne le fait pas lui-même).                  |

Options utiles à ajouter après `npm test --` :

```powershell
npm test -- tests/auth/login.spec.ts
```

```powershell
npm test -- -g "se connecter"
```

La première lance un seul fichier, la seconde les tests dont le titre contient le texte donné.

---

## Structure du projet

```
05_template-pw/
├── tests/                        # LES TESTS : scénarios + vérifications (rien d'autre)
│   ├── auth/login.spec.ts        #   connexion, erreurs de connexion, déconnexion
│   ├── inventory/inventory.spec.ts  # catalogue : liste, tris, ajout au panier, fiche produit
│   ├── cart/cart.spec.ts         #   panier : contenu, suppression, retour au catalogue
│   ├── checkout/checkout.spec.ts #   tunnel de commande complet, calcul du total, validation
│   └── multi-user/               #   deux utilisateurs connectés en même temps, en alternance
│       ├── simple-two-users.spec.ts  # version minimale, pour comprendre
│       └── two-users.spec.ts         # version complète
│
├── pages/                        # LES PAGE OBJECTS : "où" sont les éléments, "comment" agir
│   ├── BasePage.ts               #   classe mère commune (déjà complète)
│   ├── LoginPage.ts              #   squelettes à compléter (un fichier = un écran)
│   ├── InventoryPage.ts
│   ├── CartPage.ts
│   ├── CheckoutInformationPage.ts
│   ├── CheckoutOverviewPage.ts
│   ├── CheckoutCompletePage.ts
│   └── components/               #   blocs réutilisés sur plusieurs pages
│       └── HeaderComponent.ts    #     en-tête : menu, déconnexion, panier
│
├── fixtures/
│   └── index.ts                  # injecte les Page Objects dans les tests ({ loginPage }...)
│
├── test-data/                    # LES DONNÉES : comptes, produits, infos client
│   ├── users.ts
│   ├── products.ts
│   └── customers.ts
│
├── COMMANDES.md                  # aide-mémoire des commandes
├── playwright.config.ts          # configuration Playwright (navigateurs, timeouts, rapports...)
├── tsconfig.json                 # configuration TypeScript (+ alias d'import @pages, @data, @fixtures)
├── package.json                  # dépendances et scripts npm
└── .gitignore                    # fichiers exclus de git (node_modules, rapports...)
```

### Un README par dossier

Chaque dossier contient un `README.md` qui explique son rôle, illustre son contenu avec des schémas et des exemples, et montre sa place dans l'architecture POM :

| Dossier | Son rôle dans l'architecture |
| --- | --- |
| [`tests/`](tests/README.md) | le **quoi** : scénarios et vérifications |
| ├ [`tests/auth/`](tests/auth/README.md) | connexion et déconnexion, migre vers `LoginPage` + `HeaderComponent` |
| ├ [`tests/inventory/`](tests/inventory/README.md) | catalogue, migre vers `InventoryPage` |
| ├ [`tests/cart/`](tests/cart/README.md) | panier, migre vers `CartPage` |
| ├ [`tests/checkout/`](tests/checkout/README.md) | tunnel de commande, migre vers les 3 pages du checkout |
| └ [`tests/multi-user/`](tests/multi-user/README.md) | deux utilisateurs simultanés : l'exception à l'architecture |
| [`fixtures/`](fixtures/README.md) | le **lien** : fabrique les Page Objects et les fournit aux tests |
| [`pages/`](pages/README.md) | le **comment** : un Page Object par écran |
| └ [`pages/components/`](pages/components/README.md) | les blocs présents sur plusieurs écrans |
| [`test-data/`](test-data/README.md) | les **données** : comptes, produits, informations client |

Dossiers générés à chaque run (ignorés par git, sans README) :

- `test-results/` : traces, captures et vidéos des tests en échec ;
- `playwright-report/` : rapport HTML.

### Alias d'import

Définis dans `tsconfig.json`, ils évitent les chemins relatifs du type `../../pages/LoginPage` :

| Alias        | Pointe vers           | Exemple                                          |
| ------------ | --------------------- | ------------------------------------------------ |
| `@fixtures`  | `fixtures/index.ts`   | `import { test, expect } from '@fixtures';`      |
| `@pages/*`   | `pages/*`             | `import { LoginPage } from '@pages/LoginPage';`  |
| `@data/*`    | `test-data/*`         | `import { USERS } from '@data/users';`           |

---

## Comment les morceaux s'emboîtent

```
  tests/*.spec.ts         "QUOI" : le scénario métier et les vérifications (expect)
        │  demande { loginPage, inventoryPage... }
        ▼
  fixtures/index.ts       crée les Page Objects et les fournit au test
        │
        ▼
  pages/*.ts              "COMMENT" : locators + actions sur l'interface
        │
        ▼
  Playwright (page)       pilote le navigateur
```

Les données (`test-data/`) sont utilisées par les tests (et passées en paramètre aux actions des pages).

**La règle d'or :** un test ne devrait contenir ni sélecteur, ni détail technique de l'interface. Il doit se lire comme une spécification :

```ts
await loginPage.login(USERS.standard.username, USERS.standard.password);
await inventoryPage.addToCart(PRODUCTS.backpack.name);
await expect(inventoryPage.header.cartBadge).toHaveText('1');
```

---

## Bonnes pratiques intégrées

| Bonne pratique | Où la voir |
| --- | --- |
| **Locators orientés utilisateur** : `getByRole`, `getByPlaceholder`, `getByText` en priorité, `getByTestId` quand il n'y a rien de plus stable. Jamais de XPath ni de CSS fragile. | tous les tests |
| **`data-test` comme attribut de test** : `testIdAttribute: 'data-test'` pour que `getByTestId()` cible les attributs de SauceDemo. | `playwright.config.ts` |
| **Assertions web-first** : `await expect(locator).toHaveText(...)` réessaie jusqu'au timeout. Jamais de `waitForTimeout()` (attente fixe = test lent ET instable). | tous les tests |
| **Tests isolés** : chaque test a son propre contexte de navigateur et ne dépend d'aucun autre ; `fullyParallel: true` le garantit. | `cart.spec.ts` (commentaire), config |
| **`baseURL`** : on navigue en relatif (`page.goto('/')`), l'environnement se change à un seul endroit. | `playwright.config.ts` |
| **Données séparées du code** : comptes, produits et formulaires dans `test-data/`, typés. | `test-data/` |
| **Tests paramétrés** : un tableau de cas + une boucle au lieu de 4 tests copiés-collés. | `login.spec.ts` |
| **`test.step()`** : un long scénario découpé en étapes lisibles dans le rapport. | `checkout.spec.ts` |
| **Tags** : `{ tag: '@smoke' }` pour lancer un sous-ensemble critique. | `npm run test:smoke` |
| **Artefacts de débogage en cas d'échec** : trace, capture d'écran, vidéo. | `playwright.config.ts` |
| **Comportement CI vs local** : retries, `forbidOnly`, workers adaptés via `process.env.CI`. | `playwright.config.ts` |
| **TypeScript strict + typecheck** : les erreurs de typage sont détectées avant l'exécution. | `tsconfig.json`, `npm run typecheck` |
| **Fixtures personnalisées** : les Page Objects sont injectés, pas instanciés à la main dans chaque test. | `fixtures/index.ts` |

---

## Feuille de route : migrer vers le POM

Chaque étape correspond à un fichier de `pages/` (le commentaire en tête du fichier détaille quoi faire) et à un fichier de tests à migrer.

**Critère de réussite d'une étape :**

1. les tests du fichier migré passent toujours (`npm test -- <fichier>`) ;
2. `npm run typecheck` ne remonte aucune erreur ;
3. le test ne contient plus de locator pour la partie migrée : il passe par le Page Object.

> 💡 **Fais un commit git à la fin de chaque étape** (`git add . ; git commit -m "..."`). Tu pourras revenir en arrière ou comparer l'avant/après avec `git diff`.

### Étape 1 : `LoginPage`

- **À compléter :** `pages/LoginPage.ts`
- **À migrer :** `tests/auth/login.spec.ts`
- **Tu apprends :** déclarer des locators, écrire une méthode d'action, utiliser une fixture (`async ({ loginPage }) => ...`).
- **Bonus :** utilise aussi `loginPage.login()` dans les `beforeEach` des 3 autres fichiers. Tu vas voir disparaître beaucoup de code dupliqué.

### Étape 2 : `HeaderComponent`

- **À compléter :** `pages/components/HeaderComponent.ts`
- **À migrer :** la déconnexion (`login.spec.ts`) et la pastille du panier (`inventory.spec.ts`)
- **Tu apprends :** la **composition** (une page *possède* un composant) par opposition à l'héritage (une page *est* une BasePage).

### Étape 3 : `InventoryPage`

- **À compléter :** `pages/InventoryPage.ts`
- **À migrer :** `tests/inventory/inventory.spec.ts`
- **Tu apprends :** les méthodes paramétrées (`addToCart(productName)`), les locators dynamiques (une méthode qui renvoie un `Locator`), les types union (`'az' | 'za' | ...`).

### Étape 4 : `CartPage`

- **À compléter :** `pages/CartPage.ts`
- **À migrer :** `tests/cart/cart.spec.ts`
- **Tu apprends :** enchaîner plusieurs Page Objects dans un même test.

### Étape 5 : les 3 pages du checkout

- **À compléter :** `CheckoutInformationPage.ts`, `CheckoutOverviewPage.ts`, `CheckoutCompletePage.ts`
- **À migrer :** `tests/checkout/checkout.spec.ts`
- **Tu apprends :** passer un objet de données à une action (`fillInformation(DEFAULT_CUSTOMER)`), encapsuler une logique de lecture dans la page (`getAmounts()`).

### Étape 6 : la suite multi-utilisateurs

- **Prérequis :** étapes 1 à 5 terminées (tous les Page Objects existent).
- **À migrer :** `tests/multi-user/two-users.spec.ts`
- **Tu apprends :** les fixtures `loginPage`, `inventoryPage`... sont liées à la fenêtre par défaut (`page`), elles ne servent donc pas ici. On crée les Page Objects soi-même, une fois par fenêtre, dans le `beforeAll` : `aliceLogin = new LoginPage(alicePage)`, `bobLogin = new LoginPage(bobPage)`.
- **Bonus :** regroupe les Page Objects de chaque utilisateur dans un objet, pour écrire `alice.inventory.addToCart(...)` ou `bob.header.logout()`.

### Bonus

- **A. `ProductDetailsPage` en autonomie.** Le test « ouvre la fiche détaillée d'un produit » utilise une page qui n'a pas de squelette. Crée le fichier, la classe et la fixture toi-même, sans aide.
- **B. Authentification partagée (`storageState`).** Aujourd'hui, chaque test se reconnecte. Playwright peut se connecter **une seule fois** dans un projet « setup », sauvegarder la session dans un fichier, et la réutiliser dans tous les tests. Les tests de connexion, eux, doivent repartir sans session. Doc : [Authentication](https://playwright.dev/docs/auth).
- **C. Plus de navigateurs.** Décommente Firefox et WebKit dans `playwright.config.ts`, puis installe-les avec `npx playwright install firefox webkit`.
- **D. Outillage.** ESLint avec `eslint-plugin-playwright` (détecte les mauvaises pratiques), Prettier, intégration continue GitHub Actions, variables d'environnement avec un fichier `.env`.

---

## Anatomie d'un Page Object

Exemple sur une page **fictive** (une page de recherche), pour ne pas te donner les solutions de SauceDemo :

```ts
import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class SearchPage extends BasePage {
  // 1. Chemin de la page (exigé par BasePage)
  readonly path = '/search';

  // 2. Locators : déclarés en propriétés readonly...
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly results: Locator;

  constructor(page: Page) {
    super(page);
    // ...et initialisés dans le constructeur.
    this.searchInput = page.getByRole('searchbox', { name: 'Search' });
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.results = page.getByTestId('result-item');
  }

  // 3. Actions : ce que l'utilisateur FAIT, nommé en langage métier.
  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }

  // 4. Locator dynamique : renvoie un élément précis selon un paramètre.
  result(title: string): Locator {
    return this.results.filter({ hasText: title });
  }
}
```

Et le test correspondant, **avant** (procédural) et **après** (POM) :

```ts
// AVANT : le test connaît tous les détails de l'interface
test('trouve un article', async ({ page }) => {
  await page.goto('/search');
  await page.getByRole('searchbox', { name: 'Search' }).fill('playwright');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.getByTestId('result-item')).toHaveCount(10);
});

// APRÈS : le test ne décrit plus que l'intention
test('trouve un article', async ({ searchPage }) => {
  await searchPage.goto();
  await searchPage.search('playwright');
  await expect(searchPage.results).toHaveCount(10);
});
```

**Règles à retenir :**

- **Un écran = une classe.** Un bloc présent sur plusieurs écrans = un composant.
- **Les actions ne font pas d'`expect` métier** : les vérifications restent dans le test, pour qu'on voie ce qu'il vérifie.
- **On expose des locators** (ex. `searchPage.results`) pour que le test fasse ses assertions dessus.
- **Noms métier, pas techniques** : `login()`, `addToCart()`, pas `clickButton2()`.
- **Pas de logique de test dans les pages** (pas de `if`, pas de données en dur) : la page reçoit ses données en paramètre.

---

## Suite multi-utilisateurs

**Fichier :** `tests/multi-user/two-users.spec.ts` (tag `@multi-user`)

> 💡 Pour démarrer plus simplement : `tests/multi-user/simple-two-users.spec.ts` est une version minimale en deux briques, tout dans un seul fichier. Voir le [README du dossier](tests/multi-user/README.md).

```powershell
npm run test:multi
```

Deux fenêtres restent ouvertes pendant toute la suite, chacune connectée avec un compte différent. Les tests s'enchaînent en alternant d'une fenêtre à l'autre, et chaque test reprend la fenêtre là où le précédent l'a laissée.

### Déroulé

```
              Fenêtre d'Alice (standard_user)       Fenêtre de Bob (performance_glitch_user)
              ───────────────────────────────       ────────────────────────────────────────
beforeAll     contexte Alice créé                   contexte Bob créé
test 1        se connecte
test 2        (reste connectée, vérifié)            se connecte
test 3        ajoute le sac à dos   → panier : 1
test 4                                              panier vide ? oui → ajoute 2 produits → panier : 2
test 5        panier toujours à 1, ouvre le panier
test 6                                              ouvre son panier, retire un produit → panier : 1
test 7        passe commande
test 8                                              se déconnecte
test 9        toujours connectée (même après reload)
afterAll      contexte fermé                        contexte fermé
```

### Les 3 briques

| Brique | Rôle | Dans le code |
| --- | --- | --- |
| **Deux `BrowserContext`** | Un contexte = une session isolée (cookies, stockage), comme une fenêtre de navigation privée. Deux contextes = deux logins simultanés sans conflit, dans un seul Chromium. | `browser.newContext()` × 2 |
| **`beforeAll` / `afterAll`** | Les fenêtres sont créées une seule fois et partagées par tous les tests, au lieu de la fixture `page` qui est recréée à chaque test. | variables `let alicePage`, `let bobPage` |
| **Mode `serial`** | Un seul worker, ordre du fichier respecté, les tests suivants sont sautés si l'un échoue, et tout le groupe est rejoué en cas de retry. | `test.describe.configure({ mode: 'serial' })` |

> ⚖️ **Compromis :** ces tests ne sont plus indépendants. Le test 5 n'a de sens que si les tests 1 à 4 sont passés, et on ne peut pas lancer un test seul au milieu de la série. Réserve ce mode aux scénarios qui en ont vraiment besoin.

### Adapter à un autre projet

1. **Les comptes :** remplace Alice et Bob par tes rôles (ex. `ADMIN` / `CLIENT`) dans `test-data/users.ts`.
2. **La visibilité croisée :** sur SauceDemo, les deux sessions ne partagent rien. On vérifie donc que l'action de l'un n'a **aucun effet** chez l'autre. Sur une appli où les utilisateurs interagissent (chat, validation, ticket...), tu vérifieras en plus que l'action de A est **visible** chez B :
   - mise à jour en temps réel : une assertion web-first sur la page de B suffit, elle attend que l'élément apparaisse (`await expect(bobPage.getByText('Nouveau message')).toBeVisible()`) ;
   - sans temps réel : `await bobPage.reload()` avant l'assertion.
3. **Une connexion lente :** chaque contexte peut démarrer déjà connecté grâce à une session sauvegardée : `browser.newContext({ storageState: 'playwright/.auth/admin.json' })` (voir bonus B).

### Variantes

**Un seul test découpé en étapes.** Plus robuste (le test est isolé et peut être relancé seul), mais tout le scénario tient dans un seul test :

```ts
test('Alice et Bob en parallèle', async ({ browser }) => {
  const aliceContext = await browser.newContext();
  const bobContext = await browser.newContext();
  const alicePage = await aliceContext.newPage();
  const bobPage = await bobContext.newPage();

  await test.step('[Alice] se connecte', async () => { /* ... */ });
  await test.step('[Bob] se connecte', async () => { /* ... */ });
  // ... les mêmes étapes que les tests de la version serial

  await aliceContext.close();
  await bobContext.close();
});
```

**Deux vrais navigateurs distincts** (ex. Chrome pour l'un, Firefox pour l'autre). Utile seulement si tu dois tester deux moteurs différents dans le même scénario, car deux contextes suffisent pour deux logins :

```ts
import { chromium, firefox, type Browser } from '@playwright/test';

let aliceBrowser: Browser;
let bobBrowser: Browser;

test.beforeAll(async () => {
  aliceBrowser = await chromium.launch();
  bobBrowser = await firefox.launch(); // `npx playwright install firefox` avant
  // alicePage = await aliceBrowser.newPage(); ...
});

test.afterAll(async () => {
  await aliceBrowser?.close();
  await bobBrowser?.close();
});
```

Les navigateurs lancés à la main n'héritent pas forcément des options de la config (mode visible, `baseURL`...) : passe-les explicitement, ex. `chromium.launch({ headless: false })`.

---

## Déboguer un test

1. **Lire le message d'erreur** dans le terminal : il indique le locator attendu et la ligne en cause.
2. **Ouvrir la trace** : `npm run report`, clique sur le test en échec puis sur « Trace ». Tu vois chaque action, l'état du DOM avant/après, les requêtes réseau et la console.
3. **Rejouer en mode UI** (`npm run test:ui`) : exécution pas à pas avec « time-travel » sur chaque étape.
4. **Inspecteur** (`npm run test:debug`) : le test s'arrête avant chaque action. On peut aussi ajouter `await page.pause();` dans un test pour l'arrêter à un endroit précis (à retirer ensuite !).
5. **Trouver un bon locator** : `npm run codegen`, ou le bouton « Pick locator » du mode UI.
6. **Regarder au ralenti** : la variable d'environnement `SLOWMO` ajoute une pause (en ms) avant chaque action (voir `launchOptions` dans `playwright.config.ts`).

```powershell
$env:SLOWMO=800; npm run test:headed
```

```powershell
Remove-Item Env:SLOWMO
```

La première commande active le ralenti pour la session PowerShell en cours et lance les tests, la seconde le désactive.

---

## Ressources

- [Documentation Playwright](https://playwright.dev/docs/intro)
- [Bonnes pratiques officielles](https://playwright.dev/docs/best-practices)
- [Locators](https://playwright.dev/docs/locators) et [assertions](https://playwright.dev/docs/test-assertions)
- [Page Object Models](https://playwright.dev/docs/pom)
- [Fixtures](https://playwright.dev/docs/test-fixtures)
- [Trace Viewer](https://playwright.dev/docs/trace-viewer)
- [Isolation et contextes multiples](https://playwright.dev/docs/browser-contexts)
- [Mode serial](https://playwright.dev/docs/test-retries#serial-mode)
