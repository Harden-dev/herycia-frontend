<script setup lang="ts">
import BrandLogo from '@/components/brand/BrandLogo.vue'
import { isAnalyticsConfigured, openCookiePreferences } from '@/lib/analytics'

const links = [
  { href: '/#reservation', label: 'Parcours client' },
  { href: '/#au-salon', label: 'Au salon' },
  { href: '/#tarifs', label: 'Tarifs' },
]
</script>

<template>
  <footer class="landing-dark px-4 py-12 md:px-10">
    <div class="mx-auto flex max-w-6xl flex-col gap-8 md:flex-row md:items-start md:justify-between">
      <div class="max-w-xs">
        <BrandLogo size="lg" />
        <p class="mt-3 text-sm text-white/60">
          Conçu pour les salons de coiffure en Côte d’Ivoire.
        </p>
      </div>
      <nav class="flex flex-wrap gap-x-8 gap-y-3 text-sm" aria-label="Pied de page">
        <RouterLink v-for="link in links" :key="link.href" :to="link.href" class="text-white/70 hover:text-white">
          {{ link.label }}
        </RouterLink>
        <RouterLink to="/login" class="text-white/70 hover:text-white">Se connecter</RouterLink>
        <RouterLink to="/register" class="text-white/70 hover:text-white">Créer un compte</RouterLink>
        <RouterLink to="/politique-de-confidentialite" class="text-white/70 hover:text-white">Confidentialité</RouterLink>
        <button
          v-if="isAnalyticsConfigured()"
          type="button"
          class="text-white/70 hover:text-white"
          @click="openCookiePreferences"
        >
          Gérer les cookies
        </button>
      </nav>
    </div>
    <p class="mx-auto mt-10 max-w-6xl border-t border-white/10 pt-6 text-xs text-white/50">
      © {{ new Date().getFullYear() }} MANYAN
    </p>
  </footer>
</template>
