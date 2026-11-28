import axios from 'axios'
import { computed, ref, shallowRef } from 'vue'
import { defineStore } from 'pinia'
import { getApiErrorMessage } from '@/lib/api'
import {
  canPayForPlan,
  getSubscriptionCta,
  hasAnalytics,
  isActive,
  isSubscriptionBlocked,
  isTrial,
  isTrialExpired,
  renewalDaysLeft,
  trialDaysLeft,
} from '@/lib/subscription'
import { fetchPublicPlans } from '@/services/plans.service'
import { fetchSubscriptionDetail } from '@/services/subscription.service'
import type { SubscriptionSummary } from '@/types/auth'
import type {
  PublicPlan,
  SubscriptionDetailData,
  SubscriptionUsage,
} from '@/types/plan'

export const useSubscriptionStore = defineStore('subscription', () => {
  const subscription = ref<SubscriptionSummary | null>(null)
  const usage = ref<SubscriptionUsage | null>(null)
  const publicPlans = ref<PublicPlan[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const upgradeModalOpen = ref(false)
  const blocked = ref(false)
  /** Détail déjà chargé une fois avec succès. */
  const loaded = ref(false)
  /** L'API a répondu 403 : ce rôle n'a pas accès au détail, on ne redemande plus. */
  const forbidden = ref(false)
  /** Requête de détail en cours : les appels simultanés la partagent. */
  let loadRequest: Promise<SubscriptionDetailData | null> | null = null

  /* Paiement d'abonnement : état partagé par tous les boutons « Payer » (bannière, paramètres, dialogue). */
  const paymentPaying = ref(false)
  const paymentError = ref<string | null>(null)
  /** Vrai tant que le délai `Retry-After` d'un 429 n'est pas écoulé. */
  const paymentCooldown = ref(false)
  /** Requête d'initialisation en cours : deux clics simultanés la partagent. */
  const paymentRequest = shallowRef<Promise<void> | null>(null)
  let paymentCooldownTimer: ReturnType<typeof setTimeout> | undefined

  const trialDaysRemaining = computed(() => trialDaysLeft(subscription.value?.trial_ends_at))
  const renewalDaysRemaining = computed(() => renewalDaysLeft(subscription.value?.ends_at ?? null))
  const showTrialBanner = computed(
    () => isTrial(subscription.value) && !isTrialExpired(subscription.value) && !blocked.value,
  )
  const showPaymentCta = computed(() => {
    const cta = getSubscriptionCta(subscription.value)
    return (cta.type === 'pay' || cta.type === 'upgrade') && !blocked.value
  })
  const subscriptionCta = computed(() => getSubscriptionCta(subscription.value))
  const canUseAnalytics = computed(() => hasAnalytics(subscription.value))
  const canAddEmployee = computed(() => {
    if (!usage.value) return true
    if (usage.value.employees_remaining === null) return true
    return usage.value.employees_remaining > 0
  })
  const isActiveBasic = computed(
    () => isActive(subscription.value) && subscription.value?.plan?.code === 'basic',
  )
  const isTrialActive = computed(() => isTrial(subscription.value) && !isTrialExpired(subscription.value))
  const isSubscriptionActive = computed(() => isActive(subscription.value))

  const upgradePlans = computed(() => {
    const current = subscription.value?.plan
    if (!current) return publicPlans.value.filter((p) => p.code !== 'basic')
    return publicPlans.value.filter(
      (p) => p.code !== current.code && p.price_fcfa > current.price_fcfa,
    )
  })

  function applyDetail(data: SubscriptionDetailData) {
    const sub = data.subscription
    subscription.value = {
      id: sub.id,
      status: sub.status,
      is_trial: sub.is_trial,
      trial_ends_at: sub.trial_ends_at ?? null,
      ends_at: sub.ends_at ?? null,
      plan: {
        code: sub.plan.code,
        name: sub.plan.name,
        price_fcfa: sub.plan.price_fcfa,
        max_employees: sub.plan.max_employees,
        has_analytics: sub.plan.has_analytics,
        has_online_booking: sub.plan.has_online_booking,
      },
    }
    usage.value = data.usage
    blocked.value = isSubscriptionBlocked(subscription.value)
  }

  function setSubscription(data: SubscriptionSummary | null) {
    subscription.value = data
    if (data) blocked.value = isSubscriptionBlocked(data)
  }

  function updateFromSummary(data: SubscriptionSummary) {
    subscription.value = {
      ...subscription.value,
      ...data,
      plan: { ...subscription.value?.plan, ...data.plan },
    }
    blocked.value = isSubscriptionBlocked(subscription.value)
  }

  /** Recharge le détail. Partage la requête en cours et n'insiste pas après un 403. */
  function load(): Promise<SubscriptionDetailData | null> {
    if (forbidden.value) return Promise.resolve(null)
    if (loadRequest) return loadRequest
    loading.value = true
    error.value = null
    loadRequest = (async () => {
      try {
        const response = await fetchSubscriptionDetail()
        if (!response.success) throw new Error(response.message)
        applyDetail(response.data)
        loaded.value = true
        return response.data
      } catch (e) {
        if (axios.isAxiosError(e) && e.response?.status === 403) forbidden.value = true
        error.value = getApiErrorMessage(e)
        return null
      } finally {
        loading.value = false
        loadRequest = null
      }
    })()
    return loadRequest
  }

  /** Charge le détail seulement s'il ne l'a pas encore été. */
  async function ensureLoaded() {
    if (loaded.value || forbidden.value) return
    await load()
  }

  async function ensurePublicPlans() {
    if (publicPlans.value.length) return publicPlans.value
    const response = await fetchPublicPlans()
    if (response.success) publicPlans.value = response.data
    return publicPlans.value
  }

  function getPlanByCode(code: string): PublicPlan | undefined {
    return publicPlans.value.find((p) => p.code === code)
  }

  function canCheckoutPlan(planCode: string): boolean {
    return canPayForPlan(subscription.value, planCode)
  }

  function openUpgradeModal() {
    void ensurePublicPlans()
    upgradeModalOpen.value = true
  }

  function blockPaymentFor(seconds: number) {
    clearTimeout(paymentCooldownTimer)
    paymentCooldown.value = true
    paymentCooldownTimer = setTimeout(() => {
      paymentCooldown.value = false
    }, seconds * 1000)
  }

  function setBlocked(value: boolean) {
    blocked.value = value
  }

  function clear() {
    subscription.value = null
    usage.value = null
    publicPlans.value = []
    error.value = null
    blocked.value = false
    loaded.value = false
    forbidden.value = false
    upgradeModalOpen.value = false
    paymentError.value = null
  }

  return {
    subscription,
    usage,
    loaded,
    forbidden,
    ensureLoaded,
    publicPlans,
    loading,
    error,
    upgradeModalOpen,
    blocked,
    paymentPaying,
    paymentError,
    paymentCooldown,
    paymentRequest,
    trialDaysRemaining,
    renewalDaysRemaining,
    showTrialBanner,
    showPaymentCta,
    subscriptionCta,
    canUseAnalytics,
    canAddEmployee,
    isActiveBasic,
    isTrialActive,
    isSubscriptionActive,
    upgradePlans,
    setSubscription,
    updateFromSummary,
    applyDetail,
    load,
    ensurePublicPlans,
    getPlanByCode,
    canCheckoutPlan,
    openUpgradeModal,
    setBlocked,
    blockPaymentFor,
    clear,
  }
})
