<template>
  <q-item class="expense-item" clickable v-ripple>
    <q-item-section avatar>
      <div class="expense-item__dot" :style="{ background: color }" aria-hidden="true" />
    </q-item-section>
    <q-item-section @click="$emit('edit', expense)">
      <q-item-label class="text-weight-medium">{{ categoryName }}</q-item-label>
      <q-item-label caption>
        {{ expense.date }}
        <span v-if="expense.note"> · {{ expense.note }}</span>
      </q-item-label>
    </q-item-section>
    <q-item-section side>
      <div class="row items-center no-wrap q-gutter-xs">
        <MoneyText :value="expense.amount" />
        <q-btn
          flat dense round color="primary" icon="edit"
          aria-label="Editar gasto"
          @click.stop="$emit('edit', expense)"
        />
        <q-btn
          flat dense round color="negative" icon="delete"
          aria-label="Eliminar gasto"
          @click.stop="$emit('delete', expense)"
        />
      </div>
    </q-item-section>
  </q-item>
</template>

<script setup>
import { computed } from 'vue'
import MoneyText from '@/components/MoneyText.vue'
import { useGastosStore } from '@/stores/gastos-store'

const props = defineProps({
  expense: { type: Object, required: true }
})

defineEmits(['edit', 'delete'])

const store = useGastosStore()
const categoryName = computed(
  () => store.categoryById(props.expense.categoryId)?.name || 'Sin categoría'
)
const color = computed(
  () => store.categoryById(props.expense.categoryId)?.color || '#9E9E9E'
)
</script>

<style scoped>
.expense-item {
  border-radius: var(--fg-radius-sm);
  transition: background 0.15s ease;
}
.expense-item__dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}
</style>
