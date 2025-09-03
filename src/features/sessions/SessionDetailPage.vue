<template>
  <div class="p-4">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl font-semibold">{{ session?.nom || 'Session' }}</h1>
      </div>
      <div class="flex gap-2">
        <AppButton @click="$router.go(-1)" variant="secondary">Retour</AppButton>
        <AppButton v-if="canEdit" @click="editSession" variant="primary">Modifier</AppButton>
        <AppButton v-if="canDelete" @click="deleteSession" variant="danger">Supprimer</AppButton>
      </div>
    </div>

    <div v-if="loading" class="flex justify-center">
      <SkeletonRow :columns="1" />
    </div>

    <div v-else-if="session" class="space-y-6">
      <!-- Informations principales -->
      <AppCard>
        <template #header>
          <h2 class="text-lg font-medium">Informations générales</h2>
        </template>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="text-sm font-medium text-gray-500">Statut</label>
            <div class="mt-1">
              <AppBadge :class="getStatusColor(session.statut)">
                {{ getStatusLabel(session.statut) }}
              </AppBadge>
            </div>
          </div>
          <div>
            <label class="text-sm font-medium text-gray-500">Date</label>
            <div class="mt-1">{{ formatSessionDate(session.date) }}</div>
          </div>
          <div>
            <label class="text-sm font-medium text-gray-500">Heures</label>
            <div class="mt-1">
              {{ formatSessionTime(session.heureDebut) }} -
              {{ formatSessionTime(session.heureFin) }}
            </div>
          </div>
          <div>
            <label class="text-sm font-medium text-gray-500">Durée</label>
            <div class="mt-1">{{ calculateDuration(session.heureDebut, session.heureFin) }}</div>
          </div>
        </div>
      </AppCard>

      <!-- Campagne et site -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <AppCard>
          <template #header>
            <h3 class="text-lg font-medium">Campagne</h3>
          </template>
          <div class="space-y-2">
            <div>
              <label class="text-sm font-medium text-gray-500">Nom</label>
              <div class="mt-1">{{ session.campagneNom }}</div>
            </div>
          </div>
        </AppCard>

        <AppCard>
          <template #header>
            <h3 class="text-lg font-medium">Site</h3>
          </template>
          <div class="space-y-2">
            <div>
              <label class="text-sm font-medium text-gray-500">Nom</label>
              <div class="mt-1">{{ session.siteNom }}</div>
            </div>
          </div>
        </AppCard>
      </div>

      <!-- Chef de site -->
      <AppCard>
        <template #header>
          <h3 class="text-lg font-medium">Chef de site</h3>
        </template>
        <div class="space-y-2">
          <div>
            <label class="text-sm font-medium text-gray-500">Nom</label>
            <div class="mt-1">{{ session.chefSiteNom }}</div>
          </div>
          <div>
            <label class="text-sm font-medium text-gray-500">Username</label>
            <div class="mt-1 font-mono">{{ session.chefSiteUsername }}</div>
          </div>
        </div>
      </AppCard>

      <!-- Notes -->
      <AppCard v-if="session.notes">
        <template #header>
          <h3 class="text-lg font-medium">Notes</h3>
        </template>
        <div class="whitespace-pre-wrap">{{ session.notes }}</div>
      </AppCard>

      <!-- Statistiques -->
      <AppCard v-if="sessionStats">
        <template #header>
          <h3 class="text-lg font-medium">Statistiques de la session</h3>
        </template>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="text-center">
            <div class="text-2xl font-bold text-blue-600">{{ sessionStats.totalEnroles || 0 }}</div>
            <div class="text-sm text-gray-500">Total enrôlés</div>
          </div>
          <div class="text-center">
            <div class="text-2xl font-bold text-green-600">{{ sessionStats.hommes || 0 }}</div>
            <div class="text-sm text-gray-500">Hommes</div>
          </div>
          <div class="text-center">
            <div class="text-2xl font-bold text-pink-600">{{ sessionStats.femmes || 0 }}</div>
            <div class="text-sm text-gray-500">Femmes</div>
          </div>
        </div>
      </AppCard>

      <!-- Actions -->
      <AppCard>
        <template #header>
          <h3 class="text-lg font-medium">Actions</h3>
        </template>
        <div class="flex flex-wrap gap-2">
          <AppButton
            v-if="canStartSession"
            @click="startSession"
            variant="success"
            :disabled="!canStart"
          >
            Démarrer la session
          </AppButton>
          <AppButton v-if="canStopSession" @click="stopSession" variant="warning">
            Arrêter la session
          </AppButton>
          <AppButton v-if="canSuspendSession" @click="suspendSession" variant="secondary">
            Suspendre la session
          </AppButton>
          <AppButton v-if="canResumeSession" @click="resumeSession" variant="info">
            Reprendre la session
          </AppButton>
        </div>
      </AppCard>
    </div>

    <!-- Modale d'édition -->
    <ModalSession
      :open="editModalOpen"
      :session="session"
      @close="editModalOpen = false"
      @saved="refreshSession"
    />
  </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppCard from '@/components/ui/AppCard.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppBadge from '@/components/ui/AppBadge.vue'
