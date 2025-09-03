<template>
  <div class="p-4">
    <h1 class="text-xl font-semibold mb-4" v-reveal>Stations</h1>
    <div class="mb-3" v-reveal>
      <AppToolbar v-model="terme">
        <template #actions>
          <AppButton @click="exportCsv">Exporter CSV</AppButton>
          <AppButton v-if="canCreate" @click="openModal = true">Nouvelle station</AppButton>
        </template>
      </AppToolbar>
    </div>
    <div v-if="loading"><SkeletonRow :columns="2" /></div>
    <template v-else>
      <EmptyState
        v-if="!items.length"
        src="/lottie/empty.json"
        title="Aucune station"
        subtitle="Ajustez votre recherche ou créez une nouvelle station"
      />
      <AppTable v-else :headers="['Nom', 'Actions']" v-reveal>
        <tr v-for="s in items" :key="s.code" class="hover:bg-gray-50">
          <td class="px-4 py-2">
            <span
              class="px-2 py-1 rounded bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/60"
              >{{ s.nom || s.name }}</span
            >
          </td>
          <td class="px-4 py-2">
            <div class="flex gap-2" v-if="canEdit">
              <AppButton @click="edit(s)">Modifier</AppButton>
              <AppButton @click="remove(s)" v-if="canDelete">Supprimer</AppButton>
            </div>
          </td>
        </tr>
      </AppTable>
    </template>
    <div class="mt-3 flex items-center justify-between">
      <span>Page {{ page + 1 }}</span>
      <div class="flex gap-2">
        <button class="btn" :disabled="page === 0" @click="page--">Précédent</button>
        <button class="btn" :disabled="(page + 1) * size >= total" @click="page++">Suivant</button>
      </div>
    </div>
    <ModalStation :open="openModal" :station="editing" @close="closeModal" @saved="refresh" />
  </div>
</template>

<script>
import { ref, watch } from 'vue'
import { useReferentialsStore } from '@/stores/referentials'
import { useAuthStore } from '@/stores/auth'
import AppButton from '@/components/ui/AppButton.vue'
import AppTable from '@/components/ui/AppTable.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppToolbar from '@/components/ui/AppToolbar.vue'
import { toCsv, downloadCsv } from '@/utils/csv'
import ModalStation from './ModalStation.vue'

export default {
  name: 'StationsListPage',
  components: { AppButton, ModalStation, AppTable, AppToolbar, EmptyState },
  setup() {
    const terme = ref('')
    const page = ref(0)
    const size = ref(10)
    const items = ref([])
    const total = ref(0)
    const loading = ref(false)
    const refStore = useReferentialsStore()
    const auth = useAuthStore()
    const openModal = ref(false)
    const editing = ref(null)

    const fetchData = async () => {
      loading.value = true
      try {
        const all = (await refStore.fetchStations({ force: false })).filter(
          v =>
            !terme.value ||
            (v.nom || v.name || '').toLowerCase().includes(terme.value.toLowerCase())
        )
        total.value = all.length
        items.value = all.slice(page.value * size.value, (page.value + 1) * size.value)
      } finally {
        loading.value = false
      }
    }

    let debounceTimer
    watch([page, size], fetchData, { immediate: true })
    watch(terme, () => {
      clearTimeout(debounceTimer)
      debounceTimer = setTimeout(fetchData, 250)
    })
    const canCreate = auth.hasRole(['ADMIN', 'SUPERVISEUR_CAMPAGNE'])
    const canEdit = auth.hasRole(['ADMIN', 'SUPERVISEUR_CAMPAGNE'])
    const canDelete = auth.hasRole(['ADMIN'])

    const edit = v => {
      editing.value = v
      openModal.value = true
    }
    const closeModal = () => {
      openModal.value = false
      editing.value = null
    }
    const refresh = async () => {
      await fetchData()
    }
    const remove = async v => {
      await refStore.deleteStation(v.code)
      await fetchData()
    }
    const exportCsv = () => {
      const csv = toCsv(items.value, [
        { key: 'code', label: 'Code' },
        { key: 'nom', label: 'Nom' }
      ])
      downloadCsv('stations.csv', csv)
    }

    return {
      terme,
      page,
      size,
      items,
      total,
      loading,
      canCreate,
      canEdit,
      canDelete,
      openModal,
      editing,
      edit,
      closeModal,
      refresh,
      remove,
      exportCsv
    }
  }
}
</script>
