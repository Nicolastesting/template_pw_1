# `tests/auth/` — connexion et déconnexion

> [⬆ README principal](../../README.md) · [⬅ `tests/`](../README.md) · Page Objects concernés : [`LoginPage`](../../pages/LoginPage.ts), [`HeaderComponent`](../../pages/components/HeaderComponent.ts)

**Rôle :** vérifier qu'on peut se connecter, que les mauvais identifiants sont refusés avec le bon message, et qu'on peut se déconnecter.

## Où tu es dans l'architecture POM

```text
  tests/               QUOI : scénario métier + vérifications (expect)   ◀── tu es ici (tests/auth/)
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

## Ce qui est testé : `login.spec.ts`

| Test | Ce qu'il vérifie |
| --- | --- |
| un utilisateur standard peut se connecter `@smoke` | redirection vers `/inventory.html`, titre « Products » |
| refuse la connexion : utilisateur bloqué | message « Sorry, this user has been locked out. » |
| refuse la connexion : identifiants invalides | message « Username and password do not match... » |
| refuse la connexion : nom d'utilisateur manquant | message « Username is required » |
| refuse la connexion : mot de passe manquant | message « Password is required » |
| un utilisateur connecté peut se déconnecter | retour au formulaire de connexion |

Les 4 tests « refuse la connexion » partagent le même code : ils sont générés à partir d'un tableau de cas (`invalidLoginCases`). Dans chacun, on vérifie aussi qu'on reste sur la page de connexion.

## Notions Playwright illustrées

- **`test.describe` + `test.beforeEach`** : regrouper des tests et factoriser leur préparation.
- **Tag** `{ tag: '@smoke' }` : lancer un sous-ensemble avec `npm run test:smoke`.
- **Tests paramétrés** : un tableau de cas + une boucle `for` = un test par cas. Ajouter un cas, c'est ajouter une ligne.
- **Assertions web-first** : `await expect(page.getByTestId('error')).toHaveText(...)` réessaie jusqu'au timeout.
- **Auto-waiting** : le menu burger s'ouvre avec une animation, et Playwright attend tout seul que le bouton « Logout » soit cliquable.

## Vers le POM : ce qui part où

```text
login.spec.ts
├── champs Username / Password, bouton Login ──▶ LoginPage.login()         étape 1
├── message d'erreur                         ──▶ LoginPage.errorMessage    étape 1
├── page.goto('/') du beforeEach             ──▶ LoginPage.goto()          étape 1 (hérité de BasePage)
└── menu burger + bouton Logout              ──▶ HeaderComponent.logout()  étape 2
```

## À quoi ressemblera le test

```ts
test.describe('Connexion', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('un utilisateur standard peut se connecter', { tag: '@smoke' }, async ({ loginPage, page }) => {
    await loginPage.login(USERS.standard.username, USERS.standard.password);
    await expect(page).toHaveURL(/\/inventory\.html$/);
  });

  for (const { title, username, password, expectedError } of invalidLoginCases) {
    test(`refuse la connexion : ${title}`, async ({ loginPage }) => {
      await loginPage.login(username, password);
      await expect(loginPage.errorMessage).toHaveText(expectedError);
    });
  }
});
```

Le `beforeEach` et le test reçoivent **la même instance** de `loginPage` : les fixtures sont créées une fois par test, et partagées avec ses hooks.

Le contenu de `LoginPage` (ses locators et sa méthode `login()`) reste à écrire : c'est l'exercice de l'étape 1, guidé par les commentaires de [`pages/LoginPage.ts`](../../pages/LoginPage.ts). Pour la déconnexion, voir l'étape 2 et [`pages/components/`](../../pages/components/README.md).

## Lancer

| Commande | Lance |
| --- | --- |
| `npm test -- tests/auth` | les tests de ce dossier |
| `npm test -- tests/auth --headed` | les mêmes, navigateur visible |
