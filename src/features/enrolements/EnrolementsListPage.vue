<template>
  <div class="p-4">
    <h1 class="text-xl font-semibold mb-4" v-reveal>Enrôlements</h1>
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4" v-reveal>
      <select class="input" v-model="statut">
        <option value="">Tous statuts</option>
        <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
      </select>
      <input class="input" v-model="sessionCode" placeholder="Filtrer par code session" />
      <input class="input" v-model="stationCode" placeholder="Filtrer par code station" />
      <div class="flex gap-2">
        <input type="date" class="input" v-model="debut" />
        <input type="date" class="input" v-model="fin" />
      </div>
    </div>
    <div class="mb-3 flex gap-2 items-center" v-reveal>
      <input class="input" v-model="terme" placeholder="Rechercher…" />
      <AppButton @click="exportCsv">Exporter CSV</AppButton>
    </div>
    <div v-if="loading">Chargement…</div>
    <template v-else>
      <EmptyState
        v-if="!content.length"
        src="/lottie/empty.json"
        title="Aucun enrôlement"
        subtitle="Modifiez les filtres ou réessayez plus tard"
      />
      <AppTable v-else :headers="['Ticket', 'Statut', 'Date', 'Actions']" v-reveal>
        <tr v-for="e in content" :key="e.numeroTicket" class="hover:bg-gray-50">
          <td class="px-4 py-2 font-mono text-sm">{{ e.numeroTicket }}</td>
          <td class="px-4 py-2">
            <AppBadge :class="[statusClass(e.statut), 'ring-1 ring-indigo-200/60']">{{
              e.statut
            }}</AppBadge>
          </td>
          <td class="px-4 py-2">{{ formatDate(e.dateCreation) }}</td>
          <td class="px-4 py-2">
            <RouterLink
              class="btn"
              :aria-label="`Voir l’enrôlement ${e.numeroTicket}`"
              :to="`/enrolements/ticket/${encodeURIComponent(e.numeroTicket)}`"
              >Voir</RouterLink
            >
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
  </div>
</template>

<script>
import { ref, watch } from 'vue'
import { useEnrolementsStore } from '@/stores/enrolements'
import { ENROLEMENT_STATUS, statusBadgeClass } from '@/api/enrolements'
import AppButton from '@/components/ui/AppButton.vue'
import AppTable from '@/components/ui/AppTable.vue'
import AppBadge from '@/components/ui/AppBadge.vue'
import { toCsv, downloadCsv } from '@/utils/csv'
import EmptyState from '@/components/ui/EmptyState.vue'

export default {
  name: 'EnrolementsListPage',
  components: { AppButton, AppTable, AppBadge, EmptyState },
  setup() {
    const store = useEnrolementsStore()
    const loading = store.loading
    const terme = ref('')
    const statut = ref('')
    const sessionCode = ref('')
    const stationCode = ref('')
    const debut = ref('')
    const fin = ref('')
    const statuses = Object.values(ENROLEMENT_STATUS)
    const page = ref(0)
    const size = ref(10)
    const totalPages = ref(1)
    const content = ref([])

    const fetchData = async () => {
      let data
      if (statut.value) {
        data = await store.fetchByStatus(statut.value, {
          page: page.value,
          size: size.value,
          sort: ['dateCreation,desc']
        })
      } else if (sessionCode.value && stationCode.value) {
        data = await store.fetchBySessionAndStation(sessionCode.value, stationCode.value, {
          page: page.value,
          size: size.value
        })
      } else if (sessionCode.value) {
        data = await store.fetchBySession(sessionCode.value, { page: page.value, size: size.value })
      } else if (debut.value && fin.value) {
        data = await store.fetchByPeriode?.(debut.value, fin.value, {
          page: page.value,
          size: size.value
        })
      } else {
        data = await store.fetchByStatus(ENROLEMENT_STATUS.EN_COURS, {
          page: page.value,
          size: size.value
        })
      }
      totalPages.value = data?.totalPages || 1
      content.value = (data?.content || []).filter(
        e =>
          !terme.value ||
          String(e.numeroTicket || '')
            .toLowerCase()
            .includes(terme.value.toLowerCase())
      )
    }

    const prev = () => {
      if (page.value > 0) page.value--
    }
    const next = () => {
      if (page.value + 1 < totalPages.value) page.value++
    }
    let debounceTimer
    watch([page, size, statut, sessionCode, stationCode, debut, fin], fetchData, {
      immediate: true
    })
    watch(terme, () => {
      clearTimeout(debounceTimer)
      debounceTimer = setTimeout(fetchData, 250)
    })

    const formatDate = d => (d ? new Date(d).toLocaleString('fr-FR') : '-')
    const statusClass = s => statusBadgeClass(s)

    const exportCsv = () => {
      const csv = toCsv(content.value, [
        { key: 'numeroTicket', label: 'Ticket' },
        { key: 'statut', label: 'Statut' },
        { key: 'dateCreation', label: 'Date de création' }
      ])
      downloadCsv('enrolements.csv', csv)
    }

    return {
      loading,
      terme,
      statut,
      sessionCode,
      stationCode,
      debut,
      fin,
      statuses,
      page,
      size,
      totalPages,
      content,
      prev,
      next,
      formatDate,
      statusClass,
      exportCsv
    }
  }
}
</script>
