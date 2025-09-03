import { http } from '@/services/http'

export async function apiListCampagnes(params) {
  return http.get('/api/v1/campagnes', { params })
}

export async function apiSearchCampagnes(params) {
  return http.get('/api/v1/campagnes/rechercher', { params })
}

export async function apiListCampagnesByStatut(statut, params) {
  return http.get(`/api/v1/campagnes/statut/${encodeURIComponent(statut)}`, { params })
}

export async function apiCreateCampagne(payload) {
  return http.post('/api/v1/campagnes', payload)
}

export async function apiUpdateCampagne(code, payload) {
  return http.put(`/api/v1/campagnes/${encodeURIComponent(code)}`, payload)
}

export async function apiDeleteCampagne(code) {
  return http.delete(`/api/v1/campagnes/${encodeURIComponent(code)}`)
}
