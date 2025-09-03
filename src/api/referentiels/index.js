import { http } from '@/services/http'

export async function apiListRegions(params) {
  return http.get('/api/v1/regions', { params })
}

export async function apiSearchRegions(params) {
  return http.get('/api/v1/regions/rechercher', { params })
}

export async function apiCreateRegion(payload) {
  return http.post('/api/v1/regions/create', payload, { toastSuccessMessage: 'Région créée' })
}

export async function apiUpdateRegion(code, payload) {
  return http.put(`/api/v1/regions/${encodeURIComponent(code)}`, payload, {
    toastSuccessMessage: 'Région mise à jour'
  })
}

export async function apiDeleteRegion(code) {
  return http.delete(`/api/v1/regions/${encodeURIComponent(code)}`, {
    toastSuccessMessage: 'Région supprimée'
  })
}

export async function apiRegionsStats() {
  return http.get('/api/v1/regions/stats')
}

// Villes (paged)
export async function apiListVilles(params) {
  return http.get('/api/v1/villes', { params })
}

export async function apiSearchVilles(params) {
  return http.get('/api/v1/villes/rechercher', { params })
}

export async function apiListSites(params) {
  return http.get('/api/v1/sites', { params })
}

export async function apiSearchSites(params) {
  return http.get('/api/v1/sites/rechercher', { params })
}

export async function apiListStations(params) {
  return http.get('/api/v1/referentiels/stations', { params })
}

export async function apiCreateVille(payload) {
  return http.post('/api/v1/villes/create', payload, { toastSuccessMessage: 'Ville créée' })
}

export async function apiUpdateVille(code, payload) {
  return http.put(`/api/v1/villes/${encodeURIComponent(code)}`, payload, {
    toastSuccessMessage: 'Ville mise à jour'
  })
}

export async function apiDeleteVille(code) {
  return http.delete(`/api/v1/villes/${encodeURIComponent(code)}`, {
    toastSuccessMessage: 'Ville supprimée'
  })
}

export async function apiCreateSite(payload) {
  return http.post('/api/v1/sites', payload, { toastSuccessMessage: 'Site créé' })
}

export async function apiUpdateSite(code, payload) {
  return http.put(`/api/v1/sites/${encodeURIComponent(code)}`, payload, {
    toastSuccessMessage: 'Site mis à jour'
  })
}

export async function apiDeleteSite(code) {
  return http.delete(`/api/v1/sites/${encodeURIComponent(code)}`, {
    toastSuccessMessage: 'Site supprimé'
  })
}

export async function apiCreateStation(payload) {
  return http.post('/api/v1/referentiels/stations', payload, {
    toastSuccessMessage: 'Station créée'
  })
}

export async function apiUpdateStation(code, payload) {
  return http.put(`/api/v1/referentiels/stations/${encodeURIComponent(code)}`, payload, {
    toastSuccessMessage: 'Station mise à jour'
  })
}

export async function apiDeleteStation(code) {
  return http.delete(`/api/v1/referentiels/stations/${encodeURIComponent(code)}`, {
    toastSuccessMessage: 'Station supprimée'
  })
}

// Pays
export async function apiListPays(params) {
  return http.get('/api/v1/pays', { params })
}

export async function apiSearchPays(params) {
  return http.get('/api/v1/pays/rechercher', { params })
}

export async function apiCreatePays(payload) {
  return http.post('/api/v1/pays/create', payload, { toastSuccessMessage: 'Pays créé' })
}

export async function apiUpdatePays(codeISO, payload) {
  return http.put(`/api/v1/pays/${encodeURIComponent(codeISO)}`, payload, {
    toastSuccessMessage: 'Pays mis à jour'
  })
}

export async function apiDeletePays(codeISO) {
  return http.delete(`/api/v1/pays/${encodeURIComponent(codeISO)}`, {
    toastSuccessMessage: 'Pays supprimé'
  })
}

// Préfectures
export async function apiListPrefectures(params) {
  return http.get('/api/v1/prefectures', { params })
}

export async function apiSearchPrefectures(params) {
  return http.get('/api/v1/prefectures/rechercher', { params })
}

export async function apiCreatePrefecture(payload) {
  return http.post('/api/v1/prefectures/create', payload, {
    toastSuccessMessage: 'Préfecture créée'
  })
}

export async function apiUpdatePrefecture(code, payload) {
  return http.put(`/api/v1/prefectures/${encodeURIComponent(code)}`, payload, {
    toastSuccessMessage: 'Préfecture mise à jour'
  })
}

export async function apiDeletePrefecture(code) {
  return http.delete(`/api/v1/prefectures/${encodeURIComponent(code)}`, {
    toastSuccessMessage: 'Préfecture supprimée'
  })
}

// Sous-préfectures
export async function apiListSousPrefectures(params) {
  return http.get('/api/v1/sous-prefectures', { params })
}

export async function apiSearchSousPrefectures(params) {
  return http.get('/api/v1/sous-prefectures/rechercher', { params })
}

export async function apiCreateSousPrefecture(payload) {
  return http.post('/api/v1/sous-prefectures/create', payload, {
    toastSuccessMessage: 'Sous-préfecture créée'
  })
}

export async function apiUpdateSousPrefecture(code, payload) {
  return http.put(`/api/v1/sous-prefectures/${encodeURIComponent(code)}`, payload, {
    toastSuccessMessage: 'Sous-préfecture mise à jour'
  })
}

export async function apiDeleteSousPrefecture(code) {
  return http.delete(`/api/v1/sous-prefectures/${encodeURIComponent(code)}`, {
    toastSuccessMessage: 'Sous-préfecture supprimée'
  })
}
