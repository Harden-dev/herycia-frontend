<script setup lang="ts">
import { computed } from 'vue'
import { useWindowScroll } from '@vueuse/core'
import BrandLogo from '@/components/brand/BrandLogo.vue'
import LandingButton from '@/components/landing/LandingButton.vue'

const links = [
  { href: '/#reservation', label: 'Parcours client' },
  { href: '/#au-salon', label: 'Au salon' },
  { href: '/#tarifs', label: 'Tarifs' },
]

/** Fond translucide + ombre douce dès qu'on quitte le haut de page. */
const { y } = useWindowScroll()
const scrolled = computed(() => y.value > 8)
</script>

<template>
  <header
    class="sticky top-0 z-50 border-b px-4 transition-[background-color,border-color,box-shadow] duration-300 ease-[var(--ease-out-quart)] md:px-10"
    :class="
      scrolled
        ? 'border-foreground/10 bg-[#f6f2ea]/80 shadow-[0_6px_24px_-12px_rgb(0_0_0_/_0.18)] backdrop-blur-md'
        : 'border-foreground/10 bg-[#f6f2ea]'
    "
  >
    <div class="mx-auto flex max-w-6xl items-center justify-between gap-4 py-3">
      <RouterLink to="/" class="rounded-lg" aria-label="MANYAN, accueil">
        <BrandLogo size="lg" />
      </RouterLink>

      <nav class="hidden items-center gap-7 md:flex" aria-label="Sections">
        <RouterLink
          v-for="link in links"
          :key="link.href"
          :to="link.href"
          class="relative text-sm text-muted-foreground transition-colors duration-200 after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-right after:scale-x-0 after:bg-primary-500 after:transition-transform after:duration-300 after:ease-[var(--ease-out-expo)] hover:text-foreground hover:after:origin-left hover:after:scale-x-100"
        >
          {{ link.label }}
        </RouterLink>
      </nav>

      <div class="flex shrink-0 items-center gap-1 sm:gap-2">
        <LandingButton variant="ghost">
          <RouterLink to="/login">Se connecter</RouterLink>
        </LandingButton>
        <LandingButton variant="primary" class="h-9 px-3 text-sm sm:px-4">
          <RouterLink to="/register">Essayer 7 jours</RouterLink>
        </LandingButton>
      </div>
    </div>
  </header>
</template>
