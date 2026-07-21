<template>
  <q-page class="fg-page">
    <header class="q-mb-md">
      <h1 class="fg-title">Agregar gasto</h1>
      <p class="fg-subtitle">Registrá un movimiento en segundos</p>
    </header>

    <section class="fg-card">
      <q-banner v-if="!store.categories.length" class="bg-orange-1 text-orange-10 q-mb-md" rounded>
        Primero creá al menos una categoría.
        <template #action>
          <q-btn flat color="orange-10" label="Ir a categorías" to="/categorias" />
        </template>
      </q-banner>

      <q-form greedy class="q-gutter-md" @submit.prevent="onSubmit">
        <q-input
          v-model.number="form.amount"
          type="number"
          label="Monto (ARS)"
          prefix="$"
          step="0.01"
          min="0"
          outlined
          :disable="!store.categories.length"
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
          :disable="!store.categories.length"
          :rules="[val => !!val || 'Elegí una categoría']"
        />

        <q-input
          v-model="form.date"
          type="date"
          label="Fecha"
          outlined
          :rules="[val => !!val || 'Elegí una fecha']"
        />

        <q-input
          v-model="form.note"
          type="textarea"
          label="Nota (opcional)"
          outlined
          autogrow
          maxlength="120"
          counter
        />

        <div class="row q-gutter-sm">
          <q-btn
            type="submit"
            class="fg-primary"
            label="Guardar gasto"
            unelevated
            :disable="!store.categories.length"
            :loading="saving"
          />
          <q-btn flat color="grey-8" label="Limpiar" @click="resetForm" />
        </div>
      </q-form>
    </section>
  </q-page>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useQuasar } from 'quasar'
import { useGastosStore } from '@/stores/gastos-store'
import { todayLocalISO } from '@/utils/money'

const $q = useQuasar()
const store = useGastosStore()
const saving = ref(false)

const form = reactive({
  amount: null,
  categoryId: null,
  date: todayLocalISO(),
  note: ''
})

const categoryOptions = computed(() =>
  store.categories.map((c) => ({ label: c.name, value: c.id }))
)

function resetForm () {
  form.amount = null
  form.categoryId = null
  form.date = todayLocalISO()
  form.note = ''
}

async function onSubmit () {
  saving.value = true
  try {
    await store.addExpense({ ...form })
    $q.notify({ type: 'positive', message: 'Gasto guardado' })
    resetForm()
  } catch (err) {
    $q.notify({ type: 'negative', message: err.message || 'No se pudo guardar' })
  } finally {
    saving.value = false
  }
}
</script>
