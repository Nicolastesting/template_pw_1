# Aide-mémoire des commandes

> [⬆ README principal](README.md)

Toutes les commandes se lancent depuis la **racine du projet**, dans un terminal **PowerShell** (celui de VS Code par exemple).

**Légende :** ⭐ indispensable au quotidien · ➕ utile selon le besoin

> **`npm test -- <options>` = `npx playwright test <options>`**
> Les scripts `npm` (`npm test`, `npm run test:ui`...) sont des raccourcis définis dans `package.json`. Tout ce qui suit `--` est transmis tel quel à Playwright. Sur un autre projet Playwright, les scripts peuvent porter d'autres noms, mais la forme `npx playwright ...` marche partout : voir [les équivalents `npx`](#sur-un-autre-projet--les-équivalents-npx).

## Sommaire

1. [Installer le projet](#1-installer-le-projet)
2. [Lancer les tests](#2-lancer-les-tests)
3. [Relancer et fiabiliser](#3-relancer-et-fiabiliser)
4. [Déboguer](#4-déboguer)
5. [Écrire et vérifier du code](#5-écrire-et-vérifier-du-code)
6. [Variables d'environnement (PowerShell)](#6-variables-denvironnement-powershell)
7. [Git](#7-git)
8. [Recettes : les enchaînements courants](#8-recettes--les-enchaînements-courants)
9. [Sur un autre projet : les équivalents `npx`](#sur-un-autre-projet--les-équivalents-npx)

---

## 1. Installer le projet

| | Commande | Ce qu'elle fait |
| --- | --- | --- |
| ⭐ | `npm install` | Installe les dépendances de `package.json`. À lancer après un clone. |
| ⭐ | `npx playwright install chromium` | Télécharge le navigateur. À relancer après une mise à jour de Playwright. |
| ➕ | `npm ci` | Installation stricte depuis `package-lock.json` : celle qu'on utilise en CI. |
| ➕ | `npx playwright --version` | Affiche la version de Playwright installée. |

## 2. Lancer les tests

| | Commande | Ce qu'elle fait |
| --- | --- | --- |
| ⭐ | `npm test` | Lance tous les tests, sans afficher le navigateur (headless). |
| ⭐ | `npm run test:headed` | Lance tous les tests, navigateur visible. |
| ⭐ | `npm test -- tests/auth/login.spec.ts` | Lance un seul fichier. |
| ⭐ | `npm test -- tests/cart` | Lance un seul dossier. |
| ⭐ | `npm test -- -g "se connecter"` | Lance les tests dont le titre contient ce texte. |
| ⭐ | `npm run test:smoke` | Lance les tests tagués `@smoke` (les parcours critiques). |
| ➕ | `npm test -- tests/auth/login.spec.ts:34` | Lance le test qui commence à la ligne 34 du fichier. |
| ➕ | `npm run test:multi` | Lance les tests tagués `@multi-user`, navigateur visible. |
| ➕ | `npm test -- --grep-invert "@multi-user"` | Lance tout, sauf les tests tagués `@multi-user`. |
| ➕ | `npm test -- --list` | Liste les tests sans les lancer. |

Les options se combinent : `npm test -- tests/cart -g "retirer" --headed` lance, navigateur visible, les tests du dossier `cart` dont le titre contient « retirer ».

## 3. Relancer et fiabiliser

| | Commande | Ce qu'elle fait |
| --- | --- | --- |
| ⭐ | `npm test -- --last-failed` | Relance seulement les tests en échec au dernier run. |
| ➕ | `npm test -- --only-changed` | Lance les fichiers de test modifiés depuis le dernier commit, plus ceux qui importent un fichier modifié. Pratique pendant la migration d'un Page Object. |
| ➕ | `npm test -- -x` | S'arrête au premier échec. |
| ➕ | `npm test -- --repeat-each=5` | Lance chaque test 5 fois, pour repérer un test instable. |
| ➕ | `npm test -- --workers=1` | Lance un test à la fois : sortie plus lisible, utile pour isoler un problème de parallélisme. |
| ➕ | `npm test -- --retries=2` | Rejoue jusqu'à 2 fois un test en échec. |

> ⚠️ **`--last-failed` et le mode serial ne font pas bon ménage.** Dans une suite serial (`tests/multi-user/`), il relance le test en échec **sans** les tests précédents dont il dépend (les connexions) : il échoue donc à nouveau. Relance plutôt le groupe entier. Détails dans le [README de `tests/multi-user/`](tests/multi-user/README.md#déboguer-cette-suite).

## 4. Déboguer

| | Commande | Ce qu'elle fait |
| --- | --- | --- |
| ⭐ | `npm run test:ui` | Ouvre le mode UI : exécution pas à pas, retour sur chaque action, outil « Pick locator ». |
| ⭐ | `npm run report` | Ouvre le rapport HTML du dernier run : erreurs, captures d'écran, traces. |
| ⭐ | `npx playwright show-trace <chemin>\trace.zip` | Ouvre directement une trace. Le chemin est affiché dans le terminal après un échec. |
| ➕ | `npm run test:debug` | Lance l'inspecteur Playwright, qui s'arrête avant chaque action. |
| ➕ | `npm test -- --trace on` | Enregistre la trace même pour les tests qui passent. |
| ➕ | `$env:SLOWMO=800; npm run test:headed` | Lance les tests au ralenti, avec une pause de 800 ms avant chaque action. |

Pour arrêter un test à un endroit précis : ajoute `await page.pause();` juste avant la ligne qui pose problème, lance le fichier avec `--headed`, puis retire la ligne une fois le problème trouvé.

## 5. Écrire et vérifier du code

| | Commande | Ce qu'elle fait |
| --- | --- | --- |
| ⭐ | `npm run codegen` | Ouvre SauceDemo et génère le code des actions que tu fais à la souris. |
| ⭐ | `npm run typecheck` | Vérifie les types TypeScript. Playwright ne le fait pas : un test peut tourner avec une erreur de typage. |
| ➕ | `npx playwright codegen --save-storage=auth.json https://www.saucedemo.com` | Comme `codegen`, mais sauvegarde aussi la session dans `auth.json` à la fermeture. Prépare le bonus B (`storageState`). |

## 6. Variables d'environnement (PowerShell)

| | Commande | Ce qu'elle fait |
| --- | --- | --- |
| ➕ | `$env:SLOWMO=800` | Active le ralenti. |
| ➕ | `Remove-Item Env:SLOWMO` | Désactive le ralenti. |
| ➕ | `$env:CI='true'; npm test` | Simule la CI : 2 retries, 1 worker, `test.only` interdit (voir `playwright.config.ts`). |
| ➕ | `Remove-Item Env:CI` | Revient au comportement local. |

Une variable définie avec `$env:` reste active **jusqu'à la fermeture de la fenêtre PowerShell**, pour toutes les commandes suivantes. Pense à la retirer quand tu as fini, surtout `CI`.

## 7. Git

La feuille de route prévoit un commit à la fin de chaque étape : tu peux ainsi comparer l'avant et l'après, ou revenir en arrière.

| | Commande | Ce qu'elle fait |
| --- | --- | --- |
| ⭐ | `git status` | Affiche les fichiers modifiés. |
| ⭐ | `git diff` | Montre le détail des modifications. |
| ⭐ | `git add . ; git commit -m "Étape 1 : LoginPage"` | Enregistre une étape terminée. |
| ➕ | `git log --oneline` | Affiche l'historique des commits. |
| ➕ | `git restore <fichier>` | Annule les modifications non commitées d'un fichier. |

## 8. Recettes : les enchaînements courants

### Je termine une étape de la feuille de route

```powershell
npm test -- tests/auth          # 1. les tests du fichier migré passent toujours
npm run typecheck               # 2. aucune erreur de typage
git add . ; git commit -m "Étape 1 : LoginPage"   # 3. on enregistre l'étape
```

### Un test échoue

1. Lis le message d'erreur dans le terminal : il indique la ligne en cause et ce qui était attendu.
2. `npm run report` : ouvre le test en échec pour voir les captures d'écran et la trace.
3. Pour rejouer pas à pas : `npm run test:ui`, ou `await page.pause();` dans le test puis `npm test -- <fichier> --headed`.
4. Une fois corrigé : `npm test -- --last-failed` (sauf pour une suite serial, voir la [section 3](#3-relancer-et-fiabiliser)).

### Je soupçonne un test instable

```powershell
npm test -- tests/cart --repeat-each=10
```

S'il échoue une fois sur dix, il est instable : cherche une attente fixe ou une assertion qui n'est pas web-first.

### Je cherche un bon locator

`npm run codegen`, ou le bouton « Pick locator » du mode UI (`npm run test:ui`) : clique sur un élément, Playwright propose le locator.

### Je veux suivre l'alternance multi-utilisateurs

```powershell
$env:SLOWMO=800; npm run test:multi
Remove-Item Env:SLOWMO
```

### Je veux vérifier que tout passe comme en CI

```powershell
$env:CI='true'; npm test
Remove-Item Env:CI
```

---

## Sur un autre projet : les équivalents `npx`

Les scripts de ce template sont des raccourcis. Voici ce qu'ils lancent vraiment, utilisable dans n'importe quel projet Playwright :

| Dans ce template | Partout |
| --- | --- |
| `npm test` | `npx playwright test` |
| `npm run test:headed` | `npx playwright test --headed` |
| `npm run test:ui` | `npx playwright test --ui` |
| `npm run test:debug` | `npx playwright test --debug` |
| `npm run test:smoke` | `npx playwright test --grep @smoke` |
| `npm run test:multi` | `npx playwright test --grep @multi-user --headed` |
| `npm run report` | `npx playwright show-report` |
| `npm run codegen` | `npx playwright codegen https://www.saucedemo.com` |
| `npm run typecheck` | `npx tsc --noEmit` |

Et pour les options : `npm test -- -g "se connecter"` devient `npx playwright test -g "se connecter"`.

Pour lister toutes les options disponibles : `npx playwright test --help`.
