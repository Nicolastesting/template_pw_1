# `fixtures/` — l'injection des Page Objects dans les tests

> [⬆ README principal](../README.md) · Dossiers liés : [`pages/`](../pages/README.md) · [`tests/`](../tests/README.md) · [`test-data/`](../test-data/README.md)

**Rôle :** fabriquer les Page Objects et les **fournir** aux tests. Un test demande `loginPage` dans ses paramètres, et la fixture fait `new LoginPage(page)` à sa place. C'est aussi le point d'entrée unique des tests : ils importent `test` et `expect` d'ici.

## Où tu es dans l'architecture POM

```text
  tests/               QUOI : scénario métier + vérifications (expect)
    │ demande { loginPage, inventoryPage... }
    ▼
  fixtures/            crée les Page Objects et les injecte dans le test   ◀── tu es ici
    │
    ▼
  pages/               COMMENT : locators + actions sur l'interface
  pages/components/    blocs communs à plusieurs pages (en-tête...)
    │
    ▼
  Playwright (page)    pilote le navigateur

  test-data/           DONNÉES : lues par les tests, passées aux actions
```

Les fixtures font le **lien** entre les tests et les pages : les tests n'ont jamais à écrire `new XxxPage(...)`.

## Contenu du dossier

| Fichier | Contenu | Utilisé par |
| --- | --- | --- |
| `index.ts` | une fixture par Page Object (6), et la ré-exportation de `expect` | tous les tests, via `import { test, expect } from '@fixtures'` |

`index.ts` est le nom donné par convention au point d'entrée d'un dossier. L'alias `@fixtures` pointe directement dessus (voir `tsconfig.json`).

## Le principe en une image

```text
test('...', async ({ loginPage, inventoryPage }) => { ... })
                     │          │
                     │          └─▶  inventoryPage ?  →  new InventoryPage(page)
                     └────────────▶  loginPage ?      →  new LoginPage(page)
```

`page` est la fixture native de Playwright : un onglet neuf, dans un contexte neuf, créé pour ce test et fermé après. Les deux Page Objects reçoivent **le même `page`**, ils pilotent donc le même onglet. Quand `loginPage.login()` mène au catalogue, `inventoryPage` voit la page qui vient de s'afficher.

## Avant / après

```ts
// SANS fixture : chaque test instancie lui-même ses Page Objects
test('...', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);
  // ...
});

// AVEC fixture : le test demande, Playwright fournit
test('...', async ({ loginPage, inventoryPage }) => {
  // ...
});
```

Une fixture n'est créée **que si un test la demande** : un test qui ne demande que `loginPage` ne crée pas les 5 autres Page Objects.

## Le cycle de vie d'une fixture

```text
  préparation (setup)       tout ce qui est écrit AVANT  await use(...)
        │
        ▼
  await use(objet)          le test s'exécute ici, avec `objet` en paramètre
        │
        ▼
  nettoyage (teardown)      tout ce qui est écrit APRÈS  await use(...)
                            (exécuté même si le test a échoué)
```

Nos fixtures de pages n'ont rien à préparer ni à nettoyer :

```ts
loginPage: async ({ page }, use) => {
  await use(new LoginPage(page));
},
```

## Pourquoi tous les tests importent `@fixtures`

```ts
import { test, expect } from '@fixtures';          // ✅ notre `test` : celui de Playwright + nos fixtures
import { test, expect } from '@playwright/test';   // ❌ le `test` de base, sans nos fixtures
```

Notre `test` **étend** celui de Playwright : les fixtures natives (`page`, `browser`, `context`...) restent disponibles. C'est pour ça que les tests procéduraux actuels, qui n'utilisent que `page`, fonctionnent déjà avec cet import. Tout ce que tu ajouteras dans `index.ts` sera disponible partout, sans toucher aux imports des tests.

Seule exception, volontaire : `tests/multi-user/simple-two-users.spec.ts` importe depuis `@playwright/test`, pour rester copiable tel quel dans un autre projet.

## Ajouter un Page Object aux fixtures

Deux endroits à compléter dans `index.ts`. Exemple avec une page fictive `SearchPage` :

```ts
import { SearchPage } from '@pages/SearchPage';

// 1. Le type : nom de la fixture → classe fournie (c'est lui qui donne l'autocomplétion)
type PageFixtures = {
  // ...
  searchPage: SearchPage;
};

// 2. La fabrication
export const test = base.extend<PageFixtures>({
  // ...
  searchPage: async ({ page }, use) => {
    await use(new SearchPage(page));
  },
});
```

Si tu remplis l'un sans l'autre, TypeScript le signale (`npm run typecheck`).

## La limite : les fixtures de pages sont liées à `page`

`loginPage` est construite sur la fixture `page`, donc sur **une seule fenêtre**. Avec deux utilisateurs connectés en même temps, ça ne suffit plus : on crée alors les Page Objects soi-même, un jeu par fenêtre (étape 6, voir [`tests/multi-user/`](../tests/multi-user/README.md)).

### Pour aller plus loin : une fixture qui ouvre deux sessions

Une fixture peut aussi créer ses propres contextes, puis les fermer après le test :

```ts
type MultiUserFixtures = {
  twoUsers: { pageA: Page; pageB: Page };
};

export const test = base.extend<MultiUserFixtures>({
  twoUsers: async ({ browser }, use) => {
    // setup : deux sessions isolées
    const contextA = await browser.newContext();
    const contextB = await browser.newContext();
    await use({ pageA: await contextA.newPage(), pageB: await contextB.newPage() });
    // teardown : exécuté après le test, même en cas d'échec
    await contextA.close();
    await contextB.close();
  },
});
```

Comme toute fixture de test, elle est recréée pour **chaque** test. Elle convient donc à la variante « un seul test découpé en `test.step` », pas aux tests alternés en mode serial, qui gardent leurs fenêtres d'un test à l'autre.

Doc : [Fixtures](https://playwright.dev/docs/test-fixtures)
