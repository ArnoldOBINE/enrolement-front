<template>
  <div class="p-4 space-y-6">
    <div class="flex items-center justify-between" v-reveal>
      <div>
        <h1 class="text-2xl font-semibold">Préfecture</h1>
      </div>
      <div class="flex gap-2">
        <AppButton variant="secondary" @click="$router.back()">Retour</AppButton>
      </div>
    </div>

    <AppCard v-reveal>
      <template #header>
        <h2 class="text-lg font-medium">Informations</h2>
      </template>
      <div v-if="loading"><SkeletonRow :columns="1" /></div>
      <div v-else-if="prefecture" class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <div class="text-sm text-gray-500">Nom</div>
          <div>{{ prefecture.nom }}</div>
        </div>
        <div>
          <div class="text-sm text-gray-500">Région</div>
          <div>{{ prefecture.regionNom || '-' }}</div>
        </div>
      </div>
      <div v-else class="text-gray-600">Introuvable.</div>
    </AppCard>

    <AppCard v-if="canEdit" v-reveal>
      <template #header>
        <h2 class="text-lg font-medium">Actions</h2>
      </template>
      <div class="flex flex-wrap gap-2">
        <AppButton variant="secondary" @click="onEdit">Éditer</AppButton>
        <AppButton variant="danger" @click="onDelete">Supprimer</AppButton>
      </div>
    </AppCard>

    <ModalPrefecture :open="open" :prefecture="prefecture" @close="open = false" @saved="reload" />
  </div>
</template>

<script>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppCard from '@/components/ui/AppCard.vue'
import AppButton from '@/components/ui/AppButton.vue'
import SkeletonRow from '@/components/ui/SkeletonRow.vue'
import ModalPrefecture from './ModalPrefecture.vue'
import { useReferentialsStore } from '@/stores/referentials'
import { useAuthStore } from '@/stores/auth'
import { useToast } from 'vue-toastification'

export default {
  name: 'PrefectureDetailPage',
  components: { AppCard, AppButton, SkeletonRow, ModalPrefecture },
  setup() {
    const route = useRoute()
    const router = useRouter()
    const toast = useToast()
    const store = useReferentialsStore()
    const auth = useAuthStore()

    const code = route.params.code
    const loading = ref(true)
    const prefecture = ref(null)
    const open = ref(false)
    const canEdit = computed(() => auth.hasRole(['ADMIN', 'SUPERVISEUR_CAMPAGNE']))

    const load = async () => {
      loading.value = true
      try {
        let p = null
        try {
          p = await store.fetchPrefecture?.(code)
        } catch (error) {
          console.warn('Error:', error)
        }
        if (!p) {
          // Fallback: charger la page et trouver par code
          try {
            const page = await store.fetchPrefectures?.({ page: 0, size: 200, sort: ['nom,asc'] })
            const list = page?.content || []
            p = list.find(it => it.code === code)
          } catch (error) {
            console.warn('Error:', error)
          }
        }
        prefecture.value = p || null
        if (!prefecture.value) toast.error('Préfecture introuvable')
      } finally {
        loading.value = false
      }
    }

    const onEdit = () => {
      open.value = true
    }
    const reload = async () => {
      await load()
    }
    const onDelete = async () => {
      if (!confirm('Supprimer cette préfecture ?')) return
      try {
        await store.deletePrefecture(code)
        toast.success('Préfecture supprimée')
        router.replace('/prefectures')
      } catch (e) {
        toast.error('Suppression impossible')
      }
    }

    onMounted(load)

    return { code, loading, prefecture, open, canEdit, onEdit, onDelete, reload }
  }
}
</script>
