<template>
  <div class="bars" role="list" :aria-label="ariaLabel">
    <button
      v-for="bar in normalized"
      :key="bar.id"
      type="button"
      class="bars__row"
      :class="{ 'bars__row--active': bar.id === selected }"
      :title="bar.title"
      :aria-pressed="bar.id === selected"
      @click="$emit('select', bar.id)"
    >
      <div class="bars__label text-capitalize">{{ bar.label }}</div>
      <div class="bars__track">
        <div
          class="bars__fill"
          :style="{ width: `${bar.width}%`, background: bar.color || 'var(--fg-primary)' }"
        />
      </div>
      <div class="bars__value">{{ bar.valueLabel }}</div>
    </button>
    <p v-if="!normalized.length" class="bars__empty">Sin datos mensuales</p>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { formatMoney, formatMonthLabel } from '@/utils/money'

const props = defineProps({
  items: { type: Array, default: () => [] },
  selected: { type: String, default: null }
})

defineEmits(['select'])

const normalized = computed(() => {
  const max = Math.max(...props.items.map((i) => Number(i.total ?? i.value ?? 0)), 1)
  return props.items.map((item) => {
    const value = Number(item.total ?? item.value ?? 0)
    const label = item.label || formatMonthLabel(item.month || item.id)
    return {
      id: item.month || item.id || label,
      label: label.length > 12 ? label.slice(0, 3) + ' ' + label.slice(-4) : label,
      width: Math.max(4, (value / max) * 100),
      valueLabel: formatMoney(value, { compact: true }),
      title: `Ver ${label}: ${formatMoney(value)}`,
      color: item.color
    }
  })
})

const ariaLabel = computed(() => 'Gastos por mes. Tocá un mes para ver el detalle.')
</script>

<style scoped>
.bars__row {
  display: grid;
  grid-template-columns: 72px 1fr 64px;
  gap: 8px;
  align-items: center;
  margin-bottom: 10px;
  width: 100%;
  border: 0;
  background: transparent;
  padding: 6px 4px;
  border-radius: 10px;
  cursor: pointer;
  text-align: left;
  color: inherit;
  font: inherit;
  transition: background 0.15s ease;
}
.bars__row:hover,
.bars__row--active {
  background: var(--fg-primary-soft);
}
.bars__label,
.bars__value {
  font-size: 0.78rem;
  color: var(--fg-muted);
}
.bars__value {
  text-align: right;
  font-variant-numeric: tabular-nums;
  color: var(--fg-ink);
  font-weight: 600;
}
.bars__track {
  height: 10px;
  border-radius: 999px;
  background: rgba(27, 122, 110, 0.15);
  overflow: hidden;
}
.bars__fill {
  height: 100%;
  border-radius: inherit;
  transition: width 0.35s ease;
}
.bars__empty {
  margin: 0;
  color: var(--fg-muted);
  font-size: 0.9rem;
}
</style>
