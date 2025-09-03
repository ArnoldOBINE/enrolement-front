import { http } from '@/services/http'

export const empreintesCacheAdminApi = {
  getStats: () => http.get('/api/v1/admin/empreintes/cache/stats'),
  warmup: () => http.post('/api/v1/admin/empreintes/cache/warmup')
}

export default empreintesCacheAdminApi
