import { ref } from 'vue'
import type { RouteLocationNormalized } from 'vue-router'

/**
 * Mesure d'audience (Google Analytics 4) et enregistrement de sessions (Microsoft Clarity).
 *
 * Règles :
 * - aucun script n'est chargé avant l'accord du visiteur (bandeau CookieConsent) ;
 * - chaque route déclare ce qu'elle autorise via `meta.analytics` :
 *     'full' → GA + Clarity (page d'accueil uniquement),
 *     'ga'   → GA seul (pages publiques : réservation, connexion…),
 *     absent → rien (espace connecté, administration) ;
 * - `meta.analyticsRedact` : l'URL envoyée à GA est le modèle de route (`/rdv/:token`),
 *   jamais le vrai token, qui donne accès au rendez-vous ;
 * - Clarity ne peut pas être arrêté proprement : quitter la page d'accueil après l'avoir
 *   chargé recharge la page, pour qu'il n'enregistre jamais l'espace connecté.
 */

export type AnalyticsLevel = 'full' | 'ga'

declare module 'vue-router' {
  interface RouteMeta {
    analytics?: AnalyticsLevel
    /** Remplace les paramètres de l'URL par leur nom avant l'envoi à GA. */
    analyticsRedact?: boolean
  }
}

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[][] }
    [gaDisableKey: `ga-disable-${string}`]: boolean | undefined
  }
}

export interface ConsentChoices {
  analytics: boolean
  clarity: boolean
}

interface StoredConsent extends ConsentChoices {
  v: number
  ts: number
}

export const CONSENT_STORAGE_KEY = 'manyan_cookie_consent'
/** À incrémenter si la politique change : le bandeau réapparaît pour tout le monde. */
export const CONSENT_VERSION = 1

const gaId = () => (import.meta.env.VITE_GA_ID ?? '').trim()
const clarityId = () => (import.meta.env.VITE_CLARITY_ID ?? '').trim()

/** Au moins un outil configuré (sinon, en local par exemple, pas de bandeau). */
export const isAnalyticsConfigured = () => Boolean(gaId() || clarityId())
export const isGaConfigured = () => Boolean(gaId())
export const isClarityConfigured = () => Boolean(clarityId())

/* ---------- Consentement ---------- */

export function readConsent(): ConsentChoices | null {
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<StoredConsent>
    if (parsed.v !== CONSENT_VERSION) return null
    return { analytics: parsed.analytics === true, clarity: parsed.clarity === true }
  } catch {
    return null
  }
}

function writeConsent(choices: ConsentChoices) {
  try {
    const stored: StoredConsent = { v: CONSENT_VERSION, ts: Date.now(), ...choices }
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(stored))
  } catch {
    // Stockage bloqué : le choix n'est pas mémorisé, le bandeau reviendra.
  }
}

/** Choix courant du visiteur (null : pas encore répondu). */
export const consent = ref<ConsentChoices | null>(readConsent())
/** Bandeau rouvert depuis le pied de page (« Gérer les cookies »). */
export const preferencesOpen = ref(false)

export function openCookiePreferences() {
  preferencesOpen.value = true
}

/* ---------- URL envoyée à GA ---------- */

/** Chemin sans query string ni hash ; modèle de route si la page porte un secret. */
export function analyticsPath(to: RouteLocationNormalized): string {
  if (to.meta.analyticsRedact) {
    const pattern = to.matched[to.matched.length - 1]?.path
    if (pattern) return pattern
  }
  return to.path
}

/* ---------- Chargement des outils ---------- */

let gaLoaded = false
let clarityLoaded = false

/**
 * Injecte un script tiers une fois la page chargée et le navigateur au repos :
 * GA et Clarity ne retardent plus l'affichage. Les appels faits entre-temps
 * attendent dans la file de gtag() / clarity() et partent au chargement du script.
 */
