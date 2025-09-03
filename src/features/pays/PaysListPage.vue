<template>
  <div class="p-4">
    <h1 class="text-xl font-semibold mb-4">Pays</h1>
    <div class="mb-3">
      <AppToolbar v-model="terme">
        <template #actions>
          <AppButton @click="exportCsv">Exporter CSV</AppButton>
          <AppButton v-if="canCreate" @click="openModal = true">Nouveau pays</AppButton>
        </template>
      </AppToolbar>
    </div>

    <div v-if="loading"><SkeletonRow :columns="5" /></div>
    <AppTable v-else :headers="['Nom', 'Continent', 'Actions']">
      <tr v-for="p in content" :key="p.codeISO" class="hover:bg-gray-50">
        <td class="px-4 py-2">{{ p.nom }}</td>
        <td class="px-4 py-2">{{ p.continent }}</td>
        <td class="px-4 py-2">
          <div class="flex gap-2" v-if="canEdit">
            <AppButton @click="edit(p)">Modifier</AppButton>
            <AppButton v-if="canDelete" @click="remove(p)">Supprimer</AppButton>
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

    <ModalPays :open="openModal" :pays="editing" @close="closeModal" @saved="refresh" />
  </div>
</template>

<script>
import { ref, watch } from 'vue'
import AppToolbar from '@/components/ui/AppToolbar.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppTable from '@/components/ui/AppTable.vue'
import SkeletonRow from '@/components/ui/SkeletonRow.vue'
import { useReferentialsStore } from '@/stores/referentials'
import { useAuthStore } from '@/stores/auth'
import ModalPays from './ModalPays.vue'
import { toCsv, downloadCsv } from '@/utils/csv'

export default {
  name: 'PaysListPage',
  components: { AppToolbar, AppButton, AppTable, SkeletonRow, ModalPays },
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
    const openModal = ref(false)
    const editing = ref(null)

    const canCreate = auth.hasRole(['ADMIN', 'SUPERVISEUR_CAMPAGNE'])
    const canEdit = auth.hasRole(['ADMIN', 'SUPERVISEUR_CAMPAGNE'])
    const canDelete = auth.hasRole(['ADMIN'])

    const fetchData = async () => {
      loading.value = true
      try {
        if (terme.value) {
          const data = await store.searchPays(terme.value, {
            page: page.value,
            size: size.value,
            sort: sort.value
          })
          totalPages.value = data?.totalPages || 1
          content.value = data?.content || []
        } else {
          const data = await store.fetchPays({
            page: page.value,
            size: size.value,
            sort: sort.value
          })
          totalPages.value = data?.totalPages || 1
          content.value = data?.content || []
        }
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

    const edit = p => {
      editing.value = p
      openModal.value = true
    }
    const closeModal = () => {
      editing.value = null
      openModal.value = false
    }
    const refresh = async () => {
      await fetchData()
    }
    const remove = async p => {
      await store.deletePays(p.codeISO)
      await fetchData()
    }
    const exportCsv = () => {
      const csv = toCsv(content.value, [
        { key: 'codeISO', label: 'Code ISO' },
        { key: 'codeAlpha3', label: 'Alpha3' },
        { key: 'nom', label: 'Nom' },
        { key: 'continent', label: 'Continent' }
      ])
      downloadCsv('pays.csv', csv)
    }

    return {
      terme,
      page,
      size,
      sort,
      loading,
      totalPages,
      content,
      openModal,
      editing,
      canCreate,
      canEdit,
      canDelete,
      prev,
      next,
      edit,
      closeModal,
      refresh,
      remove,
      exportCsv
    }
  }
}
</script>
