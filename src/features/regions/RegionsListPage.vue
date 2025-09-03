<template>
  <div class="p-4">
    <h1 class="text-xl font-semibold mb-4" v-reveal>Régions</h1>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
      <AppCard v-reveal>
        <template #header>
          <span class="text-sm text-gray-500">Régions totales</span>
        </template>
        <div class="text-2xl font-bold">{{ stats.total || 0 }}</div>
      </AppCard>
      <AppCard v-reveal>
        <template #header>
          <span class="text-sm text-gray-500">Avec données</span>
        </template>
        <div class="text-2xl font-bold">{{ stats.disponibles || 0 }}</div>
      </AppCard>
      <AppCard v-reveal>
        <template #header>
          <span class="text-sm text-gray-500">Dernière mise à jour</span>
        </template>
        <div class="text-2xl font-bold">{{ stats.maj || '-' }}</div>
      </AppCard>
    </div>
    <div class="mb-3" v-reveal>
      <AppToolbar v-model="terme">
        <template #actions>
          <select class="input" v-model="paysFilter">
            <option value="">Tous pays</option>
            <option v-for="p in paysOptions" :key="p.codeISO" :value="p.codeISO">
              {{ p.nom }}
            </option>
          </select>
          <AppButton @click="exportCsv">Exporter CSV</AppButton>
          <AppButton v-if="canCreate" @click="open = true">Nouvelle région</AppButton>
        </template>
      </AppToolbar>
    </div>
    <div v-if="loading"><SkeletonRow :columns="2" /></div>
    <AppTable v-else :headers="['Nom', 'Pays', 'Actions']" v-reveal>
      <tr v-for="r in content" :key="r.code" class="hover:bg-gray-50">
        <td class="px-4 py-2">
          <span class="px-2 py-1 rounded bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/60">{{
            r.nom
          }}</span>
        </td>
        <td class="px-4 py-2">{{ r.paysNom || r.pays || '-' }}</td>
        <td class="px-4 py-2">
          <div class="flex gap-2" v-if="canEdit">
            <AppButton @click="edit(r)">Modifier</AppButton>
            <AppButton v-if="canDelete" @click="remove(r)">Supprimer</AppButton>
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
    <ModalRegion :open="open" :region="editing" @close="close" @saved="refresh" />
  </div>
</template>

<script>
import { ref, watch, onMounted } from 'vue'
let debounceTimer
import { useReferentialsStore } from '@/stores/referentials'
import AppToolbar from '@/components/ui/AppToolbar.vue'
import AppTable from '@/components/ui/AppTable.vue'
import AppButton from '@/components/ui/AppButton.vue'
import SkeletonRow from '@/components/ui/SkeletonRow.vue'
import { useAuthStore } from '@/stores/auth'
import { toCsv, downloadCsv } from '@/utils/csv'

export default {
  name: 'RegionsListPage',
  components: { AppToolbar, AppTable, AppButton, SkeletonRow },
  setup() {
    const auth = useAuthStore()
    const refStore = useReferentialsStore()
    const terme = ref('')
    const paysFilter = ref('')
    const page = ref(0)
    const size = ref(10)
    const sort = ref(['nom,asc'])
    const loading = ref(false)
    const totalPages = ref(1)
    const content = ref([])
    const open = ref(false)
    const editing = ref(null)
    const stats = ref({ total: 0, disponibles: 0, maj: '' })
    const paysOptions = ref([])

    const canCreate = auth.hasRole(['ADMIN', 'SUPERVISEUR_CAMPAGNE'])
    const canEdit = auth.hasRole(['ADMIN', 'SUPERVISEUR_CAMPAGNE'])
    const canDelete = auth.hasRole(['ADMIN'])

    const fetchData = async () => {
      loading.value = true
      try {
        const params = { page: page.value, size: size.value, sort: sort.value }
        if (paysFilter.value) params.paysCodeISO = paysFilter.value
        const data = terme.value
          ? await refStore.searchRegions(terme.value, params)
          : await refStore.fetchRegions(params)
        totalPages.value = data?.totalPages || 1
        content.value = data?.content || []
      } finally {
        loading.value = false
      }
    }

    const loadPays = async () => {
      const data = await refStore.fetchPays({ page: 0, size: 200, sort: ['nom,asc'] })
      paysOptions.value = data?.content || []
    }

    const loadStats = async () => {
      const s = await refStore.getRegionsStats().catch(() => ({}))
      stats.value = s || {}
    }

    const prev = () => {
      if (page.value > 0) page.value--
    }
    const next = () => {
      if (page.value + 1 < totalPages.value) page.value++
    }
    const debounced = () => {
      clearTimeout(debounceTimer)
      debounceTimer = setTimeout(fetchData, 250)
    }
    watch([page, size, sort], fetchData, { immediate: true })
    watch([terme, paysFilter], debounced)

    const edit = r => {
      editing.value = r
      open.value = true
    }
    const close = () => {
      editing.value = null
      open.value = false
    }
    const refresh = async () => {
      await fetchData()
    }
    const remove = async r => {
      await refStore.deleteRegion(r.code)
      await fetchData()
    }
    const exportCsv = () => {
      const csv = toCsv(content.value, [
        { key: 'code', label: 'Code' },
        { key: 'nom', label: 'Nom' },
        { key: 'paysCodeISO', label: 'Pays' }
      ])
      downloadCsv('regions.csv', csv)
    }

    onMounted(async () => {
      await Promise.all([loadPays(), loadStats()])
    })

    return {
      terme,
      paysFilter,
      page,
      size,
      sort,
      loading,
      totalPages,
      content,
      open,
      editing,
      canCreate,
      canEdit,
      canDelete,
      prev,
      next,
      edit,
      close,
      refresh,
      remove,
      exportCsv,
      stats,
      paysOptions
    }
  }
}
</script>

<style>
.p {
  padding: 16px;
}
.table-wrap {
  overflow: hidden;
}
table {
  width: 100%;
  border-collapse: collapse;
}
th,
td {
  padding: 12px 14px;
  text-align: left;
}
</style>
