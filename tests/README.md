# `tests/` — les scénarios de test

> [⬆ README principal](../README.md) · Dossiers liés : [`fixtures/`](../fixtures/README.md) · [`pages/`](../pages/README.md) · [`test-data/`](../test-data/README.md)

**Rôle :** décrire **ce que l'on teste** : un scénario métier (les actions de l'utilisateur) et ses vérifications (`expect`). Une fois le POM en place, un test ne contient plus aucun sélecteur : il se lit comme une spécification.

## Où tu es dans l'architecture POM

```text
  tests/               QUOI : scénario métier + vérifications (expect)   ◀── tu es ici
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

C'est la couche du **QUOI**, et le point de départ de tout : un test demande des Page Objects aux fixtures, choisit ses données dans `test-data/`, et garde toutes les vérifications.

> **État actuel :** les tests sont **procéduraux**, ils manipulent directement `page` et les locators. Tu vas les migrer vers le POM dossier par dossier, en suivant la [feuille de route](../README.md#feuille-de-route--migrer-vers-le-pom).

## Contenu du dossier

| Dossier | Ce qui est testé | Tests | Étape(s) de migration |
| --- | --- | --- | --- |
| [`auth/`](auth/README.md) | connexion, erreurs de connexion, déconnexion | 6 | 1, 2 |
| [`inventory/`](inventory/README.md) | catalogue, tris, ajout et retrait au panier, fiche produit | 5 | 2, 3, bonus A |
| [`cart/`](cart/README.md) | contenu du panier, suppression, retour au catalogue | 3 | 4 |
| [`checkout/`](checkout/README.md) | parcours d'achat, calcul du total, champ obligatoire | 3 | 5 |
| [`multi-user/`](multi-user/README.md) | deux utilisateurs connectés en même temps, en alternance | 6 + 9 | 6 |

**Un dossier = une fonctionnalité**, un fichier `*.spec.ts` = un groupe de tests. Playwright cherche les fichiers `*.spec.ts` dans ce dossier (option `testDir` de `playwright.config.ts`) : les `README.md` sont ignorés.

## Anatomie d'un fichier de test

```ts
import { test, expect } from '@fixtures';   // 1. test + expect, enrichis de nos fixtures
import { USERS } from '@data/users';        // 2. les données

test.describe('Connexion', () => {          // 3. un groupe de tests liés
  test.beforeEach(async ({ page }) => {     // 4. préparation, avant CHAQUE test du groupe
    await page.goto('/');
  });

  test('un utilisateur standard peut se connecter', { tag: '@smoke' }, async ({ page }) => {
    // 5. les actions de l'utilisateur
    // 6. les vérifications (expect) : toujours dans le test
  });
});
```

## Avant / après la migration POM

```ts
// AVANT (aujourd'hui) : le test connaît tous les détails de l'interface
await page.getByPlaceholder('Username').fill(USERS.standard.username);
await page.getByPlaceholder('Password').fill(USERS.standard.password);
await page.getByRole('button', { name: 'Login' }).click();
await expect(page).toHaveURL(/\/inventory\.html$/);

// APRÈS (étape 1) : le test ne décrit plus que l'intention
await loginPage.login(USERS.standard.username, USERS.standard.password);
await expect(page).toHaveURL(/\/inventory\.html$/);
```

Le README de chaque sous-dossier montre **ce qui part dans quel Page Object**, et à quoi ressemblera le test une fois migré.

## Les règles d'un bon test

- **Isolé** : chaque test reçoit un contexte de navigateur neuf et ne dépend d'aucun autre. Seule exception, assumée : `multi-user/`, en mode serial.
- **Une intention par test**, et un titre qui la dit : « refuse la connexion : utilisateur bloqué ».
- **Les `expect` restent dans le test**, jamais dans les Page Objects.
- **Assertions web-first** (`await expect(locator).toHaveText(...)`) : elles réessaient jusqu'au timeout. Jamais de `waitForTimeout()`.
- **Pas de données en dur** : elles viennent de `test-data/`.
- **Locators orientés utilisateur** (`getByRole`, `getByPlaceholder`...) tant qu'il en reste dans les tests, puis plus aucun une fois migrés.

## Lancer les tests

| Commande | Lance |
| --- | --- |
| `npm test` | tous les tests |
| `npm test -- tests/cart` | les tests d'un seul dossier |
| `npm test -- -g "panier"` | les tests dont le titre contient « panier » |
| `npm run test:smoke` | les tests tagués `@smoke` (parcours critiques) |
| `npm run test:multi` | les tests tagués `@multi-user`, navigateur visible |

Toutes les autres commandes (relancer, déboguer, Git...) sont dans l'aide-mémoire [COMMANDES.md](../COMMANDES.md).

## Ajouter des tests

- **Une nouvelle fonctionnalité** : un nouveau dossier `tests/<fonctionnalité>/`, avec un fichier `<fonctionnalité>.spec.ts` (et son README).
- **Toujours** `import { test, expect } from '@fixtures';`, pour avoir accès aux Page Objects.
- **Tag `@smoke`** si le test couvre un parcours critique.
