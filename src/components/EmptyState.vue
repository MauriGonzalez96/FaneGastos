<template>
  <div class="empty-state fg-card" role="status">
    <q-icon :name="icon" size="42px" class="empty-state__icon" aria-hidden="true" />
    <h3 class="empty-state__title">{{ title }}</h3>
    <p class="empty-state__text">{{ description }}</p>
    <div v-if="$slots.action" class="q-mt-md">
      <slot name="action" />
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  icon: { type: String, default: 'inbox' }
})
</script>

<style scoped>
.empty-state {
  text-align: center;
  padding: 28px 18px;
}
.empty-state__icon {
  color: var(--fg-primary);
  opacity: 0.85;
}
.empty-state__title {
  margin: 12px 0 6px;
  font-size: 1.05rem;
}
.empty-state__text {
  margin: 0;
  color: var(--fg-muted);
  font-size: 0.92rem;
}
</style>
