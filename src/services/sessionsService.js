import { apiListSessions, apiCreateSession, apiStartSession, apiStopSession } from '@/api/sessions'

export async function listSessions(params) {
  return apiListSessions(params)
}

export async function startSession(id) {
  return apiStartSession(id)
}

export async function stopSession(id) {
  return apiStopSession(id)
}

export async function createSession(payload) {
  return apiCreateSession(payload)
}
