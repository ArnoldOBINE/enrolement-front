import { defineStore } from 'pinia'
import { adminUsersApi } from '@/api/admin/utilisateurs'

export const useAdminUsersStore = defineStore('adminUsers', {
  state: () => ({
    users: [],
    page: { number: 0, size: 10, totalElements: 0, totalPages: 0 },
    loading: false,
    error: null,
    current: null,
    history: [],
    audit: { items: [], page: { number: 0, size: 10, totalElements: 0, totalPages: 0 } },
    filters: { terme: '', role: '', sort: 'nom,asc' }
  }),

  actions: {
    async fetch(params = {}) {
      try {
        this.loading = true
        this.error = null
        const { data } = await adminUsersApi.list({
          page: this.page.number,
          size: this.page.size,
          sort: this.filters.sort,
          ...params
        })
        this.users = data.content || []
        this.page.totalElements = data.totalElements || 0
        this.page.totalPages = data.totalPages || 0
        this.page.number = data.number || 0
        this.page.size = data.size || this.page.size
        return data
      } catch (e) {
        this.error = e.message
        this.users = []
        throw e
      } finally {
        this.loading = false
      }
    },

    async fetchByRole(roleCode, params = {}) {
      try {
        this.loading = true
        this.error = null
        const { data } = await adminUsersApi.listByRole(roleCode, {
          page: this.page.number,
          size: this.page.size,
          sort: this.filters.sort,
          ...params
        })
        this.users = data.content || []
        this.page.totalElements = data.totalElements || 0
        this.page.totalPages = data.totalPages || 0
        this.page.number = data.number || 0
        this.page.size = data.size || this.page.size
        return data
      } catch (e) {
        this.error = e.message
        this.users = []
        throw e
      } finally {
        this.loading = false
      }
    },

    async search(terme, params = {}) {
      try {
        this.loading = true
        this.error = null
        const { data } = await adminUsersApi.search(terme, {
          page: this.page.number,
          size: this.page.size,
          sort: this.filters.sort,
          ...params
        })
        this.users = data.content || []
        this.page.totalElements = data.totalElements || 0
        this.page.totalPages = data.totalPages || 0
        this.page.number = data.number || 0
        this.page.size = data.size || this.page.size
        return data
      } catch (e) {
        this.error = e.message
        this.users = []
        throw e
      } finally {
        this.loading = false
      }
    },

    async get(code) {
      const { data } = await adminUsersApi.get(code)
      this.current = data
      return data
    },

    async fetchHistory(code) {
      const { data } = await adminUsersApi.history(code)
      this.history = Array.isArray(data) ? data : []
      return this.history
    },

    async fetchAudit(code, params = {}) {
      const { data } = await adminUsersApi.audit(code, {
        page: this.audit.page.number,
        size: this.audit.page.size,
        ...params
      })
      this.audit.items = data.content || []
      this.audit.page.totalElements = data.totalElements || 0
      this.audit.page.totalPages = data.totalPages || 0
      this.audit.page.number = data.number || 0
      this.audit.page.size = data.size || this.audit.page.size
      return data
    },

    async update(code, payload) {
      const { data } = await adminUsersApi.update(code, payload)
      await this.fetch()
      return data
    },

    async deactivate(code) {
      await adminUsersApi.deactivate(code)
      await this.fetch()
    },

    async activate(code) {
      await adminUsersApi.activate(code)
      await this.fetch()
    },

    async syncRole(keycloakSubject, nouveauRole) {
      return adminUsersApi.syncRole(keycloakSubject, nouveauRole)
    },

    async remove(code) {
      await adminUsersApi.delete(code)
      await this.fetch()
    },

    setPage(number) {
      this.page.number = number
    },
    setSize(size) {
      this.page.size = size
    },
    setSort(sort) {
      this.filters.sort = sort
    }
  }
})
