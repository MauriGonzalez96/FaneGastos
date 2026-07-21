<template>
  <q-page class="fg-page">
    <header class="q-mb-md">
      <h1 class="fg-title">Resumen</h1>
      <p class="fg-subtitle">Tu mes, con claridad</p>
    </header>

    <!-- Salario + balance del mes activo -->
    <section class="fg-card q-mb-md balance-card">
      <div class="row items-center justify-between q-mb-sm">
        <div>
          <div class="fg-section-title q-mb-none">Salario vs gastos</div>
          <p class="fg-subtitle text-capitalize q-mt-xs q-mb-none">{{ detailMonthLabel }}</p>
        </div>
        <q-btn
          flat dense color="primary" icon="edit" label="Salario"
          aria-label="Editar salario del mes"
          @click="salaryDialog = true"
        />
      </div>
      <div class="balance-grid">
        <div>
          <div class="stat-label">Salario del mes</div>
          <MoneyText :value="balance.salary" />
        </div>
        <div>
          <div class="stat-label">Gastado</div>
          <MoneyText :value="balance.spent" tone="negative" />
        </div>
        <div>
          <div class="stat-label">Diferencia</div>
          <MoneyText
            :value="balance.remaining"
            :tone="balance.remaining >= 0 ? 'positive' : 'negative'"
          />
        </div>
      </div>
      <p v-if="!balance.salary" class="text-caption text-grey q-mt-sm q-mb-none">
        Cargá el salario de este mes para ver la diferencia.
      </p>
    </section>

    <!-- Comparativa -->
    <section class="fg-card q-mb-md">
      <div class="fg-section-title">Comparativa</div>
      <div class="row items-center q-col-gutter-sm">
        <div class="col-12 col-sm-6">
          <div class="stat-label text-capitalize">{{ formatMonthLabel(comparison.currentKey) }}</div>
          <MoneyText :value="comparison.current" class="text-h6" />
        </div>
        <div class="col-12 col-sm-6">
          <div class="stat-label">vs mes anterior</div>
          <div class="row items-center q-gutter-xs">
            <q-icon
              :name="trendIcon"
              :color="trendColor"
              size="20px"
              :aria-label="trendLabel"
            />
            <MoneyText :value="Math.abs(comparison.diff)" :tone="comparison.diff > 0 ? 'negative' : comparison.diff < 0 ? 'positive' : 'muted'" />
            <span class="text-caption text-grey">{{ formatPercent(Math.abs(comparison.pct)) }}</span>
          </div>
          <div class="text-caption text-grey q-mt-xs">
            Anterior: {{ formatMoney(comparison.previous) }}
          </div>
        </div>
      </div>
    </section>

    <!-- Filtros -->
    <section class="fg-card q-mb-md">
      <div class="fg-section-title">Filtros</div>
      <div class="row q-col-gutter-sm">
        <div class="col-12 col-sm-6">
          <q-select
            v-model="selectedMonth"
            :options="monthOptions"
            label="Mes del detalle"
            emit-value
            map-options
            outlined
            dense
            hide-bottom-space
          />
        </div>
        <div class="col-12 col-sm-6">
          <q-select
            v-model="selectedCategory"
            :options="categoryOptions"
            label="Categoría"
            emit-value
            map-options
            outlined
            dense
            clearable
            hide-bottom-space
          />
        </div>
        <div class="col-6">
          <q-input v-model="fromDate" type="date" label="Desde" outlined dense hide-bottom-space clearable />
        </div>
        <div class="col-6">
          <q-input v-model="toDate" type="date" label="Hasta" outlined dense hide-bottom-space clearable />
        </div>
      </div>
    </section>

    <!-- Charts -->
    <div class="row q-col-gutter-md q-mb-md">
      <div class="col-12 col-md-5">
        <section class="fg-card full-height">
          <div class="fg-section-title">Por categoría</div>
          <DonutChart v-if="categoryTotals.length" :items="categoryTotals" />
          <EmptyState
            v-else
            title="Sin gastos"
            description="No hay movimientos para estos filtros."
            icon="pie_chart"
          />
          <q-list v-if="categoryTotals.length" dense class="q-mt-sm">
            <q-item v-for="cat in categoryTotals" :key="cat.categoryId" dense>
              <q-item-section avatar>
                <div class="legend-dot" :style="{ background: cat.color }" />
              </q-item-section>
              <q-item-section>{{ cat.name }}</q-item-section>
              <q-item-section side>
                <MoneyText :value="cat.total" compact />
              </q-item-section>
            </q-item>
          </q-list>
        </section>
      </div>
      <div class="col-12 col-md-7">
        <section class="fg-card full-height">
          <div class="fg-section-title">Por mes</div>
          <BarChart
            v-if="store.monthsInRange.length"
            :items="[...store.monthsInRange].reverse()"
            :selected="activeMonth"
            @select="onSelectMonth"
          />
          <EmptyState
            v-else
            title="Sin historial"
            description="Cuando cargues gastos o un salario, vas a ver la tendencia acá."
            icon="bar_chart"
          />

          <q-list v-if="store.monthlyBalances.length" dense bordered separator class="q-mt-md rounded-borders">
            <q-item-label header class="text-weight-medium">Diferencia por mes</q-item-label>
            <q-item
              v-for="row in store.monthlyBalances"
              :key="row.month"
              clickable
              v-ripple
              :active="activeMonth === row.month"
              active-class="bg-primary text-white"
              @click="onSelectMonth(row.month)"
            >
              <q-item-section>
                <q-item-label class="text-capitalize">{{ formatMonthLabel(row.month) }}</q-item-label>
                <q-item-label caption :class="activeMonth === row.month ? 'text-white' : ''">
                  Sueldo {{ formatMoney(row.salary) }} · Gastado {{ formatMoney(row.spent) }}
                </q-item-label>
              </q-item-section>
              <q-item-section side>
                <MoneyText
                  :value="row.remaining"
                  :tone="row.remaining >= 0 ? 'positive' : 'negative'"
                  compact
                />
              </q-item-section>
            </q-item>
          </q-list>
        </section>
      </div>
    </div>

    <!-- Detalle del mes -->
    <section class="fg-card">
      <div class="row items-start justify-between q-mb-sm q-col-gutter-sm">
        <div class="col">
          <div class="fg-section-title q-mb-none">Gastado del mes</div>
          <p class="fg-subtitle text-capitalize q-mt-xs">
            {{ detailMonthLabel }}
            <span aria-hidden="true"> · </span>
            <MoneyText :value="detailMonthTotal" />
            <span class="text-caption"> · {{ filtered.length }} movimiento(s)</span>
          </p>
        </div>
        <div class="col-auto row q-gutter-xs">
          <q-btn flat dense icon="download" label="CSV" aria-label="Exportar CSV del mes" @click="exportCsv" />
          <q-btn flat dense icon="table_view" label="Excel" aria-label="Exportar Excel del mes" @click="exportExcel" />
        </div>
      </div>

      <div class="row q-col-gutter-sm q-mb-md">
        <div class="col-12 col-sm-8">
          <q-input
            v-model="search"
            outlined dense clearable
            placeholder="Buscar en el mes…"
            aria-label="Buscar gastos del mes"
          >
            <template #prepend>
              <q-icon name="search" />
            </template>
          </q-input>
        </div>
        <div class="col-12 col-sm-4">
          <q-select
            v-model="sortBy"
            :options="sortOptions"
            label="Orden"
            emit-value
            map-options
            outlined
            dense
            hide-bottom-space
          />
        </div>
      </div>

      <q-list v-if="filtered.length" separator>
        <ExpenseListItem
          v-for="expense in filtered"
          :key="expense.id"
          :expense="expense"
          @edit="openEdit"
          @delete="confirmDelete"
        />
      </q-list>
      <EmptyState
        v-else
        title="Sin gastos este mes"
        :description="`No hay movimientos en ${detailMonthLabel}. Agregá un gasto o elegí otro mes.`"
        icon="receipt_long"
      >
        <template #action>
          <q-btn class="fg-primary" unelevated label="Agregar gasto" to="/gasto" />
        </template>
      </EmptyState>
    </section>

    <ExpenseEditDialog v-model="editOpen" :expense="editingExpense" />

    <q-dialog v-model="salaryDialog" persistent>
      <q-card style="min-width: 300px; width: 92vw; max-width: 420px; border-radius: 16px">
        <q-card-section>
          <div class="text-h6">Salario del mes</div>
          <p class="fg-subtitle q-mt-xs">
            Se guarda por mes y calcula la diferencia con los gastos.
          </p>
        </q-card-section>
        <q-card-section class="q-pt-none">
          <q-form class="q-gutter-md" @submit.prevent="saveSalary">
            <q-select
              v-model="salaryMonthDraft"
              :options="salaryMonthOptions"
              label="Mes"
              emit-value
              map-options
              outlined
              dense
            />
            <q-input
              v-model.number="salaryDraft"
              type="number"
              label="Salario (ARS)"
              prefix="$"
              outlined dense
              :rules="[val => Number(val) >= 0 || 'Ingresá un valor válido']"
            />
            <div class="text-caption text-grey">
              Diferencia estimada:
              <MoneyText
                :value="salaryPreviewRemaining"
                :tone="salaryPreviewRemaining >= 0 ? 'positive' : 'negative'"
              />
            </div>
            <div class="row justify-end q-gutter-sm q-mt-md">
              <q-btn flat label="Cancelar" v-close-popup />
              <q-btn type="submit" class="fg-primary" unelevated label="Guardar" />
            </div>
          </q-form>
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import BarChart from '@/components/BarChart.vue'
import DonutChart from '@/components/DonutChart.vue'
import EmptyState from '@/components/EmptyState.vue'
import ExpenseEditDialog from '@/components/ExpenseEditDialog.vue'
import ExpenseListItem from '@/components/ExpenseListItem.vue'
import MoneyText from '@/components/MoneyText.vue'
import { useGastosStore } from '@/stores/gastos-store'
import { downloadCsv, expensesToCsv } from '@/utils/csv'
import { exportExpensesExcel } from '@/utils/export'
import {
  currentMonthKey,
  formatMoney,
  formatMonthLabel,
  formatPercent
} from '@/utils/money'

