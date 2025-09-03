<template>
  <div class="p-4">
    <h1 class="text-xl font-semibold mb-4" v-reveal>Sous-préfectures</h1>
    <div class="mb-3" v-reveal>
      <AppToolbar v-model="terme">
        <template #actions>
          <AppButton @click="exportCsv">Exporter CSV</AppButton>
          <AppButton v-if="canCreate" @click="open = true">Nouvelle sous-préfecture</AppButton>
        </template>
      </AppToolbar>
    </div>
    <div v-if="loading"><SkeletonRow :columns="3" /></div>
    <AppTable v-else :headers="['Nom', 'Préfecture', 'Actions']" v-reveal>
      <tr v-for="sp in content" :key="sp.code" class="hover:bg-gray-50">
        <td class="px-4 py-2">
          <span class="px-2 py-1 rounded bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/60">{{
            sp.nom
          }}</span>
        </td>
        <td class="px-4 py-2">{{ sp.prefectureNom || '-' }}</td>
        <td class="px-4 py-2">
          <div class="flex gap-2" v-if="canEdit">
            <AppButton @click="edit(sp)">Modifier</AppButton>
            <AppButton v-if="canDelete" @click="remove(sp)">Supprimer</AppButton>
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
    <ModalSousPrefecture :open="open" :sousPrefecture="editing" @close="close" @saved="refresh" />
  </div>
</template>

<script>
import { ref, watch } from 'vue'
import AppToolbar from '@/components/ui/AppToolbar.vue'
import AppTable from '@/components/ui/AppTable.vue'
import AppButton from '@/components/ui/AppButton.vue'
import SkeletonRow from '@/components/ui/SkeletonRow.vue'
import ModalSousPrefecture from './ModalSousPrefecture.vue'
import { useAuthStore } from '@/stores/auth'
import { useReferentialsStore } from '@/stores/referentials'
import { toCsv, downloadCsv } from '@/utils/csv'

export default {
  name: 'SousPrefecturesListPage',
  components: { AppToolbar, AppTable, AppButton, SkeletonRow, ModalSousPrefecture },
  setup() {
    const auth = useAuthStore()
    const store = useReferentialsStore()
    const loading = ref(true)
    const terme = ref('')
    const page = ref(0)
    const size = ref(10)
    const sort = ref(['nom,asc'])
    const totalPages = ref(1)
    const content = ref([])
    const open = ref(false)
    const editing = ref(null)

    const canCreate = auth.hasRole(['ADMIN', 'SUPERVISEUR_CAMPAGNE'])
    const canEdit = auth.hasRole(['ADMIN', 'SUPERVISEUR_CAMPAGNE'])
    const canDelete = auth.hasRole(['ADMIN'])

    const fetchData = async () => {
      loading.value = true
      try {
        const data = terme.value
          ? await store.searchSousPrefectures(terme.value, {
              page: page.value,
              size: size.value,
              sort: sort.value
            })
          : await store.fetchSousPrefectures({
              page: page.value,
              size: size.value,
              sort: sort.value
            })
        totalPages.value = data?.totalPages || 1
        content.value = data?.content || []
      } finally {
        loading.value = false
      }
    }

    const prev = () => {
      if (page.value > 0) page.value--
    }
    const next = () => {
      if (page.value + 1 < totalPages.value) page.value++
    }
    watch([page, size, sort, terme], fetchData, { immediate: true })

    const edit = sp => {
      editing.value = sp
      open.value = true
    }
    const close = () => {
      editing.value = null
      open.value = false
    }
    const refresh = async () => {
      await fetchData()
    }
    const remove = async sp => {
      await store.deleteSousPrefecture(sp.code)
      await fetchData()
    }
    const exportCsv = () => {
      const csv = toCsv(content.value, [
        { key: 'code', label: 'Code' },
        { key: 'nom', label: 'Nom' },
        { key: 'prefectureCode', label: 'Préfecture' }
      ])
      downloadCsv('sous-prefectures.csv', csv)
    }

    return {
      terme,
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
      exportCsv
    }
  }
}
</script>
