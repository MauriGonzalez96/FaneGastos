<template>
  <span class="money-text" :class="toneClass">{{ formatted }}</span>
</template>

<script setup>
import { computed } from 'vue'
import { formatMoney } from '@/utils/money'

const props = defineProps({
  value: { type: [Number, String], default: 0 },
  tone: { type: String, default: 'default' }, // default | positive | negative | muted
  compact: { type: Boolean, default: false }
})

const formatted = computed(() => formatMoney(props.value, { compact: props.compact }))
const toneClass = computed(() => `money-text--${props.tone}`)
</script>

<style scoped>
.money-text {
  font-variant-numeric: tabular-nums;
  font-weight: 650;
}
.money-text--positive { color: var(--fg-success); }
.money-text--negative { color: var(--fg-danger); }
.money-text--muted { color: var(--fg-muted); font-weight: 500; }
</style>