const $q = useQuasar()
const store = useGastosStore()

const selectedMonth = ref(currentMonthKey())
const selectedCategory = ref(null)
const fromDate = ref(null)
const toDate = ref(null)
const search = ref('')
const sortBy = ref('date-desc')
const editOpen = ref(false)
const editingExpense = ref(null)
const salaryDialog = ref(false)
const salaryDraft = ref(0)
const salaryMonthDraft = ref(currentMonthKey())

// El detalle siempre es de un mes concreto con gastos/salario
const activeMonth = computed(() => selectedMonth.value || currentMonthKey())

watch(salaryDialog, (open) => {
  if (!open) return
  salaryMonthDraft.value = activeMonth.value || currentMonthKey()
  salaryDraft.value = store.salaryForMonth(salaryMonthDraft.value)
})

watch(salaryMonthDraft, (month) => {
  if (!salaryDialog.value) return
  salaryDraft.value = store.salaryForMonth(month)
})

const salaryMonthOptions = computed(() => {
  const keys = new Set([
    currentMonthKey(),
    activeMonth.value,
    ...store.monthsInRange.map((m) => m.month)
  ].filter(Boolean))

  const [y, m] = currentMonthKey().split('-').map(Number)
  const next = new Date(y, m, 1)
  keys.add(`${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}`)

  return [...keys]
    .sort((a, b) => b.localeCompare(a))
    .map((month) => ({
      label: formatMonthLabel(month),
      value: month
    }))
})

