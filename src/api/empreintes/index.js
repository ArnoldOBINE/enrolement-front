import { http } from '@/services/http'

// Constants
export const FINGER_TYPES = {
  POUCE_DROIT: 'Pouce droit',
  POUCE_GAUCHE: 'Pouce gauche',
  INDEX_DROIT: 'Index droit',
  INDEX_GAUCHE: 'Index gauche',
  MAJEUR_DROIT: 'Majeur droit',
  MAJEUR_GAUCHE: 'Majeur gauche',
  ANNULAIRE_DROIT: 'Annulaire droit',
  ANNULAIRE_GAUCHE: 'Annulaire gauche',
  AURICULAIRE_DROIT: 'Auriculaire droit',
  AURICULAIRE_GAUCHE: 'Auriculaire gauche'
}

export const QUALITY_LEVELS = {
  EXCELLENTE: 'Excellente',
  BONNE: 'Bonne',
  MOYENNE: 'Moyenne',
  FAIBLE: 'Faible',
  INSUFFISANTE: 'Insuffisante'
}

// API Functions
export const empreintesApi = {
  // Tester la connexion du scanner
  testConnexion: () => http.get('/api/v1/empreintes/test-connexion'),

  // Obtenir les empreintes d'un enrôlement
  getByEnrollment: enrollmentCode => http.get(`/api/v1/empreintes/enrolement/${enrollmentCode}`),

  // Obtenir les statistiques de qualité
  getStats: enrollmentCode =>
    http.get(`/api/v1/empreintes/enrolement/${enrollmentCode}/statistiques`),

  // Vérifier l'état des empreintes
  getEtat: enrollmentCode => http.get(`/api/v1/empreintes/enrolement/${enrollmentCode}/etat`),

  // Télécharger l'image d'empreinte
  getImage: filename => http.get(`/api/v1/empreintes/image/${filename}`, { responseType: 'blob' }),

  // Enregistrer une empreinte depuis le scanner
  create: data => http.post('/api/v1/empreintes', data),

  // Supprimer une empreinte
  delete: empreinteCode => http.delete(`/api/v1/empreintes/${empreinteCode}`),

  // Matching de templates
  matcher: data => http.post('/api/v1/empreintes/matcher', data)
}

// Utility functions
export const getFingerLabel = finger => {
  return FINGER_TYPES[finger] || finger
}

export const getQualityColor = quality => {
  const colors = {
    [QUALITY_LEVELS.EXCELLENTE]: 'text-green-600 bg-green-100',
    [QUALITY_LEVELS.BONNE]: 'text-blue-600 bg-blue-100',
    [QUALITY_LEVELS.MOYENNE]: 'text-yellow-600 bg-yellow-100',
    [QUALITY_LEVELS.FAIBLE]: 'text-orange-600 bg-orange-100',
    [QUALITY_LEVELS.INSUFFISANTE]: 'text-red-600 bg-red-100'
  }
  return colors[quality] || 'text-gray-600 bg-gray-100'
}

export const formatFileSize = bytes => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export const formatCaptureTime = timestamp => {
  return new Date(timestamp).toLocaleString('fr-FR')
}

export default empreintesApi
