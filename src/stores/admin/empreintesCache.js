import { defineStore } from 'pinia'
import { empreintesCacheAdminApi } from '@/api/admin/empreintesCache'

export const useEmpreintesCacheAdminStore = defineStore('empreintesCacheAdmin', {
  state: () => ({
    stats: null,
    loading: false,
    warming: false,
    error: null
  }),

  actions: {
    async fetchStats() {
      try {
        this.loading = true
        this.error = null
        const { data } = await empreintesCacheAdminApi.getStats()
        this.stats = data
        return data
      } catch (e) {
        this.error = e.message || 'Erreur lors du chargement des stats'
        this.stats = null
        throw e
      } finally {
        this.loading = false
      }
    },

    async warmup() {
      try {
        this.warming = true
        this.error = null
        const { data } = await empreintesCacheAdminApi.warmup()
        return data
      } catch (e) {
        this.error = e.message || 'Erreur lors du warmup'
        throw e
      } finally {
        this.warming = false
      }
    }
  }
})
