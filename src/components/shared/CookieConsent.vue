<script setup lang="ts">
/**
 * Bandeau de consentement : visible seulement sur les pages suivies (meta.analytics)
 * quand le visiteur n'a pas encore choisi, ou quand il rouvre ses préférences.
 * La logique (stockage, chargement des scripts) vit dans @/lib/analytics.
 */
import { computed, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { BarChart3, ChevronDown, Cookie, MousePointerClick, ShieldCheck } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import {
  consent,
  isAnalyticsConfigured,
  isClarityConfigured,
  isGaConfigured,
  preferencesOpen,
  saveConsent,
  type ConsentChoices,
} from '@/lib/analytics'

type ChoiceKey = keyof ConsentChoices

const route = useRoute()
const showDetails = ref(false)
const draft = reactive<ConsentChoices>({ analytics: false, clarity: false })

const isVisible = computed(
  () =>
    isAnalyticsConfigured() &&
    Boolean(route.meta.analytics) &&
    (consent.value === null || preferencesOpen.value),
)

const options = computed(() =>
  [
    {
      key: 'analytics' as ChoiceKey,
      enabled: isGaConfigured(),
      label: 'Mesure d’audience (Google Analytics)',
      description: 'Pages vues et origine des visites, sans publicité ciblée.',
      icon: BarChart3,
    },
    {
      key: 'clarity' as ChoiceKey,
      enabled: isClarityConfigured(),
      label: 'Amélioration du site (Microsoft Clarity)',
      description: 'Parcours anonymisés sur la page d’accueil, champs de saisie masqués.',
      icon: MousePointerClick,
    },
  ].filter((option) => option.enabled),
)

const toolNames = computed(() =>
  options.value.map((o) => (o.key === 'analytics' ? 'Google Analytics' : 'Microsoft Clarity')).join(' et '),
)

// À la réouverture, les interrupteurs reprennent le choix enregistré.
watch(
  preferencesOpen,
  (open) => {
    if (!open) return
    draft.analytics = consent.value?.analytics ?? false
    draft.clarity = consent.value?.clarity ?? false
    showDetails.value = true
  },
  { immediate: true },
)

function save(choices: ConsentChoices) {
  showDetails.value = false
  saveConsent(choices, route)
}

function close() {
  preferencesOpen.value = false
  showDetails.value = false
}
</script>

<template>
  <Transition
    enter-active-class="transition duration-300 ease-out motion-reduce:transition-none"
    enter-from-class="translate-y-6 opacity-0"
    leave-active-class="transition duration-200 ease-in motion-reduce:transition-none"
    leave-to-class="translate-y-6 opacity-0"
  >
    <section
      v-if="isVisible"
      role="dialog"
      aria-labelledby="cookie-title"
      aria-describedby="cookie-desc"
      class="pointer-events-none fixed inset-x-0 bottom-0 z-50 p-3 sm:p-6"
    >
      <div
        class="pointer-events-auto mx-auto max-w-2xl rounded-xl border bg-background/95 p-5 text-foreground shadow-xl shadow-black/10 backdrop-blur sm:p-6"
      >
        <div class="flex items-start gap-4">
          <div
            class="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
          >
            <Cookie class="size-5" aria-hidden="true" />
          </div>
          <div class="min-w-0 flex-1">
            <h2 id="cookie-title" class="font-display text-base font-semibold">
              Vos cookies, votre choix
            </h2>
            <p id="cookie-desc" class="mt-1 text-sm leading-relaxed text-muted-foreground">
              Nous utilisons {{ toolNames }} pour comprendre comment le site est utilisé et
              l’améliorer. Ces outils ne démarrent qu’avec votre accord, et jamais dans l’espace
              de gestion des salons.
              <RouterLink
                v-if="route.name !== 'privacy'"
                to="/politique-de-confidentialite"
                class="font-medium text-foreground underline underline-offset-2 hover:no-underline"
              >
                En savoir plus
              </RouterLink>
            </p>
          </div>
        </div>

        <ul v-if="showDetails" class="mt-5 space-y-2">
          <li class="flex items-center gap-3 rounded-lg border bg-muted/50 p-3">
            <ShieldCheck class="size-5 shrink-0 text-primary" aria-hidden="true" />
            <div class="min-w-0 flex-1">
              <p class="text-sm font-medium">Nécessaires</p>
              <p class="text-xs text-muted-foreground">
                Connexion et préférences d’affichage. Toujours actifs.
              </p>
            </div>
            <span class="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
              Actif
            </span>
          </li>

          <li
            v-for="option in options"
            :key="option.key"
            class="flex items-center gap-3 rounded-lg border p-3"
          >
            <component :is="option.icon" class="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <div class="min-w-0 flex-1">
              <p :id="`cookie-${option.key}-label`" class="text-sm font-medium">{{ option.label }}</p>
              <p class="text-xs text-muted-foreground">{{ option.description }}</p>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="draft[option.key]"
              :aria-labelledby="`cookie-${option.key}-label`"
              class="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-reduce:transition-none"
              :class="draft[option.key] ? 'bg-primary' : 'bg-input'"
              @click="draft[option.key] = !draft[option.key]"
            >
              <span
                class="inline-block size-4 rounded-full bg-white shadow transition-transform motion-reduce:transition-none"
                :class="draft[option.key] ? 'translate-x-6' : 'translate-x-1'"
              />
            </button>
          </li>
        </ul>

        <!-- Refuser et Accepter ont le même poids visuel. -->
        <div class="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <!-- Réouverture depuis « Gérer les cookies » : le détail est déjà ouvert, pas de bascule. -->
          <Button
            v-if="!preferencesOpen"
            variant="ghost"
            size="sm"
            class="self-start"
            :aria-expanded="showDetails"
            @click="showDetails = !showDetails"
          >
            Personnaliser
            <ChevronDown
              class="transition-transform motion-reduce:transition-none"
              :class="showDetails && 'rotate-180'"
              aria-hidden="true"
            />
          </Button>

          <div class="flex flex-col gap-2 sm:ml-auto sm:flex-row sm:flex-wrap sm:justify-end">
            <Button v-if="preferencesOpen && consent" variant="ghost" @click="close">Annuler</Button>
            <Button variant="outline" @click="save({ analytics: false, clarity: false })">
              Tout refuser
            </Button>
            <Button v-if="showDetails" variant="outline" @click="save({ ...draft })">
              Enregistrer mes choix
            </Button>
            <Button @click="save({ analytics: true, clarity: true })">Tout accepter</Button>
          </div>
        </div>
      </div>
    </section>
  </Transition>
</template>