import SkeletonRow from '@/components/ui/SkeletonRow.vue'
import ModalSession from './ModalSession.vue'
import { useAuthStore } from '@/stores/auth'
import { useSessionsStore } from '@/stores/sessions'
import {
  formatSessionTime,
  formatSessionDate,
  getStatusColor,
  getStatusLabel
} from '@/api/sessions'

export default {
  name: 'SessionDetailPage',
  components: { AppCard, AppButton, AppBadge, SkeletonRow, ModalSession },
  setup() {
    const route = useRoute()
    const router = useRouter()
    const auth = useAuthStore()
    const sessionsStore = useSessionsStore()

    const loading = ref(true)
    const editModalOpen = ref(false)
    const sessionStats = ref(null)

    const session = computed(() => sessionsStore.currentSession)
    const canEdit = computed(() => auth.hasRole(['ADMIN', 'SUPERVISEUR_CAMPAGNE']))
    const canDelete = computed(() => auth.hasRole(['ADMIN']))

    // Permissions pour les actions
    const canStartSession = computed(() =>
      auth.hasRole(['ADMIN', 'SUPERVISEUR_CAMPAGNE', 'COORDONATEUR_VILLE'])
    )
    const canStopSession = computed(() =>
      auth.hasRole(['ADMIN', 'SUPERVISEUR_CAMPAGNE', 'COORDONATEUR_VILLE'])
    )
    const canSuspendSession = computed(() => auth.hasRole(['ADMIN', 'SUPERVISEUR_CAMPAGNE']))
    const canResumeSession = computed(() => auth.hasRole(['ADMIN', 'SUPERVISEUR_CAMPAGNE']))

    const canStart = computed(() => session.value?.statut === 'PROGRAMMEE')
    const canStop = computed(() => session.value?.statut === 'OUVERTE')
    const canSuspend = computed(() => session.value?.statut === 'OUVERTE')
    const canResume = computed(() => session.value?.statut === 'SUSPENDUE')

    const loadSession = async () => {
      loading.value = true
      try {
        await sessionsStore.fetchSession(route.params.code)
        await loadSessionStats()
      } catch (error) {
        console.error('Erreur lors du chargement de la session:', error)
        router.push('/sessions')
      } finally {
        loading.value = false
      }
    }

    const loadSessionStats = async () => {
      try {
        const stats = await sessionsStore.fetchSessionStats(route.params.code)
        sessionStats.value = stats
      } catch (error) {
        console.error('Erreur lors du chargement des statistiques:', error)
      }
    }

    const editSession = () => {
      editModalOpen.value = true
    }

    const deleteSession = async () => {
      if (confirm(`Êtes-vous sûr de vouloir supprimer la session "${session.value.nom}" ?`)) {
        try {
          await sessionsStore.deleteSession(session.value.code)
          router.push('/sessions')
        } catch (error) {
          console.error('Erreur lors de la suppression:', error)
        }
      }
    }

    const startSession = async () => {
      try {
        // TODO: Implémenter l'action de démarrage
        console.log('Démarrer la session:', session.value.code)
      } catch (error) {
        console.error('Erreur lors du démarrage:', error)
      }
    }

    const stopSession = async () => {
      try {
        // TODO: Implémenter l'action d'arrêt
        console.log('Arrêter la session:', session.value.code)
      } catch (error) {
        console.error("Erreur lors de l'arrêt:", error)
      }
    }

    const suspendSession = async () => {
      try {
        // TODO: Implémenter l'action de suspension
        console.log('Suspendre la session:', session.value.code)
      } catch (error) {
        console.error('Erreur lors de la suspension:', error)
      }
    }

    const resumeSession = async () => {
      try {
        // TODO: Implémenter l'action de reprise
        console.log('Reprendre la session:', session.value.code)
      } catch (error) {
        console.error('Erreur lors de la reprise:', error)
      }
    }

    const refreshSession = async () => {
      await loadSession()
      editModalOpen.value = false
    }

    const calculateDuration = (heureDebut, heureFin) => {
      if (!heureDebut || !heureFin) return '-'
      const debutMinutes = heureDebut.hour * 60 + heureDebut.minute
      const finMinutes = heureFin.hour * 60 + heureFin.minute
      const durationMinutes = finMinutes - debutMinutes
      const hours = Math.floor(durationMinutes / 60)
      const minutes = durationMinutes % 60
      return `${hours}h${minutes.toString().padStart(2, '0')}`
    }

    onMounted(loadSession)

    return {
      // État
      loading,
      editModalOpen,
      sessionStats,

      // Computed
      session,
      canEdit,
      canDelete,
      canStartSession,
      canStopSession,
      canSuspendSession,
      canResumeSession,
      canStart,
      canStop,
      canSuspend,
      canResume,

      // Actions
      editSession,
      deleteSession,
      startSession,
      stopSession,
      suspendSession,
      resumeSession,
      refreshSession,

      // Utilitaires
      formatSessionTime,
      formatSessionDate,
      getStatusColor,
      getStatusLabel,
      calculateDuration
    }
  }
}
</script>
