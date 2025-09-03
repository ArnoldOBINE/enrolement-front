import { http } from '@/services/http'

export const ENROLEMENT_STATUS = {
  EN_COURS: 'EN_COURS',
  TERMINE: 'TERMINE',
  ECHEC: 'ECHEC',
  ANNULE: 'ANNULE',
  EN_ATTENTE_VALIDATION: 'EN_ATTENTE_VALIDATION',
  VALIDE: 'VALIDE',
  REJETE: 'REJETE'
}

export const apiGetByTicket = numeroTicket =>
  http.get(`/api/v1/enrolements/ticket/${encodeURIComponent(numeroTicket)}`)

export const apiListByStatus = (
  statut,
  params = { page: 0, size: 10, sort: ['dateCreation,desc'] }
) => http.get(`/api/v1/enrolements/statut/${encodeURIComponent(statut)}`, { params })

export const apiStatsGlobales = () => http.get('/api/v1/enrolements/statistiques')
export const apiStatsPeriode = ({ debut, fin }) =>
  http.get('/api/v1/enrolements/statistiques/periode', { params: { debut, fin } })

export const apiListBySession = (
  sessionCode,
  params = { page: 0, size: 10, sort: ['dateCreation,desc'] }
) => http.get(`/api/v1/enrolements/session/${encodeURIComponent(sessionCode)}`, { params })

export const apiListBySessionAndStation = (
  sessionCode,
  stationCode,
  params = { page: 0, size: 10, sort: ['dateCreation,desc'] }
) =>
  http.get(
    `/api/v1/enrolements/session/${encodeURIComponent(sessionCode)}/station/${encodeURIComponent(
      stationCode
    )}`,
    { params }
  )

export const apiListBySessionCode = (
  sessionCode,
  params = { page: 0, size: 10, sort: ['dateEnrolement,desc'] }
) => http.get(`/api/v1/enrolements/session/code/${encodeURIComponent(sessionCode)}`, { params })

export const apiRecents = (limite = 10) =>
  http.get('/api/v1/enrolements/recents', { params: { limite } })

export const apiListByPeriode = ({
  debut,
  fin,
  page = 0,
  size = 10,
  sort = ['dateCreation,desc']
}) => http.get('/api/v1/enrolements/periode', { params: { debut, fin, page, size, sort } })

export const apiListByNuid = nuid =>
  http.get(`/api/v1/enrolements/nuid/${encodeURIComponent(nuid)}`)

export const apiListEnCours = (params = { page: 0, size: 10, sort: ['dateEnrolement,desc'] }) =>
  http.get('/api/v1/enrolements/en-cours', { params })

export const apiListDoublonsAfis = () => http.get('/api/v1/enrolements/doublons')
export const apiTestAfis = () => http.get('/api/v1/enrolements/afis/test')

export const apiGenererTicket = () =>
  http.post('/api/v1/enrolements/generer-ticket', null, { toastSuccessMessage: 'Ticket généré' })

export const apiDemarrer = payload =>
  http.post('/api/v1/enrolements/demarrer', payload, { toastSuccessMessage: 'Enrôlement démarré' })

export const apiAfisValidateZip = file => {
  const form = new FormData()
  form.append('attachment', file)
  return http.post('/api/v1/enrolements/afis/validate', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    toastSuccessMessage: 'Fichier validé'
  })
}

export const apiAfisUpload = (identiteJson, file) => {
  const form = new FormData()
  form.append('identite', new Blob([JSON.stringify(identiteJson)], { type: 'application/json' }))
  form.append('attachment', file)
  return http.post('/api/v1/enrolements/afis/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    toastSuccessMessage: 'Empreintes envoyées'
  })
}

export const apiAfisIdentifier = ({ doigt, niudUser, fingerImage }) => {
  const form = new FormData()
  form.append('fingerImage', fingerImage)
  return http.post(
    `/api/v1/enrolements/afis/identifier?doigt=${encodeURIComponent(
      doigt
    )}&niudUser=${encodeURIComponent(niudUser)}`,
    form,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
      toastSuccessMessage: 'Identification lancée'
    }
  )
}

export const apiTerminer = (code, payload) =>
  http.put(`/api/v1/enrolements/${encodeURIComponent(code)}/terminer`, payload, {
    toastSuccessMessage: 'Enrôlement terminé'
  })
export const apiUpdateEmpreintes = (code, { nombreEmpreintes, qualiteMoyenne }) =>
  http.put(`/api/v1/enrolements/${encodeURIComponent(code)}/empreintes`, null, {
    params: { nombreEmpreintes, qualiteMoyenne },
    toastSuccessMessage: 'Empreintes mises à jour'
  })
export const apiMarquerEchec = (code, payload) =>
  http.put(`/api/v1/enrolements/${encodeURIComponent(code)}/echec`, payload, {
    toastSuccessMessage: 'Enrôlement marqué en échec'
  })
export const apiAnnuler = (code, raison) =>
  http.put(`/api/v1/enrolements/${encodeURIComponent(code)}/annuler`, null, {
    params: { raison },
    toastSuccessMessage: 'Enrôlement annulé'
  })
export const apiValider = numeroTicket =>
  http.put(`/api/v1/enrolements/ticket/${encodeURIComponent(numeroTicket)}/valider`, null, {
    toastSuccessMessage: 'Enrôlement validé'
  })
export const apiRejeter = (numeroTicket, raison) =>
  http.put(`/api/v1/enrolements/ticket/${encodeURIComponent(numeroTicket)}/rejeter`, null, {
    params: { raison },
    toastSuccessMessage: 'Enrôlement rejeté'
  })

export const statusBadgeClass = statut => {
  const map = {
    EN_COURS: 'bg-blue-100 text-blue-800',
    TERMINE: 'bg-gray-100 text-gray-800',
    ECHEC: 'bg-red-100 text-red-800',
    ANNULE: 'bg-yellow-100 text-yellow-800',
    EN_ATTENTE_VALIDATION: 'bg-orange-100 text-orange-800',
    VALIDE: 'bg-green-100 text-green-800',
    REJETE: 'bg-rose-100 text-rose-800'
  }
  return map[statut] || 'bg-gray-100 text-gray-800'
}
