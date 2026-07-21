<template>
  <q-layout view="hHh lpR fFf" class="fg-layout">
    <q-header elevated class="fg-header">
      <q-toolbar>
        <q-toolbar-title class="fg-brand" shrink>
          <div class="row items-center no-wrap q-gutter-sm">
            <img
              class="fg-brand__logo"
              src="icons/icon-192x192.png"
              width="32"
              height="32"
              alt=""
              aria-hidden="true"
            >
            <span>FaneGastos</span>
          </div>
        </q-toolbar-title>
        <q-space />
        <q-btn
          flat round dense
          :icon="$q.dark.isActive ? 'light_mode' : 'dark_mode'"
          :aria-label="$q.dark.isActive ? 'Activar modo claro' : 'Activar modo oscuro'"
          @click="onToggleTheme"
        />
        <q-btn flat round dense icon="more_vert" aria-label="Más opciones">
          <q-menu>
            <q-list style="min-width: 200px">
              <q-item clickable v-close-popup @click="exportCsv">
                <q-item-section avatar><q-icon name="download" /></q-item-section>
                <q-item-section>Exportar CSV</q-item-section>
              </q-item>
              <q-item clickable v-close-popup @click="exportExcel">
                <q-item-section avatar><q-icon name="table_view" /></q-item-section>
                <q-item-section>Exportar Excel</q-item-section>
              </q-item>
            </q-list>
          </q-menu>
        </q-btn>
      </q-toolbar>
    </q-header>

    <q-page-container>
      <router-view v-slot="{ Component }">
        <transition name="fg-fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </q-page-container>

    <q-footer elevated class="fg-bottom-nav" reveal>
      <q-tabs
        v-model="tab"
        dense
        active-color="primary"
        indicator-color="transparent"
        class="text-primary"
        outside-arrows
        mobile-arrows
      >
        <q-route-tab
          name="resumen"
          icon="insights"
          label="Resumen"
          to="/resumen"
          exact
          aria-label="Resumen de gastos"
        />
        <q-route-tab
          name="gasto"
          icon="add_circle"
          label="Gasto"
          to="/gasto"
          exact
          aria-label="Agregar gasto"
        />
        <q-route-tab
          name="categorias"
          icon="category"
          label="Categorías"
          to="/categorias"
          exact
          aria-label="Agregar categoría"
        />
      </q-tabs>
    </q-footer>
  </q-layout>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import { toggleThemeMode } from '@/boot/theme'
import { useGastosStore } from '@/stores/gastos-store'
import { exportExpensesCsv, exportExpensesExcel } from '@/utils/export'

const $q = useQuasar()
const route = useRoute()
const store = useGastosStore()

onMounted(() => {
  store.purgeExpiredExpenses()
})

const tab = computed({
  get () {
    if (route.path.startsWith('/gasto')) return 'gasto'
    if (route.path.startsWith('/categorias')) return 'categorias'
    return 'resumen'
  },
  set () {}
})

function onToggleTheme () {
  const next = toggleThemeMode()
  $q.notify({
    message: next === 'dark' ? 'Modo oscuro' : 'Modo claro',
    timeout: 900,
    position: 'top'
  })
}

function exportCsv () {
  const stamp = new Date().toISOString().slice(0, 10)
  exportExpensesCsv(`fanegastos-${stamp}`, store.expensesLast6Months, store.categoryById)
  $q.notify({ type: 'positive', message: 'CSV exportado' })
}

function exportExcel () {
  const stamp = new Date().toISOString().slice(0, 10)
  exportExpensesExcel(`fanegastos-${stamp}`, store.expensesLast6Months, store.categoryById)
  $q.notify({ type: 'positive', message: 'Excel exportado' })
}
</script>

<style scoped>
.fg-brand {
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--fg-primary);
}
.fg-brand__logo {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  object-fit: cover;
  flex-shrink: 0;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.18);
}
.fg-bottom-nav {
  height: var(--fg-bottom-nav);
}
.fg-bottom-nav :deep(.q-tab) {
  min-height: var(--fg-bottom-nav);
  padding-top: 4px;
}
.fg-bottom-nav :deep(.q-tab__label) {
  font-size: 0.72rem;
  font-weight: 600;
}
</style>
