import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as sessionsApi from '@/api/sessions'
import { getCodeFromResponse } from '@/utils/entity'

export const useSessionsStore = defineStore('sessions', () => {
  // State
  const sessions = ref([])
  const currentSession = ref(null)
  const loading = ref(false)
  const lastSessionCode = ref(null)
  const stats = ref({})
  const filters = ref({
    statut: '',
    siteCode: '',
    campagneCode: '',
    periode: { debut: null, fin: null }
  })

  // Getters
  const sessionsByStatus = computed(() => {
    if (!filters.value.statut) return sessions.value
    return sessions.value.filter(s => s.statut === filters.value.statut)
  })

  const sessionsBySite = computed(() => {
    if (!filters.value.siteCode) return sessions.value
    return sessions.value.filter(s => s.siteCode === filters.value.siteCode)
  })

  const sessionsByCampagne = computed(() => {
    if (!filters.value.campagneCode) return sessions.value
    return sessions.value.filter(s => s.campagneCode === filters.value.campagneCode)
  })

  const sessionsByPeriod = computed(() => {
    const { debut, fin } = filters.value.periode
    if (!debut || !fin) return sessions.value

    const debutDate = new Date(debut)
    const finDate = new Date(fin)

    return sessions.value.filter(s => {
      const sessionDate = new Date(s.date)
      return sessionDate >= debutDate && sessionDate <= finDate
    })
  })

  const sessionsEnCours = computed(() => {
    return sessions.value.filter(s => s.statut === 'OUVERTE')
  })

  const sessionsAujourdHui = computed(() => {
    const today = new Date().toISOString().split('T')[0]
    return sessions.value.filter(s => s.date === today)
  })

  // Actions principales
  const fetchSessions = async (params = { page: 0, size: 10, sort: ['date,desc'] }) => {
    loading.value = true
    try {
      const { data } = await sessionsApi.apiListSessions(params)
      sessions.value = data?.content || []
      return data
    } finally {
      loading.value = false
    }
  }

  const fetchSession = async code => {
    loading.value = true
    try {
      const { data } = await sessionsApi.apiGetSession(code)
      currentSession.value = data
      return data
    } finally {
      loading.value = false
    }
  }

  const createSession = async sessionData => {
    loading.value = true
    try {
      const { data } = await sessionsApi.apiCreateSession(sessionData)
      lastSessionCode.value = getCodeFromResponse(data)
      await fetchSessions() // Rafraîchir la liste
      return data
    } finally {
      loading.value = false
    }
  }

  const deleteSession = async code => {
    loading.value = true
    try {
      await sessionsApi.apiDeleteSession(code)
      await fetchSessions() // Rafraîchir la liste
    } finally {
      loading.value = false
    }
  }

  // Actions de recherche et filtrage
  const searchSessions = async (params = {}) => {
    loading.value = true
    try {
      const { data } = await sessionsApi.apiSearchSessions(params)
      sessions.value = data?.content || []
      return data
    } finally {
      loading.value = false
    }
  }

  const fetchSessionsByStatus = async statut => {
    loading.value = true
    try {
      const { data } = await sessionsApi.apiGetSessionsByStatus(statut)
      sessions.value = Array.isArray(data) ? data : []
      return data
    } finally {
      loading.value = false
    }
  }

  const fetchSessionsBySite = async (siteCode, params = {}) => {
    loading.value = true
    try {
      const { data } = await sessionsApi.apiGetSessionsBySite(siteCode, params)
      sessions.value = data?.content || []
      return data
    } finally {
      loading.value = false
    }
  }

  const fetchSessionsByCampagne = async (campagneCode, params = {}) => {
    loading.value = true
    try {
      const { data } = await sessionsApi.apiGetSessionsByCampagne(campagneCode, params)
      sessions.value = data?.content || []
      return data
    } finally {
      loading.value = false
    }
  }

  const fetchSessionsByPeriod = async (params = {}) => {
    loading.value = true
    try {
      const { data } = await sessionsApi.apiGetSessionsByPeriod(params)
      sessions.value = data?.content || []
      return data
    } finally {
      loading.value = false
    }
  }

  // Actions pour sessions spéciales
  const fetchSessionsEnCours = async () => {
    loading.value = true
    try {
      const { data } = await sessionsApi.apiGetSessionsEnCours()
      return data
    } finally {
      loading.value = false
    }
  }

  const fetchSessionsAujourdHui = async () => {
    loading.value = true
    try {
      const { data } = await sessionsApi.apiGetSessionsAujourdHui()
      return data
    } finally {
      loading.value = false
    }
  }

  const fetchSessionsTerminentBientot = async (heures = 2) => {
    loading.value = true
    try {
      const { data } = await sessionsApi.apiGetSessionsTerminentBientot(heures)
      return data
    } finally {
      loading.value = false
    }
  }

  // Actions pour statistiques
  const fetchSessionsStats = async () => {
    loading.value = true
    try {
      const { data } = await sessionsApi.apiGetSessionsStats()
      stats.value = data
      return data
    } finally {
      loading.value = false
    }
  }

  const fetchSessionStats = async code => {
    loading.value = true
    try {
      const { data } = await sessionsApi.apiGetSessionStats(code)
      return data
    } finally {
      loading.value = false
    }
  }

  // Actions utilitaires
  const canStartSession = async code => {
    try {
      const { data } = await sessionsApi.apiCanStartSession(code)
      return data
    } catch (error) {
      return false
    }
  }

  const getSessionStatuses = async () => {
    try {
      const { data } = await sessionsApi.apiGetSessionStatuses()
      return data
    } catch (error) {
      return []
    }
  }

  // Gestion des filtres
  const setFilter = (key, value) => {
    filters.value[key] = value
  }

  const clearFilters = () => {
    filters.value = {
      statut: '',
      siteCode: '',
      campagneCode: '',
      periode: { debut: null, fin: null }
    }
  }

  const applyFilters = async () => {
    const activeFilters = Object.entries(filters.value).filter(([, value]) => {
      if (typeof value === 'object' && value !== null) {
        return Object.values(value).some(v => v !== null && v !== '')
      }
      return value !== null && value !== ''
    })

    if (activeFilters.length === 0) {
      return await fetchSessions()
    }

    // Appliquer les filtres actifs
    if (filters.value.statut) {
      return await fetchSessionsByStatus(filters.value.statut)
    }

    if (filters.value.siteCode) {
      return await fetchSessionsBySite(filters.value.siteCode)
    }

    if (filters.value.campagneCode) {
      return await fetchSessionsByCampagne(filters.value.campagneCode)
    }

    if (filters.value.periode.debut && filters.value.periode.fin) {
      return await fetchSessionsByPeriod(filters.value.periode)
    }

    return await fetchSessions()
  }

  return {
    // State
    sessions,
    currentSession,
    loading,
    lastSessionCode,
    stats,
    filters,

    // Getters
    sessionsByStatus,
    sessionsBySite,
    sessionsByCampagne,
    sessionsByPeriod,
    sessionsEnCours,
    sessionsAujourdHui,

    // Actions principales
    fetchSessions,
    fetchSession,
    createSession,
    deleteSession,

    // Actions de recherche et filtrage
    searchSessions,
    fetchSessionsByStatus,
    fetchSessionsBySite,
    fetchSessionsByCampagne,
    fetchSessionsByPeriod,

    // Actions pour sessions spéciales
    fetchSessionsEnCours,
    fetchSessionsAujourdHui,
    fetchSessionsTerminentBientot,

    // Actions pour statistiques
    fetchSessionsStats,
    fetchSessionStats,

    // Actions utilitaires
    canStartSession,
    getSessionStatuses,

    // Gestion des filtres
    setFilter,
    clearFilters,
    applyFilters
  }
})
