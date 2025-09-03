import { defineStore } from 'pinia'
import { publicApi } from '@/api/public'

export const usePublicStore = defineStore('public', {
  state: () => ({
    status: null,
    stats: null,
    info: null,
    health: null,
    config: null,
    loading: false,
    error: null
  }),

  getters: {
    // Vérifier si tous les services sont opérationnels
    isSystemHealthy: state => {
      return state.health?.status === 'OK' && state.status?.available === true
    },

    // Informations système formatées
    systemInfo: state => {
      if (!state.info) return null
      return {
        version: state.info.version || 'N/A',
        buildDate: state.info.buildDate || 'N/A',
        environment: state.info.environment || 'N/A',
        uptime: state.info.uptime || 'N/A'
      }
    },

    // Statistiques formatées
    formattedStats: state => {
      if (!state.stats) return null
      return {
        totalEnrollments: state.stats.totalEnrollments || 0,
        totalSessions: state.stats.totalSessions || 0,
        activeSessions: state.stats.activeSessions || 0,
        totalUsers: state.stats.totalUsers || 0,
        lastUpdate: state.stats.lastUpdate || 'N/A'
      }
    }
  },

  actions: {
    // Charger le statut des services
    async fetchStatus() {
      try {
        this.loading = true
        this.error = null
        const response = await publicApi.getStatus()
        this.status = response.data
        return this.status
      } catch (error) {
        this.error = error.message
        this.status = null
        throw error
      } finally {
        this.loading = false
      }
    },

    // Charger les statistiques publiques
    async fetchStats() {
      try {
        this.loading = true
        this.error = null
        const response = await publicApi.getStats()
        this.stats = response.data
        return this.stats
      } catch (error) {
        this.error = error.message
        this.stats = null
        throw error
      } finally {
        this.loading = false
      }
    },

    // Charger les informations API
    async fetchInfo() {
      try {
        this.loading = true
        this.error = null
        const response = await publicApi.getInfo()
        this.info = response.data
        return this.info
      } catch (error) {
        this.error = error.message
        this.info = null
        throw error
      } finally {
        this.loading = false
      }
    },

    // Charger l'état de santé
    async fetchHealth() {
      try {
        this.loading = true
        this.error = null
        const response = await publicApi.getHealth()
        this.health = response.data
        return this.health
      } catch (error) {
        this.error = error.message
        this.health = null
        throw error
      } finally {
        this.loading = false
      }
    },

    // Charger la configuration publique
    async fetchConfig() {
      try {
        this.loading = true
        this.error = null
        const response = await publicApi.getConfig()
        this.config = response.data
        return this.config
      } catch (error) {
        this.error = error.message
        this.config = null
        throw error
      } finally {
        this.loading = false
      }
    },

    // Charger toutes les données publiques
    async loadAllData() {
      try {
        await Promise.all([
          this.fetchStatus(),
          this.fetchStats(),
          this.fetchInfo(),
          this.fetchHealth(),
          this.fetchConfig()
        ])
      } catch (error) {
        console.error('Erreur lors du chargement des données publiques:', error)
        throw error
      }
    },

    // Réinitialiser le store
    reset() {
      this.status = null
      this.stats = null
      this.info = null
      this.health = null
      this.config = null
      this.loading = false
      this.error = null
    }
  }
})
