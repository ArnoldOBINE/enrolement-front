import { defineStore } from 'pinia'
import { getCodeFromResponse } from '@/utils/entity'
import {
  apiListRegions,
  apiSearchRegions,
  apiCreateRegion,
  apiUpdateRegion,
  apiDeleteRegion,
  apiRegionsStats,
  apiListVilles,
  apiSearchVilles,
  apiListSites,
  apiListStations,
  apiCreateVille,
  apiUpdateVille,
  apiDeleteVille,
  apiCreateSite,
  apiUpdateSite,
  apiDeleteSite,
  apiCreateStation,
  apiUpdateStation,
  apiDeleteStation,
  apiListPays,
  apiSearchPays,
  apiCreatePays,
  apiUpdatePays,
  apiDeletePays,
  apiListPrefectures,
  apiSearchPrefectures,
  apiCreatePrefecture,
  apiUpdatePrefecture,
  apiDeletePrefecture,
  apiListSousPrefectures,
  apiSearchSousPrefectures,
  apiCreateSousPrefecture,
  apiUpdateSousPrefecture,
  apiDeleteSousPrefecture
} from '@/api/referentiels'

export const useReferentialsStore = defineStore('referentials', {
  state: () => ({
    regions: { page: null, fetchedAt: 0 },
    villes: { page: null, fetchedAt: 0 },
    sites: { data: null, fetchedAt: 0 },
    stations: { data: null, fetchedAt: 0 },
    pays: { page: null, fetchedAt: 0 },
    prefectures: { page: null, fetchedAt: 0 },
    sousPrefectures: { page: null, fetchedAt: 0 },
    lastCodes: {
      region: null,
      ville: null,
      site: null,
      station: null,
      pays: null,
      prefecture: null,
      sousPrefecture: null
    }
  }),
  actions: {
    async fetchRegions(params = { page: 0, size: 10, sort: ['nom,asc'], paysCodeISO: '' }) {
      const now = Date.now()
      const ttlMs = 30_000
      if (this.regions.page && now - this.regions.fetchedAt < ttlMs) return this.regions.page
      const { data } = await apiListRegions(params)
      this.regions = { page: data, fetchedAt: now }
      return data
    },
    async searchRegions(terme, params = { page: 0, size: 10, sort: ['nom,asc'] }) {
      const { data } = await apiSearchRegions({ ...params, terme })
      return data
    },
    async createRegion(payload) {
      const { data } = await apiCreateRegion(payload)
      this.lastCodes.region = getCodeFromResponse(data)
      return this.fetchRegions()
    },
    async updateRegion(code, payload) {
      const { data } = await apiUpdateRegion(code, payload)
      this.lastCodes.region = getCodeFromResponse(data) || code
      return this.fetchRegions()
    },
    async deleteRegion(code) {
      await apiDeleteRegion(code)
      return this.fetchRegions()
    },
    async getRegionsStats() {
      const { data } = await apiRegionsStats()
      return data
    },
    async fetchVilles(params = { page: 0, size: 10, sort: ['nom,asc'] }) {
      const now = Date.now()
      const ttlMs = 30_000
      if (this.villes.page && now - this.villes.fetchedAt < ttlMs) return this.villes.page
      const { data } = await apiListVilles(params)
      this.villes = { page: data, fetchedAt: now }
      return data
    },
    async searchVilles(terme, params = { page: 0, size: 10, sort: ['nom,asc'] }) {
      const { data } = await apiSearchVilles({ ...params, terme })
      return data
    },
    async fetchSites({ force = false } = {}) {
      const now = Date.now()
      const ttlMs = 60_000
      if (!force && this.sites.data && now - this.sites.fetchedAt < ttlMs) {
        return this.sites.data
      }
      const { data } = await apiListSites()
      this.sites = { data: Array.isArray(data) ? data : [], fetchedAt: now }
      return this.sites.data
    },
    async fetchStations({ force = false } = {}) {
      const now = Date.now()
      const ttlMs = 60_000
      if (!force && this.stations.data && now - this.stations.fetchedAt < ttlMs) {
        return this.stations.data
      }
      const { data } = await apiListStations()
      this.stations = { data: Array.isArray(data) ? data : [], fetchedAt: now }
      return this.stations.data
    },
    async createVille(payload) {
      const { data } = await apiCreateVille(payload)
      this.lastCodes.ville = getCodeFromResponse(data)
      return this.fetchVilles({ force: true })
    },
    async updateVille(code, payload) {
      const { data } = await apiUpdateVille(code, payload)
      this.lastCodes.ville = getCodeFromResponse(data) || code
      return this.fetchVilles({ force: true })
    },
    async deleteVille(code) {
      await apiDeleteVille(code)
      return this.fetchVilles({ force: true })
    },
    async createSite(payload) {
      const { data } = await apiCreateSite(payload)
      this.lastCodes.site = getCodeFromResponse(data)
      return this.fetchSites({ force: true })
    },
    async updateSite(code, payload) {
      const { data } = await apiUpdateSite(code, payload)
      this.lastCodes.site = getCodeFromResponse(data) || code
      return this.fetchSites({ force: true })
    },
    async deleteSite(code) {
      await apiDeleteSite(code)
      return this.fetchSites({ force: true })
    },
    async createStation(payload) {
      const { data } = await apiCreateStation(payload)
      this.lastCodes.station = getCodeFromResponse(data)
      return this.fetchStations({ force: true })
    },
    async updateStation(code, payload) {
      const { data } = await apiUpdateStation(code, payload)
      this.lastCodes.station = getCodeFromResponse(data) || code
      return this.fetchStations({ force: true })
    },
    async deleteStation(code) {
      await apiDeleteStation(code)
      return this.fetchStations({ force: true })
    },
    // Pays - paginated API
    async fetchPays(params = { page: 0, size: 10, sort: ['nom,asc'] }) {
      const now = Date.now()
      const ttlMs = 30_000
      if (this.pays.page && now - this.pays.fetchedAt < ttlMs) return this.pays.page
      const { data } = await apiListPays(params)
      this.pays = { page: data, fetchedAt: now }
      return data
    },
    async searchPays(terme, params = { page: 0, size: 10, sort: ['nom,asc'] }) {
      const { data } = await apiSearchPays({ ...params, terme })
      return data
    },
    async createPays(payload) {
      const { data } = await apiCreatePays(payload)
      this.lastCodes.pays = getCodeFromResponse(data)
      return this.fetchPays()
    },
    async updatePays(codeISO, payload) {
      const { data } = await apiUpdatePays(codeISO, payload)
      this.lastCodes.pays = getCodeFromResponse(data) || codeISO
      return this.fetchPays()
    },
    async deletePays(codeISO) {
      await apiDeletePays(codeISO)
      return this.fetchPays()
    },
    // Préfectures
    async fetchPrefectures(params = { page: 0, size: 10, sort: ['nom,asc'] }) {
      const now = Date.now()
      const ttlMs = 30_000
      if (this.prefectures.page && now - this.prefectures.fetchedAt < ttlMs)
        return this.prefectures.page
      const { data } = await apiListPrefectures(params)
      this.prefectures = { page: data, fetchedAt: now }
      return data
    },
    async searchPrefectures(terme, params = { page: 0, size: 10, sort: ['nom,asc'] }) {
      const { data } = await apiSearchPrefectures({ ...params, terme })
      return data
    },
    async createPrefecture(payload) {
      const { data } = await apiCreatePrefecture(payload)
      this.lastCodes.prefecture = getCodeFromResponse(data)
      return this.fetchPrefectures()
    },
    async updatePrefecture(code, payload) {
      const { data } = await apiUpdatePrefecture(code, payload)
      this.lastCodes.prefecture = getCodeFromResponse(data) || code
      return this.fetchPrefectures()
    },
    async deletePrefecture(code) {
      await apiDeletePrefecture(code)
      return this.fetchPrefectures()
    },
    // Sous-préfectures
    async fetchSousPrefectures(params = { page: 0, size: 10, sort: ['nom,asc'] }) {
      const now = Date.now()
      const ttlMs = 30_000
      if (this.sousPrefectures.page && now - this.sousPrefectures.fetchedAt < ttlMs)
        return this.sousPrefectures.page
      const { data } = await apiListSousPrefectures(params)
      this.sousPrefectures = { page: data, fetchedAt: now }
      return data
    },
    async searchSousPrefectures(terme, params = { page: 0, size: 10, sort: ['nom,asc'] }) {
      const { data } = await apiSearchSousPrefectures({ ...params, terme })
      return data
    },
    async createSousPrefecture(payload) {
      const { data } = await apiCreateSousPrefecture(payload)
      this.lastCodes.sousPrefecture = getCodeFromResponse(data)
      return this.fetchSousPrefectures()
    },
    async updateSousPrefecture(code, payload) {
      const { data } = await apiUpdateSousPrefecture(code, payload)
      this.lastCodes.sousPrefecture = getCodeFromResponse(data) || code
      return this.fetchSousPrefectures()
    },
    async deleteSousPrefecture(code) {
      await apiDeleteSousPrefecture(code)
      return this.fetchSousPrefectures()
    }
  }
})
