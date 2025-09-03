<template>
  <div class="p-4 space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-semibold">Cache des templates biométriques</h1>
      <div class="flex gap-2">
        <AppButton :disabled="loading" @click="refresh">Actualiser</AppButton>
        <AppButton :disabled="warming" variant="warning" @click="onWarmup">Warmup</AppButton>
      </div>
    </div>

    <AppCard>
      <template #header>
        <div class="flex items-center justify-between w-full">
          <h2 class="text-lg font-medium">Statistiques du cache</h2>
          <span v-if="stats" class="text-sm text-gray-500"
            >Taille estimée: {{ stats.estimatedSize }}</span
          >
        </div>
      </template>

      <div v-if="loading"><SkeletonRow :columns="1" /></div>
      <div v-else-if="stats" class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <div class="p-4 bg-blue-50 rounded">
          <div class="text-sm text-gray-600">Hit Rate</div>
          <div class="text-2xl font-semibold text-blue-700">
            {{ (stats.hitRate * 100).toFixed(1) }}%
          </div>
        </div>
        <div class="p-4 bg-yellow-50 rounded">
          <div class="text-sm text-gray-600">Miss Rate</div>
          <div class="text-2xl font-semibold text-yellow-700">
            {{ (stats.missRate * 100).toFixed(1) }}%
          </div>
        </div>
        <div class="p-4 bg-green-50 rounded">
          <div class="text-sm text-gray-600">Hits</div>
          <div class="text-2xl font-semibold text-green-700">{{ stats.hitCount }}</div>
        </div>
        <div class="p-4 bg-red-50 rounded">
          <div class="text-sm text-gray-600">Misses</div>
          <div class="text-2xl font-semibold text-red-700">{{ stats.missCount }}</div>
        </div>
        <div class="p-4 bg-emerald-50 rounded">
          <div class="text-sm text-gray-600">Loads OK</div>
          <div class="text-2xl font-semibold text-emerald-700">{{ stats.loadSuccessCount }}</div>
        </div>
        <div class="p-4 bg-rose-50 rounded">
          <div class="text-sm text-gray-600">Loads erreurs</div>
          <div class="text-2xl font-semibold text-rose-700">{{ stats.loadFailureCount }}</div>
        </div>
        <div class="p-4 bg-indigo-50 rounded">
          <div class="text-sm text-gray-600">Durée totale de chargement</div>
          <div class="text-2xl font-semibold text-indigo-700">
            {{ formatDuration(stats.totalLoadTime) }}
          </div>
        </div>
        <div class="p-4 bg-orange-50 rounded">
          <div class="text-sm text-gray-600">Évictions</div>
          <div class="text-2xl font-semibold text-orange-700">{{ stats.evictionCount }}</div>
        </div>
      </div>
      <div v-else class="text-gray-500">Aucune statistique disponible.</div>
    </AppCard>
  </div>
</template>

<script>
import { onMounted, computed } from 'vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppButton from '@/components/ui/AppButton.vue'
import SkeletonRow from '@/components/ui/SkeletonRow.vue'
import { useEmpreintesCacheAdminStore } from '@/stores/admin/empreintesCache'
import { useToast } from 'vue-toastification'

export default {
  name: 'EmpreintesCacheAdminPage',
  components: { AppCard, AppButton, SkeletonRow },
  setup() {
    const store = useEmpreintesCacheAdminStore()
    const toast = useToast()

    const stats = computed(() => store.stats)
    const loading = computed(() => store.loading)
    const warming = computed(() => store.warming)

    const refresh = async () => {
      try {
        await store.fetchStats()
      } catch (e) {
        toast.error('Erreur lors du chargement des statistiques')
      }
    }

    const onWarmup = async () => {
      try {
        const res = await store.warmup()
        toast.success(`Warmup exécuté: ${res.loaded || 0}/${res.totalProcessed || 0}`)
        await refresh()
      } catch (e) {
        toast.error('Erreur lors du warmup')
      }
    }

    const formatDuration = ns => {
      if (!ns && ns !== 0) return 'N/A'
      const ms = Math.round(ns / 1e6)
      if (ms < 1000) return `${ms} ms`
      const s = (ms / 1000).toFixed(1)
      return `${s}s`
    }

    onMounted(refresh)

    return { stats, loading, warming, refresh, onWarmup, formatDuration }
  }
}
</script>