const salaryPreviewRemaining = computed(() => {
  const spent = store.monthTotal(salaryMonthDraft.value)
  return Number(salaryDraft.value || 0) - spent
})

watch(
  () => store.monthsInRange.map((m) => m.month),
  (months) => {
    if (!months.length) {
      if (!selectedMonth.value) selectedMonth.value = currentMonthKey()
      return
    }
    if (!months.includes(selectedMonth.value)) {
      selectedMonth.value = months[0]
    }
  },
  { immediate: true }
)

watch(selectedMonth, (value) => {
  if (!value) {
    selectedMonth.value = store.monthsInRange[0]?.month || currentMonthKey()
  }
})

const monthOptions = computed(() =>
  store.monthsInRange.map((m) => ({
    label: formatMonthLabel(m.month),
    value: m.month
  }))
)

const categoryOptions = computed(() =>
  store.categories.map((c) => ({ label: c.name, value: c.id }))
)

const sortOptions = [
  { label: 'Fecha ↓', value: 'date-desc' },
  { label: 'Fecha ↑', value: 'date-asc' },
  { label: 'Monto ↓', value: 'amount-desc' },
  { label: 'Monto ↑', value: 'amount-asc' }
]

const filtered = computed(() =>
  store.filteredExpenses({
    monthKey: activeMonth.value,
    categoryId: selectedCategory.value,
    fromDate: fromDate.value,
    toDate: toDate.value,
    search: search.value,
    sortBy: sortBy.value
  })
)

