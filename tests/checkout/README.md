# `tests/checkout/` — le tunnel de commande

> [⬆ README principal](../../README.md) · [⬅ `tests/`](../README.md) · Page Objects concernés : [`CheckoutInformationPage`](../../pages/CheckoutInformationPage.ts), [`CheckoutOverviewPage`](../../pages/CheckoutOverviewPage.ts), [`CheckoutCompletePage`](../../pages/CheckoutCompletePage.ts)

**Rôle :** vérifier la commande de bout en bout (informations client, récapitulatif et montants, confirmation), ainsi que la validation du formulaire.

## Où tu es dans l'architecture POM

```text
  tests/               QUOI : scénario métier + vérifications (expect)   ◀── tu es ici (tests/checkout/)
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

## Ce qui est testé : `checkout.spec.ts`

| Test | Ce qu'il vérifie |
| --- | --- |
| parcours d'achat complet `@smoke` | les 3 écrans du tunnel, jusqu'à « Thank you for your order! » |
| le total correspond au sous-total plus les taxes | sous-total = somme des prix, total = sous-total + taxes |
| le prénom est obligatoire | message « Error: First Name is required », on reste sur l'étape 1 |

Chaque test commence connecté, avec le sac à dos dans le panier (préparé dans le `beforeEach`).

## Notions Playwright illustrées

- **`test.step()`** : le parcours complet est découpé en 4 étapes nommées, visibles dans le rapport HTML et dans la trace. En cas d'échec, tu vois tout de suite à quelle étape.
- **Lire une valeur pour calculer** : `innerText()` lit le texte affiché (« Tax: $3.20 »), une petite fonction le convertit en nombre, puis on vérifie l'arithmétique.
- **`toBeCloseTo`** : comparer des décimaux en tolérant les arrondis (en JavaScript, `0.1 + 0.2` vaut `0.30000000000000004`).

## Le tunnel : 3 écrans, 3 Page Objects

```text
CartPage ── checkout() ──▶ ┌───────────────────────────┐
                           │ CheckoutInformationPage   │  /checkout-step-one.html
                           │ fillInformation(customer) │
                           └─────────────┬─────────────┘
                                         │ continue()
                                         ▼
                           ┌───────────────────────────┐
                           │ CheckoutOverviewPage      │  /checkout-step-two.html
                           │ getAmounts()              │
                           └─────────────┬─────────────┘
                                         │ finish()
                                         ▼
                           ┌───────────────────────────┐
                           │ CheckoutCompletePage      │  /checkout-complete.html
                           │ backHome()                │
                           └───────────────────────────┘
```

Pourquoi trois classes et pas une seule `CheckoutPage` ? Parce que ce sont trois écrans distincts, avec trois URLs et trois contenus. La règle : **un écran = une classe**. Une classe fourre-tout grossirait vite et mélangerait les responsabilités.

## Vers le POM : ce qui part où

```text
checkout.spec.ts
├── connexion, ajout au panier, ouverture du panier ──▶ les pages des étapes 1 à 4
├── formulaire client (prénom, nom, code postal)    ──▶ CheckoutInformationPage
├── montants (Item total, Tax, Total) + parseAmount ──▶ CheckoutOverviewPage.getAmounts()
├── bouton Finish                                   ──▶ CheckoutOverviewPage.finish()
└── message de confirmation                         ──▶ CheckoutCompletePage
```

## À quoi ressemblera le test

```ts
await test.step('Renseigner les informations client', async () => {
  await checkoutInformationPage.fillInformation(DEFAULT_CUSTOMER);
  await checkoutInformationPage.continue();
});
```

```ts
// Le parsing ("Item total: $79.98" → 79.98) quitte le test pour aller dans la page :
// le test n'a pas à savoir comment l'écran affiche les montants.
const { subtotal, tax, total } = await checkoutOverviewPage.getAmounts();

expect(subtotal).toBeCloseTo(PRODUCTS.backpack.price + PRODUCTS.fleeceJacket.price, 2);
expect(total).toBeCloseTo(subtotal + tax, 2);
```

- `fillInformation()` reçoit directement un objet `Customer` (voir [`test-data/`](../../test-data/README.md)), plutôt que trois paramètres séparés.
- `getAmounts()` est une méthode de **lecture** : elle renvoie des valeurs, et c'est le test qui fait les `expect`.
- `innerText()` lit le texte à l'instant T, sans réessayer. Appelle `getAmounts()` après une assertion web-first qui garantit que l'écran est affiché (par exemple sur le titre « Checkout: Overview »).

## Lancer

| Commande | Lance |
| --- | --- |
| `npm test -- tests/checkout` | les tests de ce dossier |
| `npm test -- tests/checkout --headed` | les mêmes, navigateur visible |
