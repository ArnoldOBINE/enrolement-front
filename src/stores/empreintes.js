import { defineStore } from 'pinia'
import { empreintesApi } from '@/api/empreintes'

export const useEmpreintesStore = defineStore('empreintes', {
  state: () => ({
    empreintes: [],
    stats: null,
    etat: null,
    loading: false,
    error: null
  }),

  getters: {
    // Empreintes groupées par doigt
    empreintesByFinger: state => {
      const grouped = {}
      state.empreintes.forEach(emp => {
        if (!grouped[emp.finger]) {
          grouped[emp.finger] = []
        }
        grouped[emp.finger].push(emp)
      })
      return grouped
    },

    // Statistiques de qualité
    qualityStats: state => {
      if (!state.stats) return null
      return {
        qualiteMoyenne: state.stats.qualiteMoyenne || 0,
        excellente: state.stats.excellente || 0,
        bonne: state.stats.bonne || 0,
        moyenne: state.stats.moyenne || 0,
        faible: state.stats.faible || 0,
        insuffisante: state.stats.insuffisante || 0
      }
    },

    // Doigts capturés vs manquants
    captureStatus: state => {
      if (!state.etat) return null
      return {
        captures: state.etat.captures || [],
        manquants: state.etat.manquants || [],
        total: (state.etat.captures?.length || 0) + (state.etat.manquants?.length || 0)
      }
    }
  },

  actions: {
    // Charger les empreintes d'un enrôlement
    async fetchByEnrollment(enrollmentCode) {
      try {
        this.loading = true
        this.error = null
        const response = await empreintesApi.getByEnrollment(enrollmentCode)
        this.empreintes = response.data || []
        return this.empreintes
      } catch (error) {
        this.error = error.message
        this.empreintes = []
        throw error
      } finally {
        this.loading = false
      }
    },

    // Charger les statistiques
    async fetchStats(enrollmentCode) {
      try {
        this.loading = true
        this.error = null
        const response = await empreintesApi.getStats(enrollmentCode)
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

    // Charger l'état des empreintes
    async fetchEtat(enrollmentCode) {
      try {
        this.loading = true
        this.error = null
        const response = await empreintesApi.getEtat(enrollmentCode)
        this.etat = response.data
        return this.etat
      } catch (error) {
        this.error = error.message
        this.etat = null
        throw error
      } finally {
        this.loading = false
      }
    },

    // Télécharger l'image d'une empreinte
    async downloadImage(filename) {
      const response = await empreintesApi.getImage(filename)
      return response.data
    },

    // Supprimer une empreinte
    async deleteEmpreinte(empreinteCode) {
      try {
        this.loading = true
        this.error = null
        await empreintesApi.delete(empreinteCode)
        // Retirer de la liste locale
        this.empreintes = this.empreintes.filter(emp => emp.code !== empreinteCode)
        return true
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    // Enregistrer une empreinte
    async createEmpreinte(data) {
      try {
        this.loading = true
        this.error = null
        const response = await empreintesApi.create(data)
        // Ajouter à la liste locale
        this.empreintes.push(response.data)
        return response.data
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    // Matching de templates
    async matcher(data) {
      try {
        this.loading = true
        this.error = null
        const response = await empreintesApi.matcher(data)
        return response.data
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    // Tester la connexion
    async testConnexion() {
      try {
        this.loading = true
        this.error = null
        const response = await empreintesApi.testConnexion()
        return response.data
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    // Charger toutes les données d'un enrôlement
    async loadEnrollmentData(enrollmentCode) {
      try {
        await Promise.all([
          this.fetchByEnrollment(enrollmentCode),
          this.fetchStats(enrollmentCode),
          this.fetchEtat(enrollmentCode)
        ])
      } catch (error) {
        console.error("Erreur lors du chargement des données d'empreintes:", error)
        throw error
      }
    },

    // Réinitialiser le store
    reset() {
      this.empreintes = []
      this.stats = null
      this.etat = null
      this.loading = false
      this.error = null
    }
  }
})
