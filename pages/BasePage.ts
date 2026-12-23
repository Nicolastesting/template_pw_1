/**
 * =============================================================================
 * pages/BasePage.ts — Classe mère de tous les Page Objects
 * -----------------------------------------------------------------------------
 * RAPPEL : le Page Object Model (POM)
 *   Un Page Object est une classe qui représente UNE page (ou un écran) de
 *   l'application. Elle regroupe :
 *     - les LOCATORS : "où" sont les éléments (champ, bouton, titre...) ;
 *     - les ACTIONS  : "ce que l'utilisateur fait" (se connecter, trier...).
 *   Les tests, eux, ne décrivent plus QUE le scénario métier et les
 *   vérifications. Si un sélecteur change dans l'appli, on le corrige à un seul
 *   endroit (le Page Object) au lieu de le corriger dans 15 tests.
 *
 * Cette classe est `abstract` : on ne l'instancie jamais directement, on en
 * hérite (`class LoginPage extends BasePage`). Elle ne contient que ce qui est
 * VRAIMENT commun à toutes les pages. Garde-la petite : si une méthode ne sert
 * qu'à une page, elle va dans cette page.
 *
 * Ce fichier est déjà complet : il sert de fondation, tu n'as pas à le modifier
 * pour commencer.
 * =============================================================================
 */
import { type Page } from '@playwright/test';

export abstract class BasePage {
  /**
   * Chemin de la page, relatif au `baseURL` défini dans playwright.config.ts.
   * Chaque page fille DOIT le définir, ex. : `readonly path = '/cart.html';`
   * (le mot-clé `abstract` force TypeScript à le vérifier).
   */
  abstract readonly path: string;

  /**
   * L'objet `page` de Playwright = un onglet de navigateur.
   * `protected` : accessible dans cette classe et ses classes filles, mais pas
   * depuis les tests. Les tests passent par les méthodes du Page Object, pas
   * directement par `page`.
   *
   * (Syntaxe TypeScript : déclarer `protected readonly page` dans les
   * paramètres du constructeur crée ET initialise la propriété `this.page`.)
   */
  constructor(protected readonly page: Page) {}

  /**
   * Ouvre la page dans le navigateur, en se basant sur `path`.
   * Ex. : `await loginPage.goto();` → ouvre https://www.saucedemo.com/
   */
  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }
}
