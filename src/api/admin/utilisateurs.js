import { http } from '@/services/http'

export const adminUsersApi = {
  list: (params = {}) => http.get('/api/v1/admin/utilisateurs', { params }),
  get: code => http.get(`/api/v1/admin/utilisateurs/${encodeURIComponent(code)}`),
  delete: code => http.delete(`/api/v1/admin/utilisateurs/${encodeURIComponent(code)}`),
  listByRole: (roleCode, params = {}) =>
    http.get(`/api/v1/admin/utilisateurs/role/${encodeURIComponent(roleCode)}`, { params }),
  search: (terme, params = {}) =>
    http.get('/api/v1/admin/utilisateurs/rechercher', { params: { terme, ...params } }),
  diagnostics: () => http.get('/api/v1/admin/utilisateurs/diagnostic-synchronisation'),
  getBySub: sub => http.get(`/api/v1/admin/utilisateurs/by-sub/${encodeURIComponent(sub)}`),
  deactivate: code =>
    http.post(`/api/v1/admin/utilisateurs/${encodeURIComponent(code)}/desactiver`),
  activate: code => http.post(`/api/v1/admin/utilisateurs/${encodeURIComponent(code)}/activer`),
  syncRole: (keycloakSubject, nouveauRole) =>
    http.put(
      `/api/v1/admin/utilisateurs/${encodeURIComponent(keycloakSubject)}/synchroniser-role`,
      null,
      { params: { nouveauRole } }
    ),
  update: (code, payload) =>
    http.put(`/api/v1/admin/utilisateurs/${encodeURIComponent(code)}`, payload),
  // Historique et audit (si exposés par l'API)
  history: code => http.get(`/api/v1/admin/utilisateurs/${encodeURIComponent(code)}/historique`),
  audit: (code, params = {}) =>
    http.get(`/api/v1/admin/utilisateurs/${encodeURIComponent(code)}/audit`, { params })
}

export default adminUsersApi
