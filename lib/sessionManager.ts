// Session Manager - Handles user session state
// it controls login state, user identity, role (patient/admin), and conversation memory for the entire AI medical portal
export interface Session {
  id: string
  patientId: string
  patientName: string
  mode: 'patient' | 'admin'
  startTime: number
  conversationHistory: Array<{ role: string; content: string }>
}

// In-memory session storage (in production, use a database)
const sessions: Map<string, Session> = new Map()

export function createSession(
  patientId: string,
  patientName: string,
  mode: 'patient' | 'admin' = 'patient'
): Session {
  const id = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

  const session: Session = {
    id,
    patientId,
    patientName,
    mode,
    startTime: Date.now(),
    conversationHistory: [],
  }

  sessions.set(id, session)
  return session
}

export function getSession(id: string): Session | undefined {
  return sessions.get(id)
}

export function updateSession(
  id: string,
  updates: Partial<Session>
): Session | undefined {
  const session = sessions.get(id)
  if (!session) return undefined

  const updated = { ...session, ...updates }
  sessions.set(id, updated)
  return updated
}

export function addToConversationHistory(
  sessionId: string,
  role: string,
  content: string
) {
  const session = sessions.get(sessionId)
  if (!session) return

  session.conversationHistory.push({ role, content })
  sessions.set(sessionId, session)
}

export function getConversationHistory(sessionId: string) {
  const session = sessions.get(sessionId)
  return session?.conversationHistory || []
}

export function endSession(id: string): boolean {
  return sessions.delete(id)
}

export function getAllSessions(): Session[] {
  return Array.from(sessions.values())
}

export function clearAllSessions(): void {
  sessions.clear()
}
