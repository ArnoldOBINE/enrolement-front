import { http } from '@/services/http'

export async function listEnrolements(params) {
  return http.get('/api/v1/enrolements', { params })
}

export async function startEnrolement(id) {
  return http.post(`/api/v1/enrolements/${encodeURIComponent(id)}/start`)
}

export async function finishEnrolement(id) {
  return http.post(`/api/v1/enrolements/${encodeURIComponent(id)}/finish`)
}

export async function failEnrolement(id, payload) {
  return http.post(`/api/v1/enrolements/${encodeURIComponent(id)}/fail`, payload)
}
