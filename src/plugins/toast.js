import Toast, { POSITION } from 'vue-toastification'
import 'vue-toastification/dist/index.css'

export function installToast(app) {
  app.use(Toast, {
    position: POSITION.TOP_RIGHT,
    timeout: 4000,
    closeOnClick: true,
    hideProgressBar: false
  })
}

export function showApiError(toast, error) {
  const status = error?.response?.status
  const msg = error?.response?.data?.message || error?.message || 'Erreur réseau'
  const title = status ? `[${status}] ${msg}` : msg
  toast.error(title)
}

export function showApiSuccess(toast, response) {
  const method = response?.config?.method?.toUpperCase()
  const custom = response?.config?.toastSuccessMessage
  if (!method) return
  if (method === 'POST' || method === 'PUT' || method === 'DELETE') {
    const msg =
      custom ||
      (method === 'POST'
        ? 'Création réussie'
        : method === 'PUT'
        ? 'Mise à jour réussie'
        : 'Suppression réussie')
    toast.success(msg)
  }
}
