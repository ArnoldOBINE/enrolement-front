import { http } from '@/services/http'
import { getCodeFromResponse } from '@/utils/entity'
import { useCoordinateursStore } from '@/stores/coordinateurs'

export async function listCoordinateurs(params) {
  return http.get('/api/v1/coordinateurs-ville', { params })
}

export async function searchCoordinateurs(params) {
  return http.get('/api/v1/coordinateurs-ville/rechercher', { params })
}

export async function createCoordinateur(payload) {
  const { data } = await http.post('/api/v1/coordinateurs-ville', payload)
  try {
    useCoordinateursStore().setLastCode(getCodeFromResponse(data))
  } catch (error) {
    console.warn('Error setting last coordinateur code:', error)
  }
  return { data }
}

export async function updateCoordinateur(code, payload) {
  const { data } = await http.put(
    `/api/v1/coordinateurs-ville/${encodeURIComponent(code)}`,
    payload
  )
  try {
    useCoordinateursStore().setLastCode(getCodeFromResponse(data) || code)
  } catch (error) {
    console.warn('Error setting last coordinateur code:', error)
  }
  return { data }
}

export async function deleteCoordinateur(code) {
  return http.delete(`/api/v1/coordinateurs-ville/${encodeURIComponent(code)}`, {
    toastSuccessMessage: 'Coordinateur supprimé'
  })
}

// Optionnel: si un endpoint de stats spécifique existe plus tard, on l'ajoutera ici
