# `test-data/` — les données de test

> [⬆ README principal](../README.md) · Dossiers liés : [`tests/`](../tests/README.md) · [`pages/`](../pages/README.md) · [`fixtures/`](../fixtures/README.md)

**Rôle :** centraliser les **valeurs** utilisées par les tests : comptes, produits attendus, informations saisies dans les formulaires. Le test choisit ses données ici, puis les passe en paramètre aux actions des Page Objects.

## Où tu es dans l'architecture POM

```text
  tests/               QUOI : scénario métier + vérifications (expect)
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

  test-data/           DONNÉES : lues par les tests, passées aux actions   ◀── tu es ici
```

`test-data/` est à part dans le schéma : ce n'est pas une couche que l'on traverse, c'est un réservoir dans lequel les tests puisent.

## Contenu du dossier

| Fichier | Exporte | Utilisé par |
| --- | --- | --- |
| `users.ts` | `USERS` (`standard`, `lockedOut`, `problem`, `performanceGlitch`, `invalid`) et le type `User` | login, inventory, cart, checkout, two-users |
| `products.ts` | `PRODUCTS` (les 6 produits, nommés), `ALL_PRODUCTS`, `formatPrice()` et le type `Product` | inventory, cart, checkout, two-users |
| `customers.ts` | `DEFAULT_CUSTOMER` et le type `Customer` | checkout, two-users |

On les importe avec l'alias `@data/...` : `import { USERS } from '@data/users';`.

## Comment les données circulent

```text
test-data/users.ts          USERS.standard = { username: 'standard_user', password: 'secret_sauce' }
        │  import { USERS } from '@data/users'
        ▼
tests/auth/login.spec.ts    choisit le compte : « avec quel utilisateur ? »
        │  passé en paramètre
        ▼
pages/LoginPage.ts          login(username, password) : « comment se connecter ? »
```

Chacun son rôle : la **donnée** dit *avec quoi*, le **test** dit *quoi*, la **page** dit *comment*.

Une page ne lit jamais les valeurs de `test-data/` directement : elle les reçoit en paramètre. Elle peut en revanche importer un **type**, pour typer ses paramètres :

```ts
// pages/CheckoutInformationPage.ts (à l'étape 5)
import { type Customer } from '@data/customers';

async fillInformation(customer: Customer): Promise<void> { /* ... */ }
```

```ts
// tests/checkout/checkout.spec.ts
await checkoutInformationPage.fillInformation(DEFAULT_CUSTOMER);
```

## Deux sortes de données

| Sorte | Sert à | Exemples |
| --- | --- | --- |
| Données **d'entrée** | ce que le test saisit | `USERS.standard`, `DEFAULT_CUSTOMER` |
| Données **de référence** | ce que le test s'attend à voir | `ALL_PRODUCTS` (6 produits, leurs noms et leurs prix), `formatPrice(29.99)` → `"$29.99"` |

## Pourquoi séparer les données du code

```ts
// ❌ La valeur est recopiée dans chaque test : à changer partout si elle change
await page.getByPlaceholder('Username').fill('standard_user');

// ✅ Une seule source de vérité, et un nom qui dit ce qu'on teste
await page.getByPlaceholder('Username').fill(USERS.standard.username);
```

## Les astuces TypeScript utilisées

```ts
export type User = { username: string; password: string };

export const USERS = {
  standard: { username: 'standard_user', password: PASSWORD },
  // ...
} as const satisfies Record<string, User>;
```

- `type User` décrit la forme attendue d'un compte.
- `as const` fige l'objet : les valeurs passent en lecture seule, et l'éditeur propose `USERS.standard`, `USERS.lockedOut`... en autocomplétion.
- `satisfies Record<string, User>` vérifie que chaque entrée respecte `User`, sans perdre l'autocomplétion.

Résultat : une faute de frappe comme `USERS.standart` est signalée par l'éditeur et par `npm run typecheck`, avant même de lancer les tests.

## ⚠️ Les secrets

Les comptes SauceDemo sont publics (ils sont affichés sur la page de connexion), on peut donc les écrire en clair. Sur un vrai projet, **jamais** de vrai mot de passe dans git : on les lit dans des variables d'environnement.

```ts
export const USERS = {
  admin: {
    username: process.env.ADMIN_LOGIN ?? '',
    password: process.env.ADMIN_PASSWORD ?? '',
  },
};
```

Les valeurs viennent alors d'un fichier `.env` (déjà ignoré par git, voir `.gitignore`) ou des secrets de la CI. Playwright ne lit pas `.env` tout seul : il faut le charger en tête de `playwright.config.ts`, par exemple avec le paquet `dotenv` ou avec `process.loadEnvFile()` de Node (bonus D de la feuille de route).

C'est aussi la prochaine étape pour `tests/multi-user/simple-two-users.spec.ts`, dont les identifiants sont volontairement en clair dans le fichier : les déplacer ici, puis dans des variables d'environnement.

## Ajouter une donnée

- **Un nouveau compte** : une entrée de plus dans `USERS`.
- **Un nouveau genre de données** (adresses, cartes de test...) : un nouveau fichier `test-data/xxx.ts`, avec son type et ses valeurs, importé avec `@data/xxx`.