function injectWhenIdle(src: string) {
  const inject = () => {
    const script = document.createElement('script')
    script.async = true
    script.src = src
    document.head.appendChild(script)
  }
  const whenIdle = () =>
    'requestIdleCallback' in window
      ? window.requestIdleCallback(inject, { timeout: 3000 })
      : setTimeout(inject, 1)
  if (document.readyState === 'complete') whenIdle()
  else window.addEventListener('load', whenIdle, { once: true })
}

function loadGoogleAnalytics(id: string) {
  if (gaLoaded) return
  gaLoaded = true

  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() {
    // gtag attend l'objet `arguments` lui-même, pas un tableau.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments)
  }
  window.gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'granted',
  })
  window.gtag('js', new Date())
  window.gtag('config', id, {
    send_page_view: false, // SPA : les pages vues sont envoyées à la main, URL nettoyée
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  })

  injectWhenIdle(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`)
}

function loadClarity(id: string) {
  if (clarityLoaded) return
  clarityLoaded = true

  const queue: unknown[][] = []
  const clarity = Object.assign((...args: unknown[]) => void queue.push(args), { q: queue })
  window.clarity = window.clarity || clarity
  // Le visiteur a accepté : Clarity peut poser ses cookies (aucune publicité).
  window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' })

  injectWhenIdle(`https://www.clarity.ms/tag/${encodeURIComponent(id)}`)
}

/**
 * Appelée après chaque navigation (et après un changement de consentement).
 * Charge, active ou coupe les outils selon la route et le choix du visiteur.
 */
export function trackRoute(to: RouteLocationNormalized) {
  const level = to.meta.analytics
  const choices = consent.value

  const ga = gaId()
  if (ga && (gaLoaded || (level && choices?.analytics))) {
    const enabled = Boolean(level && choices?.analytics)
    // Coupe tout envoi (y compris les événements automatiques) hors des pages suivies.
    window[`ga-disable-${ga}`] = !enabled
    if (enabled) {
      loadGoogleAnalytics(ga)
      const pageLocation = window.location.origin + analyticsPath(to)
      window.gtag!('set', { page_location: pageLocation })
      window.gtag!('event', 'page_view', { page_location: pageLocation, page_title: document.title })
    }
  }

  const cl = clarityId()
  if (!cl) return
  if (level === 'full' && choices?.clarity) {
    loadClarity(cl)
  } else if (clarityLoaded) {
    // L'URL est déjà celle de la nouvelle page : le rechargement repart sans Clarity.
    window.location.reload()
  }
}

/* ---------- Retrait du consentement ---------- */

const TRACKING_COOKIE = /^(_ga|_gid|_gat|_clck|_clsk|CLID|ANONCHK|MUID|SM)(_|$)/

function deleteTrackingCookies() {
  const host = window.location.hostname
  const parts = host.split('.')
  const domains = ['', host, `.${host}`]
  for (let i = 1; i < parts.length - 1; i++) domains.push(`.${parts.slice(i).join('.')}`)

  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0]?.trim()
    if (!name || !TRACKING_COOKIE.test(name)) continue
    for (const domain of domains) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain ? `; domain=${domain}` : ''}`
    }
  }
}

/** Enregistre le choix du visiteur et l'applique tout de suite. */
export function saveConsent(choices: ConsentChoices, currentRoute: RouteLocationNormalized) {
  const withdrawing = (gaLoaded && !choices.analytics) || (clarityLoaded && !choices.clarity)

  writeConsent(choices)
  consent.value = { ...choices }
  preferencesOpen.value = false

  if (withdrawing || (!choices.analytics && !choices.clarity)) deleteTrackingCookies()
  // Un script déjà chargé ne se décharge pas : on repart d'une page propre.
  if (withdrawing) {
    window.location.reload()
    return
  }
  trackRoute(currentRoute)
}

/** Réservé aux tests. */
export function __resetAnalyticsForTests() {
  gaLoaded = false
  clarityLoaded = false
  consent.value = readConsent()
  preferencesOpen.value = false
}
