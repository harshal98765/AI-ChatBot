// Patient Dashboard Data Provider
import { loadData, getPatientById, getTestsByPatient } from '@/lib/dataLoader'
import { getSession } from '@/lib/sessionManager'

export async function GET(req: Request) {
  try {
    // Ensure data is loaded
    await loadData()
    
    // Get session ID from URL params
    const url = new URL(req.url)
    const sessionId = url.searchParams.get('sessionId')

    if (!sessionId) {
      return new Response(
        JSON.stringify({ error: 'Session ID required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const session = getSession(sessionId)
    if (!session) {
      return new Response(
        JSON.stringify({ error: 'Session not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const patient = getPatientById(session.patientId)
    const tests = getTestsByPatient(session.patientId)

    if (!patient) {
      console.error('[v0] Patient not found for ID:', session.patientId)
      return new Response(
        JSON.stringify({
          error: 'Patient not found',
          patientId: session.patientId,
        }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({
        success: true,
        patient,
        tests,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Patient GET API Error:', error)
    return new Response(
      JSON.stringify({
        error: 'Failed to fetch patient data',
        details: error instanceof Error ? error.message : 'Unknown error',
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}
