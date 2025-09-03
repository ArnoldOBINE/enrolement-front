import { defineStore } from 'pinia'
import {
  apiListCampagnes,
  apiSearchCampagnes,
  apiListCampagnesByStatut,
  apiCreateCampagne,
  apiUpdateCampagne,
  apiDeleteCampagne
} from '@/api/campagnes'

export const useCampagnesStore = defineStore('campagnes', {
  state: () => ({ page: null, fetchedAt: 0 }),
  actions: {
    async fetchCampagnes(params = { page: 0, size: 10, sort: ['nom,asc'] }) {
      const now = Date.now()
      const ttlMs = 30_000
      if (this.page && now - this.fetchedAt < ttlMs) return this.page
      const { data } = await apiListCampagnes(params)
      this.page = data
      this.fetchedAt = now
      return data
    },
    async searchCampagnes(terme, params = { page: 0, size: 10, sort: ['nom,asc'] }) {
      const { data } = await apiSearchCampagnes({ ...params, terme })
      return data
    },
    async listByStatut(statut, params = { page: 0, size: 10, sort: ['nom,asc'] }) {
      const { data } = await apiListCampagnesByStatut(statut, params)
      return data
    },
    async createCampagne(payload) {
      await apiCreateCampagne(payload)
      return this.fetchCampagnes()
    },
    async updateCampagne(code, payload) {
      await apiUpdateCampagne(code, payload)
      return this.fetchCampagnes()
    },
    async deleteCampagne(code) {
      await apiDeleteCampagne(code)
      return this.fetchCampagnes()
    }
  }
})
