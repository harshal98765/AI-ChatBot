import { loadData, getPatientById, getTestsByPatient } from '@/lib/dataLoader'
import { getSession, addToConversationHistory } from '@/lib/sessionManager'

const HEADER = { 'Content-Type': 'application/json' }

export async function POST(req: Request) {
  try {
    await loadData()

    const body = await req.json()
    const { sessionId, message } = body

    if (!sessionId || !message) {
      return new Response(JSON.stringify({ error: 'Missing sessionId or message' }), { status: 400, headers: HEADER })
    }

    const session = getSession(sessionId)
    if (!session) {
      return new Response(JSON.stringify({ error: 'Session not found' }), { status: 404, headers: HEADER })
    }

    addToConversationHistory(sessionId, 'user', message)

    // Generate AI response based on message
    let aiResponse = ''

    if (session.mode === 'patient') {
      const patient = getPatientById(session.patientId)
      const tests = getTestsByPatient(session.patientId)

      if (patient && tests.length > 0) {
        const messageLower = message.toLowerCase()

        if (messageLower.includes('hba1c')) {
          const hba1c = tests.find((t) => t.test === 'HbA1c')
          if (hba1c) {
            aiResponse = `Your latest HbA1c level is ${hba1c.val} ${hba1c.unit}, which is ${hba1c.stat.toLowerCase()}. Regular monitoring is important for diabetes management.`
          } else {
            aiResponse = 'No HbA1c test found in your records.'
          }
        } else if (messageLower.includes('vitamin') || messageLower.includes('vitd')) {
          const vitd = tests.find((t) => t.test === 'Vitamin D')
          if (vitd) {
            aiResponse = `Your latest Vitamin D level is ${vitd.val} ${vitd.unit}, which is ${vitd.stat.toLowerCase()}. ${vitd.stat === 'Low' ? 'Consider supplementation and sun exposure.' : 'Your level is healthy.'}`
          } else {
            aiResponse = 'No Vitamin D test found in your records.'
          }
        } else if (messageLower.includes('cholesterol') || messageLower.includes('lipid')) {
          const lipid = tests.find((t) => t.test === 'Lipid Profile')
          if (lipid) {
            aiResponse = `Your latest Lipid Profile is ${lipid.val} ${lipid.unit}, which is ${lipid.stat.toLowerCase()}. ${lipid.stat !== 'Normal' ? 'Please consult your doctor for dietary recommendations.' : 'Keep maintaining healthy habits.'}`
          } else {
            aiResponse = 'No Lipid Profile test found in your records.'
          }
        } else if (messageLower.includes('latest') || messageLower.includes('recent')) {
          const latest = tests.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]
          if (latest) {
            aiResponse = `Your latest test is ${latest.test} from ${latest.date}, with a value of ${latest.val} ${latest.unit} (${latest.stat}).`
          } else {
            aiResponse = 'No tests found in your records.'
          }
        } else if (messageLower.includes('history') || messageLower.includes('record')) {
          aiResponse = `You have ${tests.length} total tests on record. The earliest is from ${tests.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0].date}. Please ask about specific test results for more details.`
        } else {
          aiResponse = `Hello, ${patient.name}! I can help you understand your medical records. You can ask me about your HbA1c, Vitamin D, Cholesterol, or any recent test results.`
        }
      } else {
        aiResponse = `Hello, ${session.patientName}! Your medical records are being loaded. Please try again.`
      }
    } else if (session.mode === 'admin') {
      aiResponse = `Admin Dashboard: This is your analytics view. You can query patient statistics and health trends.`
    } else {
      aiResponse = 'Unable to process your request at this moment.'
    }

    addToConversationHistory(sessionId, 'assistant', aiResponse)

    console.log('[v0] Chat response generated for:', session.patientName)

    return new Response(
      JSON.stringify({
        success: true,
        response: aiResponse,
        sessionId,
      }),
      { status: 200, headers: HEADER }
    )
  } catch (error) {
    console.error('[v0] Chat error:', error)
    return new Response(
      JSON.stringify({ error: 'Failed to process chat' }),
      { status: 500, headers: HEADER }
    )
  }
}
