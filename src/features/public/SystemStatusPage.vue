<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Header -->
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Statut du Système</h1>
        <p class="mt-2 text-gray-600">Vérification de la disponibilité des services</p>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
        <div class="flex">
          <div class="flex-shrink-0">
            <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path
                fill-rule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clip-rule="evenodd"
              />
            </svg>
          </div>
          <div class="ml-3">
            <h3 class="text-sm font-medium text-red-800">Erreur de connexion</h3>
            <div class="mt-2 text-sm text-red-700">
              <p>{{ error }}</p>
            </div>
            <div class="mt-4">
              <button
                @click="loadData"
                class="bg-red-100 px-3 py-2 rounded-md text-sm font-medium text-red-800 hover:bg-red-200"
              >
                Réessayer
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Content -->
      <div v-else class="space-y-6">
        <!-- Health Status -->
        <div class="bg-white rounded-lg shadow p-6">
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-semibold text-gray-900">État de Santé</h2>
            <div class="flex items-center">
              <span
                :class="healthStatusClass"
                class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium"
              >
                <span :class="healthStatusDotClass" class="w-2 h-2 rounded-full mr-2"></span>
                {{ healthStatusText }}
              </span>
            </div>
          </div>
          <div v-if="publicStore.health" class="mt-4">
            <p class="text-gray-600">{{ publicStore.health.message || 'Système opérationnel' }}</p>
            <p v-if="publicStore.health.timestamp" class="text-sm text-gray-500 mt-2">
              Dernière vérification: {{ formatDate(publicStore.health.timestamp) }}
            </p>
          </div>
        </div>

        <!-- Services Status -->
        <div class="bg-white rounded-lg shadow p-6">
          <h2 class="text-xl font-semibold text-gray-900 mb-4">Services</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <h3 class="font-medium text-gray-900">API Backend</h3>
                <p class="text-sm text-gray-500">Service principal</p>
              </div>
              <span
                :class="apiStatusClass"
                class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
              >
                <span :class="apiStatusDotClass" class="w-1.5 h-1.5 rounded-full mr-1"></span>
                {{ apiStatusText }}
              </span>
            </div>
            <div class="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <h3 class="font-medium text-gray-900">Base de Données</h3>
                <p class="text-sm text-gray-500">Stockage des données</p>
              </div>
              <span
                :class="dbStatusClass"
                class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
              >
                <span :class="dbStatusDotClass" class="w-1.5 h-1.5 rounded-full mr-1"></span>
                {{ dbStatusText }}
              </span>
            </div>
          </div>
        </div>

        <!-- System Information -->
        <div v-if="publicStore.systemInfo" class="bg-white rounded-lg shadow p-6">
          <h2 class="text-xl font-semibold text-gray-900 mb-4">Informations Système</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <dt class="text-sm font-medium text-gray-500">Version</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ publicStore.systemInfo.version }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Environnement</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ publicStore.systemInfo.environment }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Date de Build</dt>
              <dd class="mt-1 text-sm text-gray-900">
                {{ formatDate(publicStore.systemInfo.buildDate) }}
              </dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Temps de Fonctionnement</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ publicStore.systemInfo.uptime }}</dd>
            </div>
          </div>
        </div>

        <!-- Public Statistics -->
        <div v-if="publicStore.formattedStats" class="bg-white rounded-lg shadow p-6">
          <h2 class="text-xl font-semibold text-gray-900 mb-4">Statistiques Publiques</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="text-center">
              <div class="text-2xl font-bold text-blue-600">
                {{ publicStore.formattedStats.totalEnrollments }}
              </div>
              <div class="text-sm text-gray-500">Enrôlements</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-green-600">
                {{ publicStore.formattedStats.totalSessions }}
              </div>
              <div class="text-sm text-gray-500">Sessions</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-yellow-600">
                {{ publicStore.formattedStats.activeSessions }}
              </div>
              <div class="text-sm text-gray-500">Sessions Actives</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-purple-600">
                {{ publicStore.formattedStats.totalUsers }}
              </div>
              <div class="text-sm text-gray-500">Utilisateurs</div>
            </div>
          </div>
          <div
            v-if="publicStore.formattedStats.lastUpdate"
            class="mt-4 text-center text-sm text-gray-500"
          >
            Dernière mise à jour: {{ formatDate(publicStore.formattedStats.lastUpdate) }}
          </div>
        </div>

        <!-- Actions -->
        <div class="bg-white rounded-lg shadow p-6">
          <h2 class="text-xl font-semibold text-gray-900 mb-4">Actions</h2>
          <div class="flex flex-wrap gap-3">
            <button
              @click="loadData"
              :disabled="loading"
              class="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
            >
              Actualiser
            </button>
            <button
              @click="goToLogin"
              class="bg-gray-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-700"
            >
              Se connecter
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { usePublicStore } from '@/stores/public'

const formatDate = dateString => {
  if (!dateString) return 'N/A'
  try {
    return new Date(dateString).toLocaleString('fr-FR')
  } catch {
    return dateString
  }
}

export default {
  name: 'SystemStatusPage',
  setup() {
    const router = useRouter()
    const publicStore = usePublicStore()

    const loading = computed(() => publicStore.loading)
    const error = computed(() => publicStore.error)

    // Health status computed
    const healthStatusClass = computed(() => {
      if (publicStore.isSystemHealthy) {
        return 'bg-green-100 text-green-800'
      }
      return 'bg-red-100 text-red-800'
    })

    const healthStatusDotClass = computed(() => {
      if (publicStore.isSystemHealthy) {
        return 'bg-green-400'
      }
      return 'bg-red-400'
    })

    const healthStatusText = computed(() => {
      if (publicStore.isSystemHealthy) {
        return 'Opérationnel'
      }
      return 'Problème détecté'
    })

    // API status computed
    const apiStatusClass = computed(() => {
      if (publicStore.status?.available) {
        return 'bg-green-100 text-green-800'
      }
      return 'bg-red-100 text-red-800'
    })

    const apiStatusDotClass = computed(() => {
      if (publicStore.status?.available) {
        return 'bg-green-400'
      }
      return 'bg-red-400'
    })

    const apiStatusText = computed(() => {
      if (publicStore.status?.available) {
        return 'Disponible'
      }
      return 'Indisponible'
    })

    // DB status computed (assuming it's available if API is working)
    const dbStatusClass = computed(() => {
      if (publicStore.status?.available) {
        return 'bg-green-100 text-green-800'
      }
      return 'bg-red-100 text-red-800'
    })

    const dbStatusDotClass = computed(() => {
      if (publicStore.status?.available) {
        return 'bg-green-400'
      }
      return 'bg-red-400'
    })

    const dbStatusText = computed(() => {
      if (publicStore.status?.available) {
        return 'Connectée'
      }
      return 'Déconnectée'
    })

    const loadData = async () => {
      try {
        await publicStore.loadAllData()
      } catch (error) {
        console.error('Erreur lors du chargement des données:', error)
      }
    }

    const goToLogin = () => {
      router.push('/login')
    }

    onMounted(loadData)

    return {
      publicStore,
      loading,
      error,
      healthStatusClass,
      healthStatusDotClass,
      healthStatusText,
      apiStatusClass,
      apiStatusDotClass,
      apiStatusText,
      dbStatusClass,
      dbStatusDotClass,
      dbStatusText,
      formatDate,
      loadData,
      goToLogin
    }
  }
}
</script>
