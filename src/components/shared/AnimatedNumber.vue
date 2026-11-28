<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'

/**
 * Affiche une valeur en faisant défiler son premier nombre de l'ancienne à la
 * nouvelle valeur (ex. « 125 000 F CFA »). Le texte d'origine est rendu tel
 * quel à la fin : le formatage métier reste la seule source de vérité.
 */
const props = withDefaults(
  defineProps<{
    value: string | number
    duration?: number
  }>(),
  { duration: 900 },
)

/** Premier nombre entier, séparateurs de milliers (espaces, points) compris. */
const NUMBER_RUN = /\d(?:[\d\s  .]*\d)?/

const display = ref(String(props.value))
let frame = 0
let from = 0

function parse(text: string) {
  const match = text.match(NUMBER_RUN)
  if (!match) return null
  const digits = match[0].replace(/\D/g, '')
  if (digits.length > 15) return null
  const separator = match[0].match(/\D/)?.[0] ?? ''
  return { run: match[0], target: Number(digits), separator }
}

function group(n: number, separator: string) {
  const s = String(n)
  return separator ? s.replace(/\B(?=(\d{3})+(?!\d))/g, separator) : s
}

function animate(text: string) {
  cancelAnimationFrame(frame)
  const parsed = parse(text)
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (!parsed || reduced || parsed.target === from) {
    display.value = text
    if (parsed) from = parsed.target
    return
  }

  const start = performance.now()
  const origin = from
  const { run, target, separator } = parsed
  // Ease-out expo : départ vif, arrivée en douceur sur la valeur exacte.
  const ease = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t))

  const tick = (now: number) => {
    const t = Math.min((now - start) / props.duration, 1)
    const current = Math.round(origin + (target - origin) * ease(t))
    display.value = t === 1 ? text : text.replace(run, group(current, separator))
    if (t < 1) frame = requestAnimationFrame(tick)
  }
  from = target
  frame = requestAnimationFrame(tick)
}

watch(
  () => String(props.value),
  (text) => animate(text),
  { immediate: true },
)

onBeforeUnmount(() => cancelAnimationFrame(frame))
</script>

<template>
  <span class="relative tabular-nums">
    <span aria-hidden="true">{{ display }}</span>
    <span class="sr-only">{{ value }}</span>
  </span>
</template>
