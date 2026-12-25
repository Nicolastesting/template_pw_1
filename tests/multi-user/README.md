# `tests/multi-user/` — deux utilisateurs connectés en même temps

> [⬆ README principal](../../README.md) · [⬅ `tests/`](../README.md) · Voir aussi : [Suite multi-utilisateurs dans le README principal](../../README.md#suite-multi-utilisateurs)

**Rôle :** faire vivre **deux sessions en même temps** (deux comptes différents, chacun dans sa fenêtre) et enchaîner des tests qui **alternent** d'un utilisateur à l'autre. C'est l'entraînement pour les applications où plusieurs utilisateurs interagissent (chat, validation, admin et client...).

## Où tu es dans l'architecture POM

```text
  tests/               QUOI : scénario métier + vérifications (expect)   ◀── tu es ici (tests/multi-user/)
    │ demande { loginPage, inventoryPage... }   ✗ pas ici : voir « Comment ça s'articule avec le POM »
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

Ce dossier est **l'exception** de l'architecture : ses tests ne demandent pas la fixture `page`, ils créent leurs fenêtres eux-mêmes.

## Contenu du dossier

| Fichier | Version | Tests | Particularités |
| --- | --- | --- | --- |
| `simple-two-users.spec.ts` | **minimale**, pour comprendre | brique 1 (1 test) + brique 2 (5 tests alternés) | n'importe que `@playwright/test` : identifiants en clair, sélecteurs CSS sur `data-test`, copiable tel quel dans un autre projet. Pas de tag. |
| `two-users.spec.ts` | **complète**, commentée en détail | 9 tests alternés Alice / Bob | utilise `@fixtures` et `test-data/`, tag `@multi-user` |

**Ordre conseillé :** brique 1 → brique 2 → `two-users.spec.ts` → étape 6 (migration POM).

## L'idée en une image : un navigateur, deux contextes

```text
Chromium (un seul navigateur lancé : la fixture `browser`)
│
├── contexte A    cookies + localStorage de A   ──▶  pageA    connectée en standard_user
│
└── contexte B    cookies + localStorage de B   ──▶  pageB    connectée en visual_user
```

Un **contexte** est une session isolée, comme une fenêtre de navigation privée. Avec un seul contexte, la connexion de B remplacerait celle de A (même cookie de session) : c'est tout l'intérêt d'en avoir deux.

## Brique 1 : tout dans un seul test

Un seul test crée les deux contextes, connecte A puis B, vérifie que **les deux** sont connectés, puis ferme les contextes. C'est la base : deux sessions simultanées, sans aucune notion d'ordre entre tests.

## Brique 2 : des tests qui alternent

```text
              pageA (standard_user)           pageB (visual_user)
              ─────────────────────           ───────────────────
beforeAll     contexte A créé                 contexte B créé
A1            se connecte
B1                                            se connecte
A2            ajoute 1 produit → panier : 1
B2                                            ajoute 2 produits → panier : 2
A3            panier toujours à 1
afterAll      contexte fermé                  contexte fermé
```

Trois ingrédients, tous confinés dans le `test.describe('brique 2 ...')` :

| Ingrédient | À quoi il sert |
| --- | --- |
| `let pageA` / `let pageB` déclarées au-dessus des tests | rendre les deux fenêtres visibles par tous les tests du groupe |
| `beforeAll` / `afterAll` | créer les fenêtres **une seule fois** pour tout le groupe, et les fermer à la fin |
| `test.describe.configure({ mode: 'serial' })` | exécuter les tests dans l'ordre du fichier, sur un seul worker. Si l'un échoue, les suivants sont sautés. |

> ⚖️ **Compromis :** ces tests ne sont plus indépendants. A2 n'a de sens que si A1 est passé. Réserve ce mode aux scénarios qui en ont vraiment besoin.

## Comment ça s'articule avec le POM (étape 6)

Les fixtures `loginPage`, `inventoryPage`... sont construites sur la fixture `page`, donc sur **une seule fenêtre**. Ici, il y en a deux, créées à la main : on instancie donc les Page Objects soi-même, **une fois par fenêtre**.

```text
                       pages/  (les MÊMES classes)
                   ┌───────────────────────────┐
  alicePage ──new──▶   LoginPage               ◀──new── bobPage
                   │   InventoryPage           │
                   │   CartPage ...            │
                   └───────────────────────────┘
  aliceLogin, aliceInventory...         bobLogin, bobInventory...
  (pilotent la fenêtre d'Alice)         (pilotent la fenêtre de Bob)
```

Une classe, deux instances : chaque instance pilote sa propre fenêtre. Dans `two-users.spec.ts`, ça donnera :

```ts
import { InventoryPage } from '@pages/InventoryPage';
import { LoginPage } from '@pages/LoginPage';

let aliceLogin: LoginPage;
let aliceInventory: InventoryPage;
let bobLogin: LoginPage;
let bobInventory: InventoryPage;

test.beforeAll(async ({ browser }) => {
  aliceContext = await browser.newContext();
  alicePage = await aliceContext.newPage();
  bobContext = await browser.newContext();
  bobPage = await bobContext.newPage();

  // Les mêmes classes, une instance par fenêtre
  aliceLogin = new LoginPage(alicePage);
  aliceInventory = new InventoryPage(alicePage);
  bobLogin = new LoginPage(bobPage);
  bobInventory = new InventoryPage(bobPage);
});

test('1. [Alice] se connecte', async () => {
  await aliceLogin.goto();
  await aliceLogin.login(ALICE.username, ALICE.password);
  await expect(alicePage).toHaveURL(/\/inventory\.html$/);
});
```

**Bonus :** regroupe les Page Objects de chaque utilisateur dans un objet, pour écrire `alice.inventory.addToCart(...)` ou `bob.header.logout()`.

## Lancer

| Commande | Lance |
| --- | --- |
| `npx playwright test tests/multi-user/simple-two-users.spec.ts -g "brique 1" --headed` | la brique 1, navigateur visible |
| `npx playwright test tests/multi-user/simple-two-users.spec.ts -g "brique 2" --headed` | la brique 2, navigateur visible |
| `npm run test:multi` | `two-users.spec.ts` (tag `@multi-user`), navigateur visible |

`npm run test:multi` filtre sur le tag `@multi-user` : il ne lance pas `simple-two-users.spec.ts`, qui n'a pas de tag. Ajoute `$env:SLOWMO=800;` devant une commande pour suivre l'alternance au ralenti.

## Déboguer cette suite

- **Captures :** en cas d'échec, une capture par fenêtre ouverte (`test-failed-1.png`, `test-failed-2.png`), visibles dans le rapport HTML (`npm run report`).
- **Trace :** celle du test en échec contient les actions faites dans les deux fenêtres.
- **Pas de vidéo :** une vidéo n'est finalisée qu'à la fermeture de son contexte, ici dans `afterAll`, donc après la fin des tests.
- **« did not run » :** les tests qui suivent celui en échec sont sautés.
- **Relancer :** pas de `--last-failed` ici. Il relancerait le test en échec **sans** les tests précédents (les connexions), qui échouerait donc à nouveau. Relance le groupe entier (`-g "brique 2"`). Les retries de la CI, eux, rejouent bien tout le groupe depuis le début.
- **Captures nommées :** pour savoir d'un coup d'œil laquelle est A et laquelle est B, ajoute dans le `describe` :

```ts
test.afterEach(async ({}, testInfo) => {
  // status = résultat obtenu, expectedStatus = résultat attendu (en général 'passed')
  if (testInfo.status !== testInfo.expectedStatus) {
    await testInfo.attach('user A', { body: await pageA.screenshot(), contentType: 'image/png' });
    await testInfo.attach('user B', { body: await pageB.screenshot(), contentType: 'image/png' });
  }
});
```
