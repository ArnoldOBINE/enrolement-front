<template>
  <div class="p-4">
    <h1 class="text-xl font-semibold mb-4" v-reveal>Campagnes</h1>
    <div class="mb-3" v-reveal>
      <AppToolbar v-model="terme">
        <template #actions>
          <select class="input" v-model="statut">
            <option value="">Tous statuts</option>
            <option value="PLANIFIEE">Planifiée</option>
            <option value="EN_COURS">En cours</option>
            <option value="SUSPENDUE">Suspendue</option>
            <option value="TERMINEE">Terminée</option>
            <option value="ANNULEE">Annulée</option>
          </select>
          <AppButton @click="exportCsv">Exporter CSV</AppButton>
          <AppButton v-if="canCreate" @click="open = true">Nouvelle campagne</AppButton>
        </template>
      </AppToolbar>
    </div>
    <div v-if="loading"><SkeletonRow :columns="5" /></div>
    <template v-else>
      <EmptyState
        v-if="!content.length"
        src="/lottie/empty.json"
        title="Aucune campagne"
        subtitle="Ajustez votre recherche ou créez une campagne"
      />
      <AppTable v-else :headers="['Nom', 'Statut', 'Période', 'Localisation', 'Actions']" v-reveal>
        <tr v-for="c in content" :key="c.code" class="hover:bg-gray-50">
          <td class="px-4 py-2">
            <span
              class="px-2 py-1 rounded bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/60"
              >{{ c.nom }}</span
            >
          </td>
          <td class="px-4 py-2">
            <span
              class="px-2 py-1 rounded bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/60"
              >{{ c.statut }}</span
            >
          </td>
          <td class="px-4 py-2">{{ c.dateDebut }} → {{ c.dateFin }}</td>
          <td class="px-4 py-2">{{ c.paysNom || c.regionNom || c.villeNom || '-' }}</td>
          <td class="px-4 py-2">
            <div class="flex gap-2" v-if="canEdit">
              <AppButton @click="edit(c)">Modifier</AppButton>
              <AppButton v-if="canDelete" @click="remove(c)">Supprimer</AppButton>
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
    <ModalCampagne :open="open" :campagne="editing" @close="close" @saved="refresh" />
  </div>
</template>

<script>
import { ref, watch } from 'vue'
import AppToolbar from '@/components/ui/AppToolbar.vue'
import AppTable from '@/components/ui/AppTable.vue'
import AppButton from '@/components/ui/AppButton.vue'
import SkeletonRow from '@/components/ui/SkeletonRow.vue'
import { useAuthStore } from '@/stores/auth'
import { useCampagnesStore } from '@/stores/campagnes'
import ModalCampagne from './ModalCampagne.vue'
import { toCsv, downloadCsv } from '@/utils/csv'
import EmptyState from '@/components/ui/EmptyState.vue'

export default {
  name: 'CampagnesListPage',
  components: { AppToolbar, AppTable, AppButton, SkeletonRow, ModalCampagne, EmptyState },
  setup() {
    const auth = useAuthStore()
    const store = useCampagnesStore()
    const loading = ref(true)
    const terme = ref('')
    const statut = ref('')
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
        let data
        if (statut.value) {
          data = await store.listByStatut(statut.value, {
            page: page.value,
            size: size.value,
            sort: sort.value
          })
        } else if (terme.value) {
          data = await store.searchCampagnes(terme.value, {
            page: page.value,
            size: size.value,
            sort: sort.value
          })
        } else {
          data = await store.fetchCampagnes({
            page: page.value,
            size: size.value,
            sort: sort.value
          })
        }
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
    let debounceTimer
    watch([page, size, sort], fetchData, { immediate: true })
    watch([terme, statut], () => {
      clearTimeout(debounceTimer)
      debounceTimer = setTimeout(fetchData, 250)
    })

    const edit = c => {
      editing.value = c
      open.value = true
    }
    const close = () => {
      editing.value = null
      open.value = false
    }
    const refresh = async () => {
      await fetchData()
    }
    const remove = async c => {
      await store.deleteCampagne(c.code)
      await fetchData()
    }
    const exportCsv = () => {
      const csv = toCsv(content.value, [
        { key: 'code', label: 'Code' },
        { key: 'nom', label: 'Nom' },
        { key: 'statut', label: 'Statut' },
        { key: 'dateDebut', label: 'Début' },
        { key: 'dateFin', label: 'Fin' }
      ])
      downloadCsv('campagnes.csv', csv)
    }

    return {
      terme,
      statut,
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
