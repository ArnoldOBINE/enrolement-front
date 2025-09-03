import { http } from '@/services/http'

// API Functions publiques (sans authentification)
export const publicApi = {
  // Vérifier la disponibilité du service
  getStatus: () => http.get('/api/v1/public/status'),

  // Statistiques publiques
  getStats: () => http.get('/api/v1/public/stats'),

  // Informations sur l'API
  getInfo: () => http.get('/api/v1/public/info'),

  // Vérifier l'état de l'API
  getHealth: () => http.get('/api/v1/public/health'),

  // Configuration publique
  getConfig: () => http.get('/api/v1/public/config')
}

export default publicApi
