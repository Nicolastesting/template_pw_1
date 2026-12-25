/**
 * =============================================================================
 * playwright.config.ts — Configuration centrale de Playwright
 * -----------------------------------------------------------------------------
 * C'est le premier fichier lu par `npx playwright test`. Il définit :
 *   - où se trouvent les tests ;
 *   - comment ils sont exécutés (parallélisme, retries, timeouts) ;
 *   - les options partagées par tous les tests (`use`) ;
 *   - les "projects" : un project = une configuration de navigateur.
 *
 * Doc complète : https://playwright.dev/docs/test-configuration
 * =============================================================================
 */
import { defineConfig, devices } from '@playwright/test';

/**
 * `process.env.CI` est automatiquement défini à "true" par la plupart des
 * plateformes d'intégration continue (GitHub Actions, GitLab CI...).
 * On s'en sert pour adapter le comportement : plus strict en CI, plus
 * confortable en local.
 */
const isCI = !!process.env.CI;

export default defineConfig({
  // Dossier où Playwright cherche les fichiers *.spec.ts.
  testDir: './tests',

  // Les tests d'un même fichier tournent aussi en parallèle (et pas seulement
  // les fichiers entre eux). Oblige à écrire des tests INDÉPENDANTS : aucun
  // test ne doit dépendre de l'état laissé par un autre.
  fullyParallel: true,

  // En CI, un `test.only` oublié fait échouer le run (sinon on ne lancerait
  // qu'un seul test sans s'en rendre compte).
  forbidOnly: isCI,

  // Nombre de nouvelles tentatives d'un test en échec. 0 en local pour voir
  // les vrais problèmes, 2 en CI pour absorber l'instabilité réseau.
  retries: isCI ? 2 : 0,

  // Nombre de processus en parallèle. `undefined` = Playwright choisit selon
  // le nombre de cœurs CPU. En CI on limite pour la stabilité.
  workers: isCI ? 1 : undefined,

  // Rapports générés à la fin du run :
  //  - 'list' : affichage ligne par ligne dans le terminal ;
  //  - 'html' : rapport navigable dans playwright-report/ (ouvrir avec `npm run report`).
  reporter: [['list'], ['html', { open: 'never' }]],

  // Durée max d'un test complet (hooks beforeEach/afterEach inclus).
  timeout: 30_000,

  // Durée max d'attente d'une assertion `expect(...)` "web-first"
  // (ex. toBeVisible, toHaveText) avant de déclarer l'échec.
  expect: {
    timeout: 5_000,
  },

  // Options partagées par TOUS les tests (surchargeables par project ou par
  // fichier via `test.use({...})`).
  use: {
    // URL de base : permet d'écrire `page.goto('/inventory.html')` au lieu de
    // l'URL complète. Pour changer d'environnement, on ne touche qu'ici.
    baseURL: 'https://www.saucedemo.com',

    // SauceDemo expose des attributs `data-test="..."` sur ses éléments.
    // Cette option dit à `page.getByTestId('xxx')` de chercher
    // `[data-test="xxx"]` (par défaut Playwright cherche `data-testid`).
    testIdAttribute: 'data-test',

    // Artefacts de débogage, conservés uniquement quand un test échoue :
    //  - trace : enregistrement complet (DOM, réseau, console, actions),
    //    à rejouer avec `npx playwright show-trace <fichier.zip>` ou depuis le
    //    rapport HTML. C'est L'OUTIL n°1 pour comprendre un échec.
    //  - screenshot / video : captures visuelles du moment de l'échec.
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',

    // Options de lancement du navigateur.
    // `slowMo` ajoute une pause (en ms) avant chaque action : utile pour
    // SUIVRE À L'ŒIL un test en mode visible. Désactivé par défaut (0).
    // Pour l'activer le temps d'une session PowerShell :
    //   $env:SLOWMO=800; npm run test:headed
    // et pour le désactiver ensuite : Remove-Item Env:SLOWMO
    launchOptions: {
      slowMo: Number(process.env.SLOWMO) || 0,
    },
  },

  // Un "project" = une configuration d'exécution (souvent un navigateur).
  // Chaque test est lancé une fois par project actif.
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },

    // Décommenter pour lancer aussi les tests sur Firefox et WebKit (Safari).
    // Penser à installer les navigateurs : `npx playwright install firefox webkit`
    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },
    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },
  ],
});
