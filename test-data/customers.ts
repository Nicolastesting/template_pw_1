/**
 * =============================================================================
 * test-data/customers.ts — Informations client pour le checkout
 * -----------------------------------------------------------------------------
 * Données saisies dans le formulaire "Checkout: Your Information".
 * =============================================================================
 */

/** Forme des informations client demandées au checkout. */
export type Customer = {
  firstName: string;
  lastName: string;
  postalCode: string;
};

/** Client par défaut, utilisé dans les parcours d'achat. */
export const DEFAULT_CUSTOMER: Customer = {
  firstName: 'Jean',
  lastName: 'Dupont',
  postalCode: '75001',
};
