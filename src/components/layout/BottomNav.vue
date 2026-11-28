<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { IconPlus } from '@tabler/icons-vue'
import { motion } from 'motion-v'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { mobileMoreNavItems, mobilePrimaryNavItems } from '@/lib/app-navigation'
import { useAuthStore } from '@/stores/auth'
import { useSubscriptionStore } from '@/stores/subscription'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const subscriptionStore = useSubscriptionStore()

const moreOpen = ref(false)

const primaryItems = computed(() =>
  mobilePrimaryNavItems(authStore.role, subscriptionStore.canUseAnalytics),
)

const moreItems = computed(() =>
  mobileMoreNavItems(authStore.role, subscriptionStore.canUseAnalytics),
)

const morePaths = computed(() => moreItems.value.map((item) => item.to))

function isActive(path: string) {
  return route.path === path || route.path.startsWith(`${path}/`)
}

const isMoreActive = computed(() => morePaths.value.some((path) => isActive(path)))

function openMore() {
  moreOpen.value = true
}

function navigateMore(to: string) {
  moreOpen.value = false
  void router.push(to)
}
</script>

<template>
  <nav
    class="fixed inset-x-0 bottom-0 z-50 flex border-t border-border bg-card md:hidden"
    aria-label="Navigation principale"
  >
    <RouterLink
      v-for="item in primaryItems"
      :key="item.to"
      :to="item.to"
      class="relative flex flex-1 cursor-pointer flex-col items-center gap-1 py-2 text-[11px] transition-colors duration-150 active:[&>svg]:scale-90"
      :class="isActive(item.to) ? 'text-primary-800' : 'text-muted-foreground'"
      :aria-label="item.label"
    >
      <motion.span
        v-if="isActive(item.to)"
        layout-id="bottomnav-active"
        class="absolute inset-x-1/4 top-0 h-0.5 rounded-full bg-primary-500"
        :transition="{ type: 'spring', stiffness: 500, damping: 38 }"
      />
      <component
        :is="item.icon"
        :size="20"
        :stroke-width="isActive(item.to) ? 1.9 : 1.5"
        class="transition-transform duration-300 ease-[var(--ease-spring)]"
        :class="isActive(item.to) && '-translate-y-px'"
      />
      <span>{{ item.label }}</span>
    </RouterLink>

    <button
      type="button"
      class="relative flex flex-1 cursor-pointer flex-col items-center gap-1 py-2 text-[11px] transition-colors duration-150 active:[&>svg]:scale-90"
      :class="isMoreActive ? 'text-primary-800' : 'text-muted-foreground'"
      aria-label="Plus d'options"
      @click="openMore"
    >
      <motion.span
        v-if="isMoreActive"
        layout-id="bottomnav-active"
        class="absolute inset-x-1/4 top-0 h-0.5 rounded-full bg-primary-500"
        :transition="{ type: 'spring', stiffness: 500, damping: 38 }"
      />
      <IconPlus
        :size="20"
        :stroke-width="1.5"
        class="transition-transform duration-300 ease-[var(--ease-out-expo)]"
        :class="moreOpen && 'rotate-45'"
      />
      <span>Plus</span>
    </button>
  </nav>

  <Sheet v-model:open="moreOpen">
    <SheetContent side="bottom" class="rounded-t-2xl px-4 pb-8 pt-6">
      <SheetHeader class="mb-4 text-left">
        <SheetTitle>Menu</SheetTitle>
      </SheetHeader>

      <div class="grid gap-1">
        <button
          v-for="(item, index) in moreItems"
          :key="item.to"
          type="button"
          :style="{ '--i': index + 2 }"
          class="m-rise flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition-colors hover:bg-success-50"
          :class="isActive(item.to) ? 'bg-success-50 font-medium text-success-800' : 'text-foreground'"
          @click="navigateMore(item.to)"
        >
          <component :is="item.icon" :size="20" :stroke-width="1.5" />
          {{ item.label }}
        </button>
      </div>
    </SheetContent>
  </Sheet>
</template>
