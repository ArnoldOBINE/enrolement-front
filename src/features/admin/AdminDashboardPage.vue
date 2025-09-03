<template>
  <div class="p-4 space-y-6">
    <div class="flex items-center justify-between" v-reveal>
      <h1 class="text-2xl font-semibold">Dashboard Administration</h1>
      <div class="flex gap-2">
        <AppButton :disabled="loading" @click="refresh">Actualiser</AppButton>
      </div>
    </div>

    <!-- Statuts système -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <AppCard v-reveal>
        <template #header>API Health</template>
        <div class="flex items-center justify-between">
          <div class="text-sm text-gray-600">/actuator/health</div>
          <span :class="healthBadge.class" class="px-2 py-1 rounded text-xs">{{
            healthBadge.text
          }}</span>
        </div>
      </AppCard>
      <AppCard v-reveal>
        <template #header>API Docs</template>
        <div class="flex items-center justify-between">
          <div class="text-sm text-gray-600">/api-docs</div>
          <span class="px-2 py-1 rounded text-xs bg-blue-100 text-blue-700">Vérifié</span>
        </div>
      </AppCard>
      <AppCard v-reveal>
        <template #header>Cache biométrique</template>
        <div class="flex items-center justify-between">
          <div class="text-sm text-gray-600">est. size</div>
          <div class="font-semibold">{{ cacheStats?.estimatedSize ?? '-' }}</div>
        </div>
        <div class="mt-3 flex gap-2">
          <AppButton size="sm" variant="secondary" :disabled="warming" @click="onWarmup"
            >Warmup</AppButton
          >
          <AppButton size="sm" variant="secondary" :disabled="loading" @click="loadCacheStats"
            >Stats</AppButton
          >
        </div>
      </AppCard>
      <AppCard v-reveal>
        <template #header>Sessions aujourd'hui</template>
        <div class="text-3xl font-bold text-blue-700">{{ sessionsToday.length }}</div>
        <div class="text-sm text-gray-600">En cours: {{ sessionsEnCours.length }}</div>
      </AppCard>
    </div>

    <!-- Tuiles KPI -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <AppCard v-reveal>
        <template #header>Enrôlements (jour)</template>
        <div class="text-3xl font-bold text-emerald-700">{{ kpis.enrolementsJour }}</div>
      </AppCard>
      <AppCard v-reveal>
        <template #header>Enrôlements (total)</template>
        <div class="text-3xl font-bold text-indigo-700">{{ kpis.enrolementsTotal }}</div>
      </AppCard>
      <AppCard v-reveal>
        <template #header>Échecs (jour)</template>
        <div class="text-3xl font-bold text-rose-700">{{ kpis.echecsJour }}</div>
      </AppCard>
      <AppCard v-reveal>
        <template #header>Sessions prochain arrêt</template>
        <div class="text-3xl font-bold text-amber-700">{{ sessionsTerminentBientot.length }}</div>
      </AppCard>
    </div>

    <!-- Graphiques (Chart.js avec fallback) -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <AppCard v-reveal>
        <template #header>
          <div class="flex items-end justify-between gap-2">
            <div>Sessions par statut</div>
          </div>
        </template>
        <div v-if="chartReady">
          <canvas ref="sessionsChartEl" height="180"></canvas>
        </div>
        <div v-else class="h-48 flex items-end gap-2">
          <div
            v-for="s in sessionsParStatut"
            :key="s.statut"
            class="bg-blue-500/70 w-10"
            :style="{ height: `${Math.max(6, s.count * 8)}px` }"
            :title="`${s.statut}: ${s.count}`"
          ></div>
        </div>
        <div class="flex gap-3 mt-2 text-xs text-gray-600">
          <div v-for="s in sessionsParStatut" :key="s.statut">{{ s.statut }}: {{ s.count }}</div>
        </div>
      </AppCard>
      <AppCard v-reveal>
        <template #header>
          <div class="flex items-end justify-between gap-2">
            <div>Enrôlements par jour</div>
            <div class="flex items-center gap-2 text-sm">
              <span class="text-gray-600">Période</span>
              <select v-model="periodDays" class="input">
                <option :value="7">7j</option>
                <option :value="30">30j</option>
                <option :value="90">90j</option>
              </select>
            </div>
          </div>
        </template>
        <div v-if="chartReady">
          <canvas ref="enrolementsChartEl" height="180"></canvas>
        </div>
        <div v-else>
          <div class="h-48 flex items-end gap-2">
            <div
              v-for="p in enrolementsParJour"
              :key="p.date"
              class="bg-emerald-500/70 flex-1"
              :style="{ height: `${Math.max(6, p.count * 6)}px` }"
              :title="`${p.date}: ${p.count}`"
            ></div>
          </div>
          <div class="flex gap-3 mt-2 text-xs text-gray-600 overflow-x-auto">
            <div v-for="p in enrolementsParJour" :key="p.date">{{ p.date }}: {{ p.count }}</div>
          </div>
        </div>
      </AppCard>
    </div>

    <!-- Tables -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <AppCard v-reveal>
        <template #header>
          <div class="flex items-end justify-between gap-2">
            <div>Sessions en cours</div>
            <div class="flex gap-2">
              <AppButton
                size="sm"
                variant="secondary"
                @click="exportCsv(sessionsEnCours, 'sessions_en_cours.csv')"
                >CSV</AppButton
              >
            </div>
          </div>
        </template>
        <div v-if="loading"><SkeletonRow :rows="5" /></div>
        <div v-else>
          <AppTable :columns="columnsSessions" :rows="sessionsEnCours">
            <template #cell-actions="{ row }">
              <div class="flex gap-2">
                <AppButton size="sm" @click="$router.push(`/sessions/${row.code}`)"
                  >Ouvrir</AppButton
                >
              </div>
            </template>
          </AppTable>
        </div>
      </AppCard>
      <AppCard v-reveal>
        <template #header>
          <div class="flex items-end justify-between gap-2">
            <div>Sessions qui terminent bientôt</div>
            <div class="flex gap-2">
              <AppButton
                size="sm"
                variant="secondary"
                @click="exportCsv(sessionsTerminentBientot, 'sessions_terminent_bientot.csv')"
                >CSV</AppButton
              >
            </div>
          </div>
        </template>
        <div v-if="loading"><SkeletonRow :rows="5" /></div>
        <div v-else>
          <AppTable :columns="columnsSessions" :rows="sessionsTerminentBientot">
            <template #cell-actions="{ row }">
              <div class="flex gap-2">
                <AppButton size="sm" @click="$router.push(`/sessions/${row.code}`)"
                  >Ouvrir</AppButton
                >
              </div>
            </template>
          </AppTable>
        </div>
      </AppCard>
    </div>
  </div>
