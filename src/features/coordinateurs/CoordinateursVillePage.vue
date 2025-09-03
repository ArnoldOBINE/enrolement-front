<template>
  <div class="p-4">
    <h1 class="text-xl font-semibold mb-4" v-reveal>Coordinateurs par ville</h1>
    <div class="mb-3" v-reveal>
      <AppToolbar v-model="terme">
        <template #actions>
          <select class="input" v-model="villeFilter">
            <option value="">Toutes les villes</option>
            <option v-for="v in villesOptions" :key="v.code" :value="v.code">
              {{ v.nom || v.name }}
            </option>
          </select>
          <AppButton v-if="canCreate" @click="open = true">Nouveau coordinateur</AppButton>
        </template>
      </AppToolbar>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
      <div class="card" v-reveal>
        <p class="text-sm text-gray-500">Total coordinateurs</p>
        <p class="text-2xl font-bold">{{ stats.total }}</p>
      </div>
      <div class="card" v-reveal>
        <p class="text-sm text-gray-500">Villes couvertes</p>
        <p class="text-2xl font-bold">{{ stats.villes }}</p>
      </div>
      <div class="card" v-reveal>
        <p class="text-sm text-gray-500">Moyenne/ville</p>
        <p class="text-2xl font-bold">{{ stats.moyenne }}</p>
      </div>
    </div>
    <div v-if="loading"><SkeletonRow :rows="6" /></div>
    <AppTable v-else :headers="['Utilisateur', 'Ville', 'Actif', 'Actions']" v-reveal>
      <tr v-for="c in items" :key="c.code" class="hover:bg-gray-50">
        <td class="px-4 py-2">
          <span class="px-2 py-1 rounded bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/60">{{
            c.userUsername || c.userNom || '-'
          }}</span>
        </td>
        <td class="px-4 py-2">
          <span class="px-2 py-1 rounded bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/60">{{
            c.villeNom || '-'
          }}</span>
        </td>
        <td class="px-4 py-2">{{ c.active ? 'Oui' : 'Non' }}</td>
        <td class="px-4 py-2">
          <div class="flex gap-2" v-if="canEdit">
            <AppButton @click="edit(c)">Modifier</AppButton>
            <AppButton v-if="canDelete" @click="remove(c)">Supprimer</AppButton>
          </div>
        </td>
      </tr>
    </AppTable>

    <ModalCoordinateur :open="open" :coordinateur="editing" @close="close" @saved="refresh" />
  </div>
</template>

<script>
import { ref, onMounted, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import {
  listCoordinateurs,
  searchCoordinateurs,
  deleteCoordinateur
} from '@/services/coordinateursService'
import AppButton from '@/components/ui/AppButton.vue'
import AppToolbar from '@/components/ui/AppToolbar.vue'
import AppTable from '@/components/ui/AppTable.vue'
import SkeletonRow from '@/components/ui/SkeletonRow.vue'
import ModalCoordinateur from './ModalCoordinateur.vue'
import { useReferentialsStore } from '@/stores/referentials'

export default {
  name: 'CoordinateursVillePage',
  components: { AppButton, AppToolbar, AppTable, ModalCoordinateur, SkeletonRow },
  setup() {
    const auth = useAuthStore()
    const loading = ref(true)
    const items = ref([])
    const terme = ref('')
    const villeFilter = ref('')
    const villesOptions = ref([])
    const open = ref(false)
    const editing = ref(null)

    const canCreate = auth.hasRole(['ADMIN', 'SUPERVISEUR_CAMPAGNE'])
    const canEdit = auth.hasRole(['ADMIN', 'SUPERVISEUR_CAMPAGNE'])
    const canDelete = auth.hasRole(['ADMIN'])

    const fetchData = async () => {
      loading.value = true
      try {
        const params = {}
        if (villeFilter.value) params.villeCode = villeFilter.value
        const { data } = terme.value
          ? await searchCoordinateurs({ terme: terme.value, ...params })
          : await listCoordinateurs(params)
        items.value = data || []
      } finally {
        loading.value = false
      }
    }

    watch([terme, villeFilter], fetchData)
    // Load villes options
    const refStore = useReferentialsStore()
    const loadVilles = async () => {
      const page = await refStore.fetchVilles({ page: 0, size: 200, sort: ['nom,asc'] })
      villesOptions.value = page?.content || refStore.villes.page?.content || []
    }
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
      await deleteCoordinateur(c.code)
      await fetchData()
    }

    onMounted(async () => {
      await Promise.all([fetchData(), loadVilles()])
    })
    return {
      auth,
      loading,
      items,
      terme,
      villeFilter,
      villesOptions,
      open,
      editing,
      canCreate,
      canEdit,
      canDelete,
      edit,
      close,
      refresh,
      remove
    }
  }
}
</script>
