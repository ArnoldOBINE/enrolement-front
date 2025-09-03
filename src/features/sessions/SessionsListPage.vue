<template>
  <div class="p-4">
    <h1 class="text-xl font-semibold mb-4" v-reveal>Sessions d'enrôlement</h1>

    <!-- Cartes KPI -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <AppCard v-reveal>
        <template #header>
          <span class="text-sm text-gray-500">Total sessions</span>
        </template>
        <div class="text-2xl font-bold">{{ stats.total || 0 }}</div>
      </AppCard>
      <AppCard v-reveal>
        <template #header>
          <span class="text-sm text-gray-500">En cours</span>
        </template>
        <div class="text-2xl font-bold text-green-600">{{ stats.enCours || 0 }}</div>
      </AppCard>
      <AppCard v-reveal>
        <template #header>
          <span class="text-sm text-gray-500">Programmées</span>
        </template>
        <div class="text-2xl font-bold text-blue-600">{{ stats.programmees || 0 }}</div>
      </AppCard>
      <AppCard v-reveal>
        <template #header>
          <span class="text-sm text-gray-500">Aujourd'hui</span>
        </template>
        <div class="text-2xl font-bold text-orange-600">{{ stats.aujourdHui || 0 }}</div>
      </AppCard>
    </div>

    <!-- Filtres avancés -->
    <div class="bg-white rounded-lg shadow p-4 mb-4" v-reveal>
      <h3 class="text-lg font-medium mb-3">Filtres</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Statut</label>
          <select v-model="filters.statut" class="w-full input">
            <option value="">Tous les statuts</option>
            <option v-for="status in sessionStatuses" :key="status" :value="status">
              {{ getStatusLabel(status) }}
            </option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Site</label>
          <select v-model="filters.siteCode" class="w-full input">
            <option value="">Tous les sites</option>
            <option v-for="site in sitesOptions" :key="site.code" :value="site.code">
              {{ site.nom }}
            </option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Campagne</label>
          <select v-model="filters.campagneCode" class="w-full input">
            <option value="">Toutes les campagnes</option>
            <option
              v-for="campagne in campagnesOptions"
              :key="campagne.code"
              :value="campagne.code"
            >
              {{ campagne.nom }}
            </option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Période</label>
          <div class="flex gap-2">
            <input
              type="date"
              v-model="filters.periode.debut"
              class="input flex-1"
              placeholder="Début"
            />
            <input
              type="date"
              v-model="filters.periode.fin"
              class="input flex-1"
              placeholder="Fin"
            />
          </div>
        </div>
      </div>
      <div class="flex gap-2 mt-3">
        <AppButton @click="applyFilters">Appliquer les filtres</AppButton>
        <AppButton @click="clearFilters" variant="secondary">Effacer</AppButton>
      </div>
    </div>

    <!-- Barre d'outils -->
    <div class="mb-3" v-reveal>
      <AppToolbar v-model="searchTerm">
        <template #actions>
          <AppButton @click="exportCsv">Exporter CSV</AppButton>
          <AppButton v-if="canCreate" @click="open = true">Nouvelle session</AppButton>
        </template>
      </AppToolbar>
    </div>

    <!-- Sessions spéciales -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4" v-reveal>
      <AppButton @click="loadSessionsEnCours" variant="outline" class="h-auto p-3">
        <div class="text-left">
          <div class="font-medium">Sessions en cours</div>
          <div class="text-sm text-gray-500">{{ sessionsEnCours.length }} active(s)</div>
        </div>
      </AppButton>
      <AppButton @click="loadSessionsAujourdHui" variant="outline" class="h-auto p-3">
        <div class="text-left">
          <div class="font-medium">Aujourd'hui</div>
          <div class="text-sm text-gray-500">{{ sessionsAujourdHui.length }} programmée(s)</div>
        </div>
      </AppButton>
      <AppButton @click="loadSessionsTerminentBientot" variant="outline" class="h-auto p-3">
        <div class="text-left">
          <div class="font-medium">Se terminent bientôt</div>
          <div class="text-sm text-gray-500">Prochaines 2h</div>
        </div>
      </AppButton>
    </div>

    <!-- Table des sessions -->
    <div v-if="loading"><SkeletonRow :columns="7" /></div>
    <template v-else>
      <EmptyState
        v-if="!displayedSessions.length"
        src="/lottie/empty.json"
        title="Aucune session"
        subtitle="Ajustez vos filtres ou créez une nouvelle session"
      />
      <AppTable
        v-else
        :headers="['Nom', 'Campagne', 'Site', 'Date', 'Heures', 'Statut', 'Actions']"
        v-reveal
      >
        <tr v-for="session in displayedSessions" :key="session.code" class="hover:bg-gray-50">
          <td class="px-4 py-2">{{ session.nom }}</td>
          <td class="px-4 py-2">
            <div class="text-sm">
              <div class="font-medium">{{ session.campagneNom }}</div>
            </div>
          </td>
          <td class="px-4 py-2">
            <div class="text-sm">
              <div class="font-medium">{{ session.siteNom }}</div>
            </div>
          </td>
          <td class="px-4 py-2">
            <div class="text-sm">
              <div>{{ formatSessionDate(session.date) }}</div>
              <div class="text-gray-500">{{ session.chefSiteNom }}</div>
            </div>
          </td>
          <td class="px-4 py-2">
            <div class="text-sm">
              <div>
                {{ formatSessionTime(session.heureDebut) }} -
                {{ formatSessionTime(session.heureFin) }}
              </div>
            </div>
          </td>
          <td class="px-4 py-2">
            <AppBadge :class="[getStatusColor(session.statut), 'ring-1 ring-indigo-200/60']">
              {{ getStatusLabel(session.statut) }}
            </AppBadge>
          </td>
          <td class="px-4 py-2">
            <div class="flex gap-2" v-if="canEdit">
              <AppButton @click="viewSession(session)" size="sm" aria-label="Voir la session"
                >Voir</AppButton
              >
              <AppButton
                @click="editSession(session)"
                size="sm"
                variant="secondary"
                aria-label="Modifier la session"
                >Modifier</AppButton
              >
              <AppButton
                v-if="canDelete"
                @click="removeSession(session)"
                size="sm"
                variant="danger"
                aria-label="Supprimer la session"
                >Supprimer</AppButton
              >
            </div>
          </td>
        </tr>
        <template #footer>
          <div class="flex items-center justify-between">
            <span>Page {{ page + 1 }} / {{ totalPages }}</span>
            <div class="flex gap-2">
              <button class="btn" :disabled="page === 0" @click="prev">Précédent</button>
              <button class="btn" :disabled="page + 1 >= totalPages" @click="next">Suivant</button>
            </div>
          </div>
        </template>
      </AppTable>
    </template>

    <!-- Modale de session -->
    <ModalSession :open="open" :session="editing" @close="close" @saved="refresh" />
  </div>
