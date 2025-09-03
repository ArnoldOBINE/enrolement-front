import { http } from '@/services/http'

// Types pour les sessions
export const SESSION_STATUS = {
  PROGRAMMEE: 'PROGRAMMEE',
  OUVERTE: 'OUVERTE',
  FERMEE: 'FERMEE',
  SUSPENDUE: 'SUSPENDUE',
  FORCEE_FERMEE: 'FORCEE_FERMEE'
}

// Endpoints principaux
export const apiListSessions = (params = {}) => {
  const { page = 0, size = 10, sort = ['date,desc'] } = params
  return http.get('/api/v1/sessions', { params: { page, size, sort } })
}

export const apiGetSession = code => {
  return http.get(`/api/v1/sessions/${code}`)
}

export const apiCreateSession = sessionData => {
  return http.post('/api/v1/sessions', sessionData, { toastSuccessMessage: 'Session créée' })
}

export const apiDeleteSession = code => {
  return http.delete(`/api/v1/sessions/${code}`, { toastSuccessMessage: 'Session supprimée' })
}

// Recherche et filtrage
export const apiSearchSessions = (params = {}) => {
  const { nom, page = 0, size = 10, sort = ['date,desc'] } = params
  return http.get('/api/v1/sessions/rechercher', { params: { nom, page, size, sort } })
}

export const apiGetSessionsByStatus = statut => {
  return http.get(`/api/v1/sessions/statut/${statut}`)
}

export const apiGetSessionsBySite = (siteCode, params = {}) => {
  const { page = 0, size = 10, sort = ['date,desc'] } = params
  return http.get(`/api/v1/sessions/site/${siteCode}`, { params: { page, size, sort } })
}

export const apiGetSessionsByCampagne = (campagneCode, params = {}) => {
  const { page = 0, size = 10, sort = ['date,desc'] } = params
  return http.get(`/api/v1/sessions/campagne/${campagneCode}`, { params: { page, size, sort } })
}

export const apiGetSessionsByPeriod = (params = {}) => {
  const { debut, fin, page = 0, size = 10, sort = ['date,desc'] } = params
  return http.get('/api/v1/sessions/periode', { params: { debut, fin, page, size, sort } })
}

// Sessions spéciales
export const apiGetSessionsEnCours = () => {
  return http.get('/api/v1/sessions/en-cours')
}

export const apiGetSessionsAujourdHui = () => {
  return http.get('/api/v1/sessions/aujourd-hui')
}

export const apiGetSessionsTerminentBientot = (heures = 2) => {
  return http.get('/api/v1/sessions/terminent-bientot', { params: { heures } })
}

// Statistiques
export const apiGetSessionsStats = () => {
  return http.get('/api/v1/sessions/statistiques')
}

export const apiGetSessionStats = code => {
  return http.get(`/api/v1/sessions/${code}/statistiques`)
}

// Utilitaires
export const apiCanStartSession = code => {
  return http.get(`/api/v1/sessions/${code}/peut-etre-demarree`)
}

export const apiGetSessionStatuses = () => {
  return http.get('/api/v1/sessions/test/statuts')
}

// Formatage des données
export const formatSessionTime = timeObj => {
  if (!timeObj) return '-'
  const { hour, minute } = timeObj
  return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
}

export const formatSessionDate = dateStr => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

export const getStatusColor = statut => {
  const colors = {
    [SESSION_STATUS.PROGRAMMEE]: 'bg-blue-100 text-blue-800',
    [SESSION_STATUS.OUVERTE]: 'bg-green-100 text-green-800',
    [SESSION_STATUS.FERMEE]: 'bg-gray-100 text-gray-800',
    [SESSION_STATUS.SUSPENDUE]: 'bg-yellow-100 text-yellow-800',
    [SESSION_STATUS.FORCEE_FERMEE]: 'bg-red-100 text-red-800'
  }
  return colors[statut] || 'bg-gray-100 text-gray-800'
}

export const getStatusLabel = statut => {
  const labels = {
    [SESSION_STATUS.PROGRAMMEE]: 'Programmée',
    [SESSION_STATUS.OUVERTE]: 'Ouverte',
    [SESSION_STATUS.FERMEE]: 'Fermée',
    [SESSION_STATUS.SUSPENDUE]: 'Suspendue',
    [SESSION_STATUS.FORCEE_FERMEE]: 'Forcée fermée'
  }
  return labels[statut] || statut
}
