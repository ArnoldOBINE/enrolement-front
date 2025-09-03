<template>
  <div class="p-0">
    <!-- Hero avec Lottie + parallax -->
    <div
      class="relative overflow-hidden"
      v-parallax="0.08"
      style="background: linear-gradient(180deg, #f7f8fa, #ffffff)"
    >
      <div class="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <div v-reveal>
          <h1 class="text-3xl font-semibold mb-2">Tableau de bord</h1>
          <p class="text-gray-600">Suivez l’activité en temps réel avec une interface épurée.</p>
        </div>
        <div v-reveal>
          <LottiePlayer src="/lottie/analytics.json" :height="'260px'" />
        </div>
      </div>
    </div>

    <!-- KPI -->
    <div class="p-4 grid gap-4">
      <h2 class="text-xl font-semibold">KPI</h2>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <AppCard v-reveal>
          <template #header>
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-500">Sessions du jour</span>
              <AppBadge variant="info">Aujourd'hui</AppBadge>
            </div>
          </template>
          <div class="text-3xl font-bold">{{ stats.sessionsToday }}</div>
        </AppCard>
        <AppCard v-reveal>
          <template #header>
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-500">Enrôlements en cours</span>
              <AppBadge variant="warning">En cours</AppBadge>
            </div>
          </template>
          <div class="text-3xl font-bold">{{ stats.enrolementsInProgress }}</div>
        </AppCard>
        <AppCard v-reveal>
          <template #header>
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-500">Utilisateurs actifs</span>
              <AppBadge variant="success">Actifs</AppBadge>
            </div>
          </template>
          <div class="text-3xl font-bold">{{ stats.activeUsers }}</div>
        </AppCard>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { prefetchRouteComponents } from '@/router'
import AppCard from '@/components/ui/AppCard.vue'
import AppBadge from '@/components/ui/AppBadge.vue'
import LottiePlayer from '@/components/ui/LottiePlayer.vue'
import { http } from '@/services/http'
export default {
  name: 'DashboardPage',
  components: { AppCard, AppBadge, LottiePlayer },
  setup() {
    const stats = ref({ sessionsToday: 0, enrolementsInProgress: 0, activeUsers: 0 })
    let timer = null
    const fetchStats = async () => {
      try {
        const { data } = await http.get('/api/v1/dashboard/kpis').catch(() => ({ data: null }))
        if (data) {
          stats.value = {
            sessionsToday: data.sessionsToday ?? 0,
            enrolementsInProgress: data.enrolementsInProgress ?? 0,
            activeUsers: data.activeUsers ?? 0
          }
        }
      } catch (error) {
        console.warn('Error:', error)
      }
    }
    onMounted(() => {
      fetchStats()
      timer = setInterval(fetchStats, 15000)
      // Prefetch probable next routes
      prefetchRouteComponents(['/sessions', '/enrolements'])
    })
    onBeforeUnmount(() => {
      if (timer) clearInterval(timer)
    })
    return { stats }
  }
}
</script>
