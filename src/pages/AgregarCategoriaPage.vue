<template>
  <q-page class="fg-page">
    <header class="q-mb-md">
      <h1 class="fg-title">Categorías</h1>
      <p class="fg-subtitle">Organizá en qué se va la plata</p>
    </header>

    <section class="fg-card q-mb-md">
      <div v-if="editingId" class="text-subtitle2 text-weight-medium q-mb-sm">
        Editando categoría
      </div>

      <q-form greedy class="q-gutter-md" @submit.prevent="onSubmit">
        <q-input
          v-model="form.name"
          label="Nombre"
          outlined
          maxlength="40"
          counter
          :rules="[
            val => !!String(val || '').trim() || 'Ingresá un nombre',
            val => String(val || '').trim().length >= 2 || 'Mínimo 2 caracteres'
          ]"
        />

        <div class="color-row">
          <q-input
            v-model="form.color"
            label="Color"
            outlined
            class="color-row__input"
            :rules="[val => /^#([0-9A-Fa-f]{6})$/.test(String(val || '')) || 'Usá un color hex (#RRGGBB)']"
            @update:model-value="onHexInput"
          />

          <button
            type="button"
            class="color-swatch"
            :style="{ background: form.color }"
            aria-label="Elegir color"
            title="Elegir color"
            @click="openColorPicker"
          />

          <input
            ref="colorInput"
            v-model="form.color"
            class="color-native"
            type="color"
            tabindex="-1"
            aria-hidden="true"
          >
        </div>

        <div class="preset-row" role="list" aria-label="Colores sugeridos">
          <button
            v-for="preset in presets"
            :key="preset"
            type="button"
            class="preset-dot"
            :class="{ 'preset-dot--active': form.color.toUpperCase() === preset.toUpperCase() }"
            :style="{ background: preset }"
            :aria-label="`Usar color ${preset}`"
            @click="form.color = preset"
          />
        </div>

        <div class="row q-gutter-sm">
          <q-btn
            type="submit"
            class="fg-primary"
            :label="editingId ? 'Guardar cambios' : 'Guardar categoría'"
            unelevated
            :loading="saving"
          />
          <q-btn
            v-if="editingId"
            flat
            color="grey-8"
            label="Cancelar"
            @click="cancelEdit"
          />
        </div>
      </q-form>
    </section>

    <section class="fg-card">
      <div class="fg-section-title">Tus categorías</div>
      <q-list v-if="store.categories.length" separator>
        <q-item v-for="cat in store.categories" :key="cat.id">
          <q-item-section avatar>
            <div class="cat-dot" :style="{ background: cat.color }" />
          </q-item-section>
          <q-item-section>
            <q-item-label>{{ cat.name }}</q-item-label>
            <q-item-label caption>
              {{ store.countExpensesByCategory(cat.id) }} gasto(s)
            </q-item-label>
          </q-item-section>
          <q-item-section side>
            <div class="row no-wrap q-gutter-xs">
              <q-btn
                flat dense round
                color="primary"
                icon="edit"
                aria-label="Editar categoría"
                @click="startEdit(cat)"
              />
              <q-btn
                flat dense round
                color="negative"
                icon="delete"
                aria-label="Eliminar categoría"
                @click="confirmDelete(cat)"
              />
            </div>
          </q-item-section>
        </q-item>
      </q-list>
      <EmptyState
        v-else
        title="Sin categorías"
        description="Creá la primera para empezar a cargar gastos."
        icon="category"
      />
    </section>
  </q-page>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useQuasar } from 'quasar'
import EmptyState from '@/components/EmptyState.vue'
import { useGastosStore } from '@/stores/gastos-store'

const $q = useQuasar()
const store = useGastosStore()
const saving = ref(false)
const colorInput = ref(null)
const editingId = ref(null)

const presets = [
  '#1B7A6E',
  '#2E7D32',
  '#1565C0',
  '#6A1B9A',
  '#EF6C00',
  '#C62828',
  '#00838F',
  '#455A64'
]

const form = reactive({
  name: '',
  color: '#1B7A6E'
})

function openColorPicker () {
  colorInput.value?.click()
}

function onHexInput (value) {
  const raw = String(value || '').trim()
  if (/^#([0-9A-Fa-f]{6})$/.test(raw)) {
    form.color = raw.toUpperCase()
  }
}

function resetForm () {
  editingId.value = null
  form.name = ''
  form.color = '#1B7A6E'
}

function startEdit (cat) {
  editingId.value = cat.id
  form.name = cat.name
  form.color = cat.color || '#1B7A6E'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function cancelEdit () {
  resetForm()
}

async function onSubmit () {
  saving.value = true
  try {
    if (editingId.value) {
      await store.updateCategory(editingId.value, { ...form })
      $q.notify({ type: 'positive', message: 'Categoría actualizada' })
    } else {
      await store.addCategory({ ...form })
      $q.notify({ type: 'positive', message: 'Categoría creada' })
    }
    resetForm()
  } catch (err) {
    $q.notify({ type: 'negative', message: err.message || 'No se pudo guardar' })
  } finally {
    saving.value = false
  }
}

function confirmDelete (cat) {
  const used = store.countExpensesByCategory(cat.id)
  const extra = used
    ? ` Hay ${used} gasto(s) con esta categoría: seguirán existiendo como “Sin categoría”.`
    : ''

  $q.dialog({
    title: 'Eliminar categoría',
    message: `¿Eliminar “${cat.name}”?${extra}`,
    cancel: { flat: true, label: 'Cancelar' },
    ok: { color: 'negative', unelevated: true, label: 'Eliminar' },
    persistent: true
  }).onOk(async () => {
    try {
      if (editingId.value === cat.id) resetForm()
      await store.deleteCategory(cat.id)
      $q.notify({ type: 'positive', message: 'Categoría eliminada' })
    } catch (err) {
      $q.notify({ type: 'negative', message: err.message || 'No se pudo eliminar' })
    }
  })
}
</script>

<style scoped>
.color-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.color-row__input {
  flex: 1;
  min-width: 0;
}

.color-swatch {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.35);
  box-shadow: 0 0 0 1px var(--fg-border);
  flex-shrink: 0;
  cursor: pointer;
  padding: 0;
  margin-top: 2px;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.color-swatch:hover,
.color-swatch:focus-visible {
  transform: scale(1.06);
  outline: none;
  box-shadow: 0 0 0 3px rgba(27, 122, 110, 0.35);
}

.color-native {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}

.preset-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: -4px;
}

.preset-dot {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2px solid transparent;
  cursor: pointer;
  padding: 0;
}

.preset-dot--active {
  border-color: var(--fg-ink);
  box-shadow: 0 0 0 2px var(--fg-card);
}

.cat-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
}
</style>
