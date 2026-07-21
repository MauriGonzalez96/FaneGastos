<template>
  <q-dialog :model-value="modelValue" persistent @update:model-value="onToggle">
    <q-card class="edit-card">
      <q-card-section>
        <div class="text-h6">{{ expense ? 'Editar gasto' : 'Nuevo gasto' }}</div>
      </q-card-section>

      <q-card-section class="q-pt-none">
        <q-form greedy class="q-gutter-md" @submit.prevent="onSubmit">
          <q-input
            v-model.number="form.amount"
            type="number"
            label="Monto (ARS)"
            prefix="$"
            step="0.01"
            min="0"
            outlined
            dense
            hide-bottom-space
            :rules="[
              val => (val !== null && val !== '' && Number(val) > 0) || 'Ingresá un monto mayor a 0'
            ]"
          />

          <q-select
            v-model="form.categoryId"
            :options="categoryOptions"
            label="Categoría"
            emit-value
            map-options
            outlined
            dense
            hide-bottom-space
            :rules="[val => !!val || 'Elegí una categoría']"
          />

          <q-input
            v-model="form.date"
            type="date"
            label="Fecha"
            outlined
            dense
            hide-bottom-space
            :rules="[val => !!val || 'Elegí una fecha']"
          />

          <q-input
            v-model="form.note"
            type="textarea"
            label="Nota (opcional)"
            outlined
            dense
            autogrow
            maxlength="120"
            counter
          />

          <div class="row justify-end q-gutter-sm">
            <q-btn flat label="Cancelar" color="grey-8" v-close-popup />
            <q-btn type="submit" class="fg-primary" label="Guardar" unelevated />
          </div>
        </q-form>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, reactive, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useGastosStore } from '@/stores/gastos-store'
import { todayLocalISO } from '@/utils/money'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  expense: { type: Object, default: null }
})

const emit = defineEmits(['update:modelValue', 'saved'])
const $q = useQuasar()
const store = useGastosStore()

const form = reactive({
  amount: null,
  categoryId: null,
  date: todayLocalISO(),
  note: ''
})

const categoryOptions = computed(() =>
  store.categories.map((c) => ({ label: c.name, value: c.id }))
)

watch(
  () => [props.modelValue, props.expense],
  () => {
    if (!props.modelValue) return
    if (props.expense) {
      form.amount = props.expense.amount
      form.categoryId = props.expense.categoryId
      form.date = props.expense.date
      form.note = props.expense.note || ''
    } else {
      form.amount = null
      form.categoryId = null
      form.date = todayLocalISO()
      form.note = ''
    }
  },
  { immediate: true }
)

function onToggle (value) {
  emit('update:modelValue', value)
}

async function onSubmit () {
  try {
    if (props.expense?.id) {
      await store.updateExpense(props.expense.id, { ...form })
      $q.notify({ type: 'positive', message: 'Gasto actualizado' })
    } else {
      await store.addExpense({ ...form })
      $q.notify({ type: 'positive', message: 'Gasto guardado' })
    }
    emit('saved')
    emit('update:modelValue', false)
  } catch (err) {
    $q.notify({ type: 'negative', message: err.message || 'No se pudo guardar' })
  }
}
</script>

<style scoped>
.edit-card {
  min-width: 320px;
  max-width: 480px;
  width: 92vw;
  border-radius: var(--fg-radius);
}
</style>
