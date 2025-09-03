import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getCodeFromResponse } from '@/utils/entity'
import * as api from '@/api/enrolements'

export const useEnrolementsStore = defineStore('enrolements', () => {
  const page = ref({ content: [], totalPages: 1, totalElements: 0, number: 0, size: 10 })
  const current = ref(null)
  const loading = ref(false)
  const stats = ref({})
  const lastEnrolementCode = ref(null)

  const fetchByStatus = async (
    statut,
    params = { page: 0, size: 10, sort: ['dateCreation,desc'] }
  ) => {
    loading.value = true
    try {
      const { data } = await api.apiListByStatus(statut, params)
      page.value = data
      return data
    } finally {
      loading.value = false
    }
  }

  const fetchBySession = async (
    sessionCode,
    params = { page: 0, size: 10, sort: ['dateCreation,desc'] }
  ) => {
    loading.value = true
    try {
      const { data } = await api.apiListBySession(sessionCode, params)
      page.value = data
      return data
    } finally {
      loading.value = false
    }
  }

  const fetchBySessionAndStation = async (
    sessionCode,
    stationCode,
    params = { page: 0, size: 10, sort: ['dateCreation,desc'] }
  ) => {
    loading.value = true
    try {
      const { data } = await api.apiListBySessionAndStation(sessionCode, stationCode, params)
      page.value = data
      return data
    } finally {
      loading.value = false
    }
  }

  const fetchByTicket = async numeroTicket => {
    loading.value = true
    try {
      const { data } = await api.apiGetByTicket(numeroTicket)
      current.value = data
      return data
    } finally {
      loading.value = false
    }
  }

  const fetchRecents = async (limite = 10) => {
    const { data } = await api.apiRecents(limite)
    return data
  }

  const fetchStatsGlobales = async () => {
    const { data } = await api.apiStatsGlobales()
    stats.value = data
    return data
  }

  const fetchStatsPeriode = async (debut, fin) => {
    const { data } = await api.apiStatsPeriode({ debut, fin })
    return data
  }

  const demarrer = async payload => {
    const { data } = await api.apiDemarrer(payload)
    lastEnrolementCode.value = getCodeFromResponse(data)
    return data
  }
  const terminer = async (code, payload) => {
    const { data } = await api.apiTerminer(code, payload)
    lastEnrolementCode.value = getCodeFromResponse(data) || code
    return data
  }
  const updateEmpreintes = async (code, payload) => api.apiUpdateEmpreintes(code, payload)
  const annuler = async (code, raison) => api.apiAnnuler(code, raison)
  const marquerEchec = async (code, payload) => api.apiMarquerEchec(code, payload)
  const valider = async numeroTicket => api.apiValider(numeroTicket)
  const rejeter = async (numeroTicket, raison) => api.apiRejeter(numeroTicket, raison)
  const genererTicket = async () => api.apiGenererTicket()

  const afisValidate = async file => api.apiAfisValidateZip(file)
  const afisUpload = async (identiteJson, file) => api.apiAfisUpload(identiteJson, file)
  const afisIdentifier = async payload => api.apiAfisIdentifier(payload)

  return {
    page,
    current,
    loading,
    stats,
    lastEnrolementCode,
    fetchByStatus,
    fetchBySession,
    fetchBySessionAndStation,
    fetchByTicket,
    fetchRecents,
    fetchStatsGlobales,
    fetchStatsPeriode,
    demarrer,
    terminer,
    updateEmpreintes,
    annuler,
    marquerEchec,
    valider,
    rejeter,
    genererTicket,
    afisValidate,
    afisUpload,
    afisIdentifier
  }
})
