import axios from 'axios'
import { useAuthStore } from '@/stores/auth'
import { showApiError, showApiSuccess } from '@/plugins/toast'

const baseURL = 'http://localhost:8000'
export const http = axios.create({ baseURL })

http.interceptors.request.use(async config => {
  if (import.meta?.env?.MODE === 'development') {
    // eslint-disable-next-line no-console
    console.debug(
      '[HTTP] Request',
      config.method?.toUpperCase(),
      config.url,
      config.params || config.data
    )
  }
  const auth = useAuthStore()
  const token = auth.token
  if (token) {
    config.headers = config.headers || {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  r => {
    try {
      const app = window.__app__
      if (app && app.config && app.config.globalProperties && app.config.globalProperties.$toast) {
        showApiSuccess(app.config.globalProperties.$toast, r)
      }
    } catch (error) {
      console.warn('Error showing success toast:', error)
    }
    return r
  },
  async error => {
    if (import.meta?.env?.MODE === 'development') {
      // eslint-disable-next-line no-console
      console.debug('[HTTP] Response error', error?.response?.status, error?.config?.url, error)
    }
    const status = error && error.response && error.response.status
    if (status === 401) {
      const auth = useAuthStore()
      auth.logout()
    }
    if (status === 403) {
      window.location.href = '/unauthorized'
    }
    try {
      // show toast if toast plugin available
      const app = window.__app__
      if (app && app.config && app.config.globalProperties && app.config.globalProperties.$toast) {
        showApiError(app.config.globalProperties.$toast, error)
      }
    } catch (error) {
      console.warn('Error showing error toast:', error)
    }
    return Promise.reject(error)
  }
)
