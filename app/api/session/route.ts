
// It acts as the:

// Authentication + Session Lifecycle Controller

// Used for:

// Patient login

// Admin login

// Logout / session destruction
import { loadData, getPatientByPhone } from '@/lib/dataLoader'
import { createSession, getSession, endSession } from '@/lib/sessionManager'

const HEADER = { 'Content-Type': 'application/json' }

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { action, phone, sessionId } = body

    if (action === 'login') {
      await loadData()

      if (!phone || typeof phone !== 'string' || phone.trim() === '') {
        return new Response(JSON.stringify({ error: 'Invalid phone' }), { status: 400, headers: HEADER })
      }

      const patient = getPatientByPhone(phone)
      if (!patient) {
        return new Response(JSON.stringify({ error: 'Patient not found' }), { status: 404, headers: HEADER })
      }

      const session = createSession(patient.id, patient.name, 'patient')
      console.log('[v0] Login success for:', patient.name)

      return new Response(
        JSON.stringify({
          success: true,
          sessionId: session.id,
          patient: {
            id: patient.id,
            name: patient.name,
            email: patient.email,
          },
        }),
        { status: 200, headers: HEADER }
      )
    }

    if (action === 'admin') {
      const session = createSession('admin', 'Admin', 'admin')
      return new Response(
        JSON.stringify({
          success: true,
          sessionId: session.id,
          message: 'Admin session created',
        }),
        { status: 200, headers: HEADER }
      )
    }

    if (action === 'end') {
      if (sessionId) {
        endSession(sessionId)
      }
      return new Response(JSON.stringify({ success: true }), { status: 200, headers: HEADER })
    }

    return new Response(JSON.stringify({ error: 'Invalid action' }), { status: 400, headers: HEADER })
  } catch (error) {
    console.error('[v0] Session error:', error)
    return new Response(
      JSON.stringify({ error: 'Server error' }),
      { status: 500, headers: HEADER }
    )
  }
}