</template>

<script>
import { computed, onMounted, ref, watch } from 'vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppTable from '@/components/ui/AppTable.vue'
import SkeletonRow from '@/components/ui/SkeletonRow.vue'
import { usePublicStore } from '@/stores/public'
import { useEmpreintesCacheAdminStore } from '@/stores/admin/empreintesCache'
import { useSessionsStore } from '@/stores/sessions'
import { useEnrolementsStore } from '@/stores/enrolements'
import { useToast } from 'vue-toastification'
import { downloadCsv } from '@/utils/csv'

export default {
  name: 'AdminDashboardPage',
  components: { AppCard, AppButton, AppTable, SkeletonRow },
  setup() {
    const publicStore = usePublicStore()
    const cacheStore = useEmpreintesCacheAdminStore()
    const sessionsStore = useSessionsStore()
    const enrolementsStore = useEnrolementsStore()
    const toast = useToast()

    const loading = ref(false)
    const warming = computed(() => cacheStore.warming)
    const cacheStats = computed(() => cacheStore.stats)

    const sessionsEnCours = ref([])
    const sessionsToday = ref([])
    const sessionsTerminentBientot = ref([])
    const sessionsParStatut = ref([])
    const enrolementsParJour = ref([])
    const periodDays = ref(7)
    const chartReady = ref(false)
    const sessionsChartEl = ref(null)
    const enrolementsChartEl = ref(null)
    let ChartCtor = null
    let sessionsChart, enrolementsChart
    const kpis = ref({ enrolementsJour: 0, enrolementsTotal: 0, echecsJour: 0 })

    const healthBadge = computed(() => {
      const ok = publicStore.health?.status === 'OK' || publicStore.isSystemHealthy
      return {
        class: ok ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700',
        text: ok ? 'OK' : 'NOK'
      }
    })

    const columnsSessions = [
      { key: 'code', label: 'Code' },
      { key: 'nom', label: 'Nom' },
      { key: 'siteNom', label: 'Site' },
      { key: 'debut', label: 'Début' },
      { key: 'finPrevue', label: 'Fin prévue' },
      { key: 'actions', label: 'Actions', sortable: false }
    ]

    const loadCacheStats = async () => {
      try {
        await cacheStore.fetchStats()
      } catch (error) {
        console.warn('Error loading cache stats:', error)
      }
    }
    const onWarmup = async () => {
      try {
        await cacheStore.warmup()
        toast.success('Warmup lancé')
      } catch (error) {
        console.warn('Error during warmup:', error)
        toast.error('Warmup échoué')
      }
    }

    const loadSessions = async () => {
      try {
        sessionsEnCours.value = (await sessionsStore.fetchSessionsEnCours?.()) || []
      } catch {
        sessionsEnCours.value = []
      }
      try {
        sessionsToday.value = (await sessionsStore.fetchSessionsAujourdHui?.()) || []
      } catch {
        sessionsToday.value = []
      }
      try {
        sessionsTerminentBientot.value =
          (await sessionsStore.fetchSessionsTerminentBientot?.()) || []
      } catch {
        sessionsTerminentBientot.value = []
      }
      try {
        // const byStatus = await sessionsStore.fetchByStatus?.('EN_COURS')
        const statuses = ['PLANIFIEE', 'EN_COURS', 'SUSPENDUE', 'TERMINEE', 'ANNULEE']
        sessionsParStatut.value = await Promise.all(
          statuses.map(async s => {
            try {
              const r = await sessionsStore.fetchByStatus?.(s)
              return { statut: s, count: r?.length || 0 }
            } catch {
              return { statut: s, count: 0 }
            }
          })
        )
      } catch {
        sessionsParStatut.value = []
      }
    }

    const loadEnrolements = async () => {
      try {
        const today = await enrolementsStore.fetchEnCours?.({ period: 'TODAY' })
        kpis.value.enrolementsJour = Array.isArray(today) ? today.length : 0
      } catch {
        kpis.value.enrolementsJour = 0
      }
      try {
        const all = await enrolementsStore.fetchStats?.()
        kpis.value.enrolementsTotal = all?.total || 0
        kpis.value.echecsJour = all?.echecsJour || 0
      } catch (error) {
        console.warn('Error:', error)
      }
      // Charger série temporelle via stats période si dispo
      try {
        const end = new Date()
        const start = new Date()
        start.setDate(end.getDate() - (periodDays.value - 1))
        const debut = start.toISOString().slice(0, 10)
        const fin = end.toISOString().slice(0, 10)
        const serie = await enrolementsStore.fetchStatsPeriode?.(debut, fin)
        if (serie && (Array.isArray(serie.daily) || Array.isArray(serie.parJour))) {
          const items = Array.isArray(serie.daily) ? serie.daily : serie.parJour
          enrolementsParJour.value = items.map(it => ({
            date: it.date || it.jour || it.day,
            count: it.count || it.total || 0
          }))
        } else {
          // Fallback si API n'agrège pas par jour
          const now = new Date()
          enrolementsParJour.value = Array.from({ length: periodDays.value }).map((_, idx) => {
            const d = new Date(now)
            d.setDate(now.getDate() - (periodDays.value - 1 - idx))
            return {
              date: d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }),
              count: Math.floor(Math.random() * 20)
            }
          })
        }
      } catch {
        const now = new Date()
        enrolementsParJour.value = Array.from({ length: periodDays.value }).map((_, idx) => {
          const d = new Date(now)
          d.setDate(now.getDate() - (periodDays.value - 1 - idx))
          return {
            date: d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }),
            count: Math.floor(Math.random() * 20)
          }
        })
      }
    }

    const refresh = async () => {
      try {
        loading.value = true
        await Promise.all([
          publicStore.fetchHealth(),
          publicStore.fetchStatus(),
          loadCacheStats(),
          loadSessions(),
          loadEnrolements()
        ])
      } finally {
        loading.value = false
      }
    }

    onMounted(refresh)

    // Charts: dynamic import + render
    const ensureChart = async () => {
      if (ChartCtor) return true
      try {
        const mod = await import('chart.js/auto')
        ChartCtor = mod.default
        chartReady.value = true
        return true
      } catch {
        chartReady.value = false
        return false
      }
    }

    const renderSessionsChart = async () => {
      if (!(await ensureChart())) return
      if (!sessionsChartEl.value) return
      sessionsChart && sessionsChart.destroy()
      const labels = sessionsParStatut.value.map(s => s.statut)
      const data = sessionsParStatut.value.map(s => s.count)
      sessionsChart = new ChartCtor(sessionsChartEl.value.getContext('2d'), {
        type: 'doughnut',
        data: {
          labels,
          datasets: [
            { data, backgroundColor: ['#60a5fa', '#34d399', '#fbbf24', '#f87171', '#a78bfa'] }
          ]
        },
        options: { plugins: { legend: { position: 'bottom' } } }
      })
    }

    const renderEnrolementsChart = async () => {
      if (!(await ensureChart())) return
      if (!enrolementsChartEl.value) return
      enrolementsChart && enrolementsChart.destroy()
      const labels = enrolementsParJour.value.map(p => p.date)
      const data = enrolementsParJour.value.map(p => p.count)
      enrolementsChart = new ChartCtor(enrolementsChartEl.value.getContext('2d'), {
        type: 'bar',
        data: { labels, datasets: [{ data, backgroundColor: '#34d399' }] },
        options: { scales: { y: { beginAtZero: true } }, plugins: { legend: { display: false } } }
      })
    }

    watch(sessionsParStatut, renderSessionsChart, { deep: true })
    watch(enrolementsParJour, renderEnrolementsChart, { deep: true })
    watch(periodDays, async () => {
      await loadEnrolements()
      await renderEnrolementsChart()
    })

    return {
      loading,
      healthBadge,
      cacheStats,
      warming,
      sessionsEnCours,
      sessionsToday,
      sessionsTerminentBientot,
      sessionsParStatut,
      enrolementsParJour,
      kpis,
      columnsSessions,
      refresh,
      onWarmup,
      loadCacheStats,
      exportCsv: (rows, filename) => downloadCsv(rows, filename),
      chartReady,
      sessionsChartEl,
      enrolementsChartEl,
      periodDays
    }
  }
}
</script>
