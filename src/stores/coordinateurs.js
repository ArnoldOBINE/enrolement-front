import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useCoordinateursStore = defineStore('coordinateurs', () => {
  const lastCoordinateurCode = ref(null)
  const setLastCode = code => {
    lastCoordinateurCode.value = code || null
  }
  return { lastCoordinateurCode, setLastCode }
})