const detailMonthLabel = computed(() => formatMonthLabel(activeMonth.value))
const detailMonthTotal = computed(() =>
  filtered.value.reduce((sum, e) => sum + Number(e.amount || 0), 0)
)

const categoryTotals = computed(() => store.totalsByCategoryFor(filtered.value))
const comparison = computed(() => store.monthComparison(activeMonth.value))
const balance = computed(() => store.balanceForMonth(activeMonth.value))

function onSelectMonth (monthKey) {
  if (monthKey) selectedMonth.value = monthKey
}

const trendIcon = computed(() => {
  if (comparison.value.trend === 'up') return 'trending_up'
  if (comparison.value.trend === 'down') return 'trending_down'
  return 'trending_flat'
})
const trendColor = computed(() => {
  if (comparison.value.trend === 'up') return 'negative'
  if (comparison.value.trend === 'down') return 'positive'
  return 'grey'
})
const trendLabel = computed(() => {
  if (comparison.value.trend === 'up') return 'Gastaste más que el mes anterior'
  if (comparison.value.trend === 'down') return 'Gastaste menos que el mes anterior'
  return 'Sin cambios respecto al mes anterior'
})

function openEdit (expense) {
  editingExpense.value = { ...expense }
  editOpen.value = true
}

function confirmDelete (expense) {
  const cat = store.categoryById(expense.categoryId)?.name || 'gasto'
  $q.dialog({
    title: 'Eliminar gasto',
    message: `¿Eliminar ${formatMoney(expense.amount)} de ${cat} (${expense.date})?`,
    cancel: { flat: true, label: 'Cancelar' },
    ok: { color: 'negative', unelevated: true, label: 'Eliminar' },
    persistent: true
  }).onOk(async () => {
    try {
      await store.deleteExpense(expense.id)
      $q.notify({ type: 'positive', message: 'Gasto eliminado' })
    } catch (err) {
      $q.notify({ type: 'negative', message: err.message || 'No se pudo eliminar' })
    }
  })
}

async function saveSalary () {
  try {
    await store.setSalaryForMonth(salaryMonthDraft.value, salaryDraft.value)
    selectedMonth.value = salaryMonthDraft.value
    salaryDialog.value = false
    $q.notify({ type: 'positive', message: 'Salario del mes guardado' })
  } catch (err) {
    $q.notify({ type: 'negative', message: err.message || 'No se pudo guardar' })
  }
}

function exportCsv () {
  const csv = expensesToCsv(filtered.value, store.categoryById)
  downloadCsv(`fanegastos-filtrado-${new Date().toISOString().slice(0, 10)}.csv`, csv)
  $q.notify({ type: 'positive', message: 'CSV exportado' })
}

function exportExcel () {
  const stamp = new Date().toISOString().slice(0, 10)
  exportExpensesExcel(`fanegastos-filtrado-${stamp}`, filtered.value, store.categoryById)
  $q.notify({ type: 'positive', message: 'Excel exportado' })
}
</script>

<style scoped>
.balance-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}
.stat-label {
  font-size: 0.75rem;
  color: var(--fg-muted);
  margin-bottom: 2px;
}
.legend-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}
.full-height {
  height: 100%;
}
.q-mb-none {
  margin-bottom: 0 !important;
}
@media (max-width: 420px) {
  .balance-grid {
    grid-template-columns: 1fr;
  }
}
</style>
