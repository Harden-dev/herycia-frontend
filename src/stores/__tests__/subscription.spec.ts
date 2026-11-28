import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios'
import type * as SubscriptionService from '@/services/subscription.service'
import type { SubscriptionDetailData } from '@/types/plan'

const service = vi.hoisted(() => ({
  fetchSubscriptionDetail: vi.fn<typeof SubscriptionService.fetchSubscriptionDetail>(),
  initializeSubscriptionPayment: vi.fn<typeof SubscriptionService.initializeSubscriptionPayment>(),
}))
vi.mock('@/services/subscription.service', () => service)

import { useSubscriptionStore } from '@/stores/subscription'

const detail = {
  subscription: {
    id: 'sub-1',
    status: 'trial',
    is_trial: true,
    trial_ends_at: null,
    ends_at: null,
    plan: {
      code: 'basic',
      name: 'Basic',
      price_fcfa: 5000,
      max_employees: 5,
      has_analytics: false,
      has_online_booking: true,
    },
  },
  usage: null,
} as unknown as SubscriptionDetailData

function forbiddenError() {
  const config = { headers: new AxiosHeaders() } as InternalAxiosRequestConfig
  return new AxiosError('Forbidden', 'ERR_BAD_REQUEST', config, null, {
    status: 403,
    statusText: 'Forbidden',
    data: { success: false, message: 'Forbidden' },
    headers: {},
    config,
  })
}

describe('subscription store — chargement du détail', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    service.fetchSubscriptionDetail.mockReset()
  })

  it('partage une seule requête entre des appels simultanés', async () => {
    service.fetchSubscriptionDetail.mockResolvedValue({ success: true, message: '', data: detail })
    const store = useSubscriptionStore()

    await Promise.all([store.load(), store.ensureLoaded(), store.load()])

    expect(service.fetchSubscriptionDetail).toHaveBeenCalledTimes(1)
    expect(store.loaded).toBe(true)
  })

  it('ne redemande pas une fois chargé (ensureLoaded)', async () => {
    service.fetchSubscriptionDetail.mockResolvedValue({ success: true, message: '', data: detail })
    const store = useSubscriptionStore()

    await store.ensureLoaded()
    await store.ensureLoaded()

    expect(service.fetchSubscriptionDetail).toHaveBeenCalledTimes(1)
  })

  it("n'insiste plus après un 403, jusqu'au clear()", async () => {
    service.fetchSubscriptionDetail.mockRejectedValue(forbiddenError())
    const store = useSubscriptionStore()

    await store.load()
    await store.load()
    await store.ensureLoaded()

    expect(service.fetchSubscriptionDetail).toHaveBeenCalledTimes(1)
    expect(store.forbidden).toBe(true)

    store.clear()
    await store.load()
    expect(service.fetchSubscriptionDetail).toHaveBeenCalledTimes(2)
  })
})
