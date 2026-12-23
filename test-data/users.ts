/**
 * =============================================================================
 * test-data/users.ts — Comptes utilisateurs de SauceDemo
 * -----------------------------------------------------------------------------
 * Bonne pratique : les DONNÉES de test (identifiants, produits, formulaires)
 * sont séparées du CODE des tests. Si une donnée change, on la modifie ici une
 * seule fois, et les tests restent lisibles (`USERS.standard` est plus parlant
 * que 'standard_user' / 'secret_sauce' recopiés partout).
 *
 * Ces comptes sont publics (affichés sur la page de login de SauceDemo).
 * ⚠️ Pour une vraie application, on ne versionne JAMAIS de vrais mots de passe :
 * on les lit depuis des variables d'environnement (process.env, fichier .env
 * ignoré par git, secrets de la CI).
 * =============================================================================
 */

/** Forme d'un compte utilisateur. */
export type User = {
  username: string;
  password: string;
};

/** Mot de passe commun à tous les comptes de démo SauceDemo. */
const PASSWORD = 'secret_sauce';

/**
 * `as const` fige l'objet : les valeurs deviennent en lecture seule et
 * TypeScript connaît leurs valeurs exactes (autocomplétion de USERS.xxx).
 * `satisfies` vérifie que chaque entrée respecte bien le type `User`.
 */
export const USERS = {
  /** Utilisateur "normal" : le parcours fonctionne sans souci. */
  standard: { username: 'standard_user', password: PASSWORD },

  /** Utilisateur bloqué : la connexion est refusée. */
  lockedOut: { username: 'locked_out_user', password: PASSWORD },

  /** Utilisateur avec des bugs volontaires (images, formulaires...). */
  problem: { username: 'problem_user', password: PASSWORD },

  /** Utilisateur dont les pages sont volontairement lentes. */
  performanceGlitch: { username: 'performance_glitch_user', password: PASSWORD },

  /** Identifiants inexistants, pour tester les cas d'erreur. */
  invalid: { username: 'unknown_user', password: 'wrong_password' },
} as const satisfies Record<string, User>;
