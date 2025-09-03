import { http } from '@/services/http'

export async function validate() {
  return http.get('/api/v1/auth/validate')
}

export async function getScopes() {
  return http.get('/api/v1/auth/scopes')
}

export async function getMe() {
  return http.get('/api/v1/auth/me')
}

export async function getLoginUrl(params) {
  return http.get('/api/v1/auth/login-url', { params })
}

export async function refreshToken(payload) {
  return http.post('/api/v1/auth/refresh', payload)
}

export async function logout() {
  return http.post('/api/v1/auth/logout')
}

export async function login(payload) {
  return http.post('/api/v1/auth/login', payload)
}
