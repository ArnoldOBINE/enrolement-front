import { defineStore } from 'pinia'
import {
  getMe,
  getScopes,
  logout as apiLogout,
  validate as apiValidate
} from '@/services/authService'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: null,
    user: null,
    roles: [],
    currentRole: null,
    expiresAt: null
  }),
  getters: {
    isAuthenticated: state => !!state.token,
    hasRole: state => requiredRoles => {
      if (!requiredRoles || requiredRoles.length === 0) return true
      return requiredRoles.some(r => state.roles.includes(r))
    }
  },
  actions: {
    setToken(token) {
      this.token = token
    },
    async loadProfile() {
      const meResp = await getMe().catch(() => ({ data: null }))
      const scopesResp = await getScopes().catch(() => ({ data: { roles: [] } }))
      this.user = meResp && meResp.data
      const serverRoles =
        (scopesResp && scopesResp.data && (scopesResp.data.roles || scopesResp.data)) || []
      this.roles = serverRoles
      if (!this.currentRole && this.roles.length > 0) {
        this.currentRole = this.roles[0]
      }
    },
    setCurrentRole(role) {
      if (this.roles.includes(role)) {
        this.currentRole = role
      }
    },
    async ensureValidToken() {
      try {
        if (!this.token) return false
        await apiValidate()
        return true
      } catch (e) {
        return false
      }
    },
    async logout() {
      try {
        await apiLogout()
      } catch (e) {
        // Ignore logout errors
      }
      this.token = null
      this.user = null
      this.roles = []
      this.currentRole = null
      this.expiresAt = null
      window.location.href = '/login'
    }
  }
})
