import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { RouteLocationNormalized, RouteMeta } from 'vue-router'
import {
  __resetAnalyticsForTests,
  analyticsPath,
  CONSENT_STORAGE_KEY,
  CONSENT_VERSION,
  readConsent,
  saveConsent,
  trackRoute,
} from '../analytics'

const GA = 'G-TEST123'
const CLARITY = 'clar123'

function route(path: string, meta: RouteMeta = {}, pattern = path): RouteLocationNormalized {
  return { path, fullPath: `${path}?ref=abc#x`, meta, matched: [{ path: pattern }] } as unknown as RouteLocationNormalized
}

const landing = route('/', { analytics: 'full' })
const booking = route('/booking/salon-awa', { analytics: 'ga' }, '/booking/:slug')
const rdv = route('/rdv/secret-token', { analytics: 'ga', analyticsRedact: true }, '/rdv/:token')
const dashboard = route('/dashboard')

/** Scripts injectés, une fois le navigateur « au repos » (minuteries écoulées). */
const scripts = () => {
  vi.runAllTimers()
  return injectedScripts()
}
const injectedScripts = () => Array.from(document.head.querySelectorAll('script')).map((s) => s.src)
const pageViews = () =>
  (window.dataLayer ?? [])
    .map((entry) => Array.from(entry as ArrayLike<unknown>))
    .filter((args) => args[0] === 'event' && args[1] === 'page_view')
    .map((args) => (args[2] as { page_location: string }).page_location)

let reload: ReturnType<typeof vi.fn<() => void>>

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubEnv('VITE_GA_ID', GA)
  vi.stubEnv('VITE_CLARITY_ID', CLARITY)
  localStorage.clear()
  document.head.innerHTML = ''
  delete window.dataLayer
  delete window.gtag
  delete window.clarity
  delete window[`ga-disable-${GA}`]
  reload = vi.fn<() => void>()
  vi.stubGlobal('location', { ...window.location, reload, origin: 'https://manyan.test', hostname: 'manyan.test' })
  __resetAnalyticsForTests()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('readConsent', () => {
  it('ignore un choix enregistré avec une ancienne version de la politique', () => {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify({ v: CONSENT_VERSION - 1, analytics: true, clarity: true }))
    expect(readConsent()).toBeNull()
  })

  it('relit un choix valide', () => {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify({ v: CONSENT_VERSION, analytics: true, clarity: false }))
    expect(readConsent()).toEqual({ analytics: true, clarity: false })
  })
})

describe('analyticsPath', () => {
  it('retire la query string et garde le slug du salon', () => {
    expect(analyticsPath(booking)).toBe('/booking/salon-awa')
  })

  it('remplace le token par le modèle de route', () => {
    expect(analyticsPath(rdv)).toBe('/rdv/:token')
  })
})

describe('trackRoute', () => {
  it('ne charge rien sans consentement', () => {
    trackRoute(landing)
    expect(scripts()).toEqual([])
  })

  it('charge GA et Clarity sur la page d’accueil après accord', () => {
    saveConsent({ analytics: true, clarity: true }, landing)
    expect(scripts()).toEqual([
      expect.stringContaining('googletagmanager.com/gtag/js?id=G-TEST123'),
      expect.stringContaining('clarity.ms/tag/clar123'),
    ])
    expect(pageViews()).toEqual(['https://manyan.test/'])
  })

  it('attend que le navigateur soit libre pour télécharger les scripts, sans perdre la page vue', () => {
    saveConsent({ analytics: true, clarity: true }, landing)
    expect(injectedScripts()).toEqual([])
    expect(pageViews()).toEqual(['https://manyan.test/'])
    expect(scripts()).toHaveLength(2)
  })

  it('n’envoie jamais le token de rendez-vous à GA', () => {
    saveConsent({ analytics: true, clarity: true }, rdv)
    expect(pageViews()).toEqual(['https://manyan.test/rdv/:token'])
    expect(scripts().some((s) => s.includes('clarity'))).toBe(false)
  })

  it('coupe GA dans l’espace connecté', () => {
    saveConsent({ analytics: true, clarity: false }, booking)
    trackRoute(dashboard)
    expect(window[`ga-disable-${GA}`]).toBe(true)
    expect(pageViews()).toEqual(['https://manyan.test/booking/salon-awa'])
  })

  it('recharge la page en quittant l’accueil une fois Clarity chargé', () => {
    saveConsent({ analytics: false, clarity: true }, landing)
    trackRoute(route('/login', { analytics: 'ga' }))
    expect(reload).toHaveBeenCalledOnce()
  })

  it('ne charge rien si les IDs ne sont pas configurés', () => {
    vi.stubEnv('VITE_GA_ID', '')
    vi.stubEnv('VITE_CLARITY_ID', '')
    saveConsent({ analytics: true, clarity: true }, landing)
    expect(scripts()).toEqual([])
  })
})

describe('saveConsent', () => {
  it('recharge la page quand le visiteur retire son accord', () => {
    saveConsent({ analytics: true, clarity: false }, landing)
    saveConsent({ analytics: false, clarity: false }, landing)
    expect(reload).toHaveBeenCalledOnce()
    expect(readConsent()).toEqual({ analytics: false, clarity: false })
  })
})
