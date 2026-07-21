<template>
  <div class="donut" role="img" :aria-label="ariaLabel">
    <svg viewBox="0 0 42 42" class="donut__svg">
      <circle
        class="donut__track"
        cx="21"
        cy="21"
        r="15.915"
        fill="transparent"
        stroke="currentColor"
        stroke-width="5"
      />
      <circle
        v-for="(slice, idx) in slices"
        :key="slice.id"
        class="donut__slice"
        cx="21"
        cy="21"
        r="15.915"
        fill="transparent"
        :stroke="slice.color"
        stroke-width="5"
        :stroke-dasharray="`${slice.pct} ${100 - slice.pct}`"
        :stroke-dashoffset="slice.offset"
      >
        <title>{{ slice.name }}: {{ slice.pct.toFixed(1) }}%</title>
      </circle>
      <text x="21" y="20.5" text-anchor="middle" class="donut__center-label">Total</text>
      <text x="21" y="25.2" text-anchor="middle" class="donut__center-value">{{ centerText }}</text>
    </svg>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { formatMoney } from '@/utils/money'

const props = defineProps({
  items: { type: Array, default: () => [] } // { id, name, color, total }
})

const total = computed(() =>
  props.items.reduce((s, i) => s + Number(i.total || 0), 0)
)

const slices = computed(() => {
  let cursor = 25
  if (!total.value) return []
  return props.items.map((item) => {
    const pct = (Number(item.total) / total.value) * 100
    const slice = {
      id: item.categoryId || item.id || item.name,
      name: item.name,
      color: item.color,
      pct,
      offset: cursor
    }
    cursor -= pct
    return slice
  })
})

const centerText = computed(() => formatMoney(total.value, { compact: true }))
const ariaLabel = computed(() =>
  props.items.length
    ? `Gráfico por categoría. Total ${centerText.value}`
    : 'Sin datos para el gráfico'
)
</script>

<style scoped>
.donut {
  width: 100%;
  max-width: 220px;
  margin: 0 auto;
  color: var(--fg-border);
}
.donut__svg {
  width: 100%;
  height: auto;
  transform: rotate(-90deg);
}
.donut__center-label,
.donut__center-value {
  transform: rotate(90deg);
  transform-origin: 21px 21px;
  fill: var(--fg-ink);
  font-size: 2.4px;
}
.donut__center-value {
  font-size: 3.2px;
  font-weight: 700;
}
.donut__center-label {
  fill: var(--fg-muted);
}
.donut__slice {
  transition: stroke-dasharray 0.35s ease;
}
</style>