</template>

<script>
import { ref, watch, onMounted, computed } from 'vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppToolbar from '@/components/ui/AppToolbar.vue'
import AppTable from '@/components/ui/AppTable.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppBadge from '@/components/ui/AppBadge.vue'
import SkeletonRow from '@/components/ui/SkeletonRow.vue'
import ModalSession from './ModalSession.vue'
import { useAuthStore } from '@/stores/auth'
import { useSessionsStore } from '@/stores/sessions'
import { useReferentialsStore } from '@/stores/referentials'
import { toCsv, downloadCsv } from '@/utils/csv'
import EmptyState from '@/components/ui/EmptyState.vue'
import {
  SESSION_STATUS,
  formatSessionTime,
  formatSessionDate,
  getStatusColor,
  getStatusLabel
} from '@/api/sessions'

export default {
  name: 'SessionsListPage',
  components: {
    AppCard,
    AppToolbar,
    AppTable,
    AppButton,
    AppBadge,
    SkeletonRow,
    ModalSession,
    EmptyState
  },
  setup() {
    const auth = useAuthStore()
    const sessionsStore = useSessionsStore()
    const referentialsStore = useReferentialsStore()

    // État local
    const searchTerm = ref('')
    const page = ref(0)
    const size = ref(10)
    const sort = ref(['date,desc'])
    const open = ref(false)
    const editing = ref(null)

    // Filtres
    const filters = ref({
      statut: '',
      siteCode: '',
      campagneCode: '',
      periode: { debut: null, fin: null }
    })

    // Options pour les filtres
    const sitesOptions = ref([])
    const campagnesOptions = ref([])
    const sessionStatuses = Object.values(SESSION_STATUS)

    // Permissions
    const canCreate = auth.hasRole(['ADMIN', 'SUPERVISEUR_CAMPAGNE'])
    const canEdit = auth.hasRole(['ADMIN', 'SUPERVISEUR_CAMPAGNE'])
    const canDelete = auth.hasRole(['ADMIN'])

    // Computed
    const displayedSessions = computed(() => {
      if (searchTerm.value) {
        return sessionsStore.sessions.filter(
          s =>
            s.nom.toLowerCase().includes(searchTerm.value.toLowerCase()) ||
            s.code.toLowerCase().includes(searchTerm.value.toLowerCase())
        )
      }
      return sessionsStore.sessions
    })

    const totalPages = computed(() => Math.ceil(displayedSessions.value.length / size.value))
    const sessionsEnCours = computed(() => sessionsStore.sessionsEnCours)
    const sessionsAujourdHui = computed(() => sessionsStore.sessionsAujourdHui)
    const stats = computed(() => sessionsStore.stats)

    // Actions
    const fetchData = async () => {
      await sessionsStore.fetchSessions({ page: page.value, size: size.value, sort: sort.value })
    }

    const loadSessionsEnCours = async () => {
      await sessionsStore.fetchSessionsEnCours()
    }

    const loadSessionsAujourdHui = async () => {
      await sessionsStore.fetchSessionsAujourdHui()
    }

    const loadSessionsTerminentBientot = async () => {
      await sessionsStore.fetchSessionsTerminentBientot(2)
    }

    const applyFilters = async () => {
      await sessionsStore.applyFilters()
    }

    const clearFilters = async () => {
      sessionsStore.clearFilters()
      await fetchData()
    }

    const prev = () => {
      if (page.value > 0) page.value--
    }
    const next = () => {
      if (page.value + 1 < totalPages.value) page.value++
    }

    const viewSession = session => {
      editing.value = session
      open.value = true
    }

    const editSession = session => {
      editing.value = session
      open.value = true
    }

    const close = () => {
      editing.value = null
      open.value = false
    }

    const refresh = async () => {
      await fetchData()
      await sessionsStore.fetchSessionsStats()
    }

    const removeSession = async session => {
      if (confirm(`Êtes-vous sûr de vouloir supprimer la session "${session.nom}" ?`)) {
        await sessionsStore.deleteSession(session.code)
        await sessionsStore.fetchSessionsStats()
      }
    }

    const exportCsv = () => {
      const csv = toCsv(displayedSessions.value, [
        { key: 'code', label: 'Code' },
        { key: 'nom', label: 'Nom' },
        { key: 'campagneNom', label: 'Campagne' },
        { key: 'siteNom', label: 'Site' },
        { key: 'date', label: 'Date' },
        { key: 'heureDebut', label: 'Heure début' },
        { key: 'heureFin', label: 'Heure fin' },
        { key: 'statut', label: 'Statut' },
        { key: 'chefSiteNom', label: 'Chef de site' },
        { key: 'notes', label: 'Notes' }
      ])
      downloadCsv('sessions.csv', csv)
    }

    const loadOptions = async () => {
      const [sitesData, campagnesData] = await Promise.all([
        referentialsStore.fetchSites({ page: 0, size: 200, sort: ['nom,asc'] }),
        referentialsStore.fetchCampagnes({ page: 0, size: 200, sort: ['nom,asc'] })
      ])
      sitesOptions.value = sitesData?.content || []
      campagnesOptions.value = campagnesData?.content || []
    }

    // Watchers
    let debounceTimer
    watch([page, size, sort], fetchData, { immediate: true })
    watch(searchTerm, () => {
      page.value = 0
      clearTimeout(debounceTimer)
      debounceTimer = setTimeout(fetchData, 250)
    })

    // Initialisation
    onMounted(async () => {
      await Promise.all([fetchData(), sessionsStore.fetchSessionsStats(), loadOptions()])
    })

    return {
      // État
      searchTerm,
      page,
      size,
      sort,
      open,
      editing,
      filters,

      // Options
      sitesOptions,
      campagnesOptions,
      sessionStatuses,

      // Computed
      displayedSessions,
      totalPages,
      sessionsEnCours,
      sessionsAujourdHui,
      stats,

      // Permissions
      canCreate,
      canEdit,
      canDelete,

      // Actions
      fetchData,
      loadSessionsEnCours,
      loadSessionsAujourdHui,
      loadSessionsTerminentBientot,
      applyFilters,
      clearFilters,
      prev,
      next,
      viewSession,
      editSession,
      close,
      refresh,
      removeSession,
      exportCsv,

      // Utilitaires
      formatSessionTime,
      formatSessionDate,
      getStatusColor,
      getStatusLabel
    }
  }
}
</script>
