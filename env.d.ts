/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Domaines autorisés pour la redirection de paiement, séparés par des virgules. */
  readonly VITE_PAYMENT_HOSTS?: string
  /** ID de mesure Google Analytics 4 (G-XXXXXXXXXX). Vide : pas de GA. */
  readonly VITE_GA_ID?: string
  /** ID du projet Microsoft Clarity. Vide : pas de Clarity. */
  readonly VITE_CLARITY_ID?: string
}
