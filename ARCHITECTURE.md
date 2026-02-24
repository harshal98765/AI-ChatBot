# 🏗️ AI-Powered Voice Patient Portal - Architecture Guide

## System Overview

A production-ready full-stack medical portal demonstrating:
- Voice-first authentication
- AI orchestration for medical queries
- Secure session management
- Real-time streaming responses
- Session persistence

---

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                             │
│  ┌─────────────────┐  ┌──────────────┐  ┌─────────────────┐    │
│  │ Voice Recorder  │  │ Login Form   │  │  Chat Interface │    │
│  │ (Web Speech API)│  │ (Phone/Voice)│  │  (Real-time UI) │    │
│  └────────┬────────┘  └──────┬───────┘  └────────┬────────┘    │
│           └──────────────────┼──────────────────┘             │
│                              │                                │
│                    Speech-to-Text Conversion                │
│                              │                                │
└──────────────────────────────┼────────────────────────────────┘
                               │
                        HTTP/JSON Request
                               │
┌──────────────────────────────┼────────────────────────────────┐
│                      BACKEND (Next.js)                        │
│                               │                                │
│  ┌────────────────────────────▼─────────────────────────┐    │
│  │                    API Routes                        │    │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────────────┐  │    │
│  │  │/api/chat │  │/api/     │  │ /api/patient     │  │    │
│  │  │ (AI)     │  │session   │  │ (Data)           │  │    │
│  │  └────┬─────┘  └────┬─────┘  └────┬─────────────┘  │    │
│  └───────┼─────────────┼──────────────┼────────────────┘    │
│          │             │              │                     │
│  ┌───────▼─────────────▼──────────────▼────────────────┐    │
│  │            Core Services Layer                      │    │
│  │  ┌──────────────┐  ┌──────────────────────────┐    │    │
│  │  │Session       │  │Data Loader               │    │    │
│  │  │Manager       │  │(patients.json/tests.json)│    │    │
│  │  └──────────────┘  └──────────────────────────┘    │    │
│  └────────────────────┬───────────────────────────────┘    │
│                       │                                     │
│  ┌────────────────────▼────────────────────────────────┐   │
│  │        AI Orchestration Layer                       │   │
│  │  ┌─────────────────────────────────────────────┐   │   │
│  │  │  Vercel AI SDK 6 Integration                │   │   │
│  │  │  - streamText() for real-time responses    │   │   │
│  │  │  - System prompts & context injection      │   │   │
│  │  │  - Model selection (OpenAI/Claude/Gemini) │   │   │
│  │  └──────────────┬──────────────────────────────┘   │   │
│  │                │                                    │   │
│  │  ┌─────────────▼──────────────────────────────┐   │   │
│  │  │  Query Engine                              │   │   │
│  │  │  - Intent detection                        │   │   │
│  │  │  - Patient context injection               │   │   │
│  │  │  - Data filtering & retrieval              │   │   │
│  │  └──────────────────────────────────────────────┘   │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                           │
                  Streaming JSON Responses
                           │
┌──────────────────────────▼────────────────────────────────┐
│                    DATA LAYER                             │
│  ┌──────────────────┐  ┌────────────────────────────┐    │
│  │ In-Memory        │  │ JSON Data Files            │    │
│  │ Session Store    │  │ ├─ patients.json (20)      │    │
│  │ (production: DB) │  │ └─ tests.json (100+)       │    │
│  └──────────────────┘  └────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

---

## Component Breakdown

### Frontend Components

#### 1. **LoginForm.tsx**
Handles user authentication with dual modes:

**Patient Mode:**
- Phone number entry (10 digits)
- Voice login option
- Phone number extraction from speech

**Admin Mode:**
- Direct access to admin dashboard
- Pre-configured admin session

**Features:**
- Real-time input validation
- Error messaging
- Demo phone number hints
- Loading states

#### 2. **ChatInterface.tsx**
Main communication interface:

**Features:**
- Real-time message display
- Streaming AI responses
- Auto-scroll to latest messages
- Loading indicators
- Error handling
- Session display

**Layout:**
```
┌─────────────────────────────────────┐
│  Header (Patient Name + Logout)    │
├─────────────────────────────────────┤
│                                     │
│   Messages (User + Assistant)       │
│                                     │
├─────────────────────────────────────┤
│  Voice Input + Text Input           │
└─────────────────────────────────────┘
```

#### 3. **VoiceRecorder.tsx**
Speech-to-text interface:

**Core Features:**
- Web Speech API integration
- Real-time transcript display
- Silence detection (2 seconds)
- Auto-submit on silence
- Visual feedback during listening
- Interim transcript display

**Flow:**
```
[Click Microphone]
    ↓
[Listen for Speech]
    ↓
[Display Live Transcript]
    ↓
[Detect Silence (2 sec)]
    ↓
[Auto-Submit or Manual Send]
```

#### 4. **PatientDataDisplay.tsx**
Displays medical records sidebar:

**Shows:**
- Latest test results
- Test status indicators (color-coded)
- Patient demographics
- Total test count
- Collapsible/expandable view

---

### Backend API Routes

#### 1. **POST /api/session**
Session lifecycle management:

**Actions:**
- `login` - Patient login by phone
- `admin-login` - Admin access
- `logout` - End session
- `get` - Retrieve session info

**Flow:**
```
Request: { action: "login", phone: "9876543210" }
    ↓
Find patient by phone
    ↓
Create session (in-memory)
    ↓
Return: { sessionId, patient: {...} }
```

#### 2. **POST /api/chat**
AI conversation endpoint with streaming:

**Process:**
```
1. Validate session & message
2. Retrieve patient context
3. Build conversation history
4. Inject patient data into system prompt
5. Call AI (Vercel AI SDK)
6. Stream response in real-time
7. Store in session history
```

**Response Format:**
Streams plain text via SSE (Server-Sent Events)

#### 3. **GET|POST /api/patient**
Patient data retrieval:

**GET:** Fetch all patient data with session validation
**POST:** Retrieve patient statistics

**Returns:**
```json
{
  "patient": {...},
  "tests": [...],
  "stats": {...}
}
```

---

### Core Services

#### 1. **dataLoader.ts**
Patient & test data management:

**Key Functions:**
```typescript
loadData()                    // Load JSON into memory
getPatientById(id)           // Fetch patient by ID
getPatientByPhone(phone)     // Login lookup
getTestsByPatient(id)        // Get patient's tests
getLatestTestByPatient()     // Most recent test
getPatientStats(id)          // Full patient profile

// Aggregations
getPatientsWithHighCholesterol()
getPatientsWithVitaminDDeficiency()
getMalePatients()
getPatientsRegisteredToday()
```

**Data Structure:**
```typescript
Patient {
  id: string
  name: string
  phone: string
  email: string
  gender: string
  dob: string
  registration_date: string
}

TestResult {
  p_id: string           // Patient ID
  test: string           // Test type
  val: number            // Test value
  unit: string           // Unit of measurement
  stat: string           // Status (Normal/High/etc)
  date: string           // YYYY-MM-DD
}
```

#### 2. **sessionManager.ts**
Session state management:

**Functions:**
```typescript
createSession()              // New session
getSession(id)              // Retrieve session
updateSession(id, updates)  // Update session
addToConversationHistory()  // Store messages
getConversationHistory()    // Retrieve history
endSession(id)              // End session
```

**Session Structure:**
```typescript
Session {
  id: string                              // Unique token
  patientId: string                       // Patient reference
  patientName: string                     // Display name
  mode: 'patient' | 'admin'              // User type
  startTime: number                       // Timestamp
  conversationHistory: Message[]          // Chat history
}

Message {
  role: 'user' | 'assistant'
  content: string
}
```

#### 3. **aiPrompts.ts**
AI system prompts & contexts:

**Prompts:**
```typescript
SYSTEM_PROMPT              // Base patient assistant prompt
ADMIN_SYSTEM_PROMPT        // Admin analytics prompt
INTENT_DETECTION_PROMPT    // Parse user intent
ENTITY_EXTRACTION_PROMPT   // Extract medical entities
QUERY_BUILDER_PROMPT       // Build structured queries
RESPONSE_GENERATOR_PROMPT  // Format AI output
```

**Context Injection:**
```typescript
createPatientContext()    // Inject patient's data
createAdminContext()      // Inject admin stats
```

---

## Data Flow Diagram

### Scenario: Patient Asks "What is my latest HbA1c?"

```
┌─────────────────────────────────────────────────────────┐
│ 1. USER SPEAKS                                          │
│ "What is my latest HbA1c?"                             │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│ 2. WEB SPEECH API (Frontend)                            │
│ Converts speech → "What is my latest HbA1c?"           │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│ 3. SEND TO BACKEND                                      │
│ POST /api/chat {                                        │
│   sessionId: "session-xxx",                             │
│   message: "What is my latest HbA1c?"                  │
│ }                                                       │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│ 4. SESSION RETRIEVAL                                    │
│ Get session → patientId = "P001"                        │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│ 5. LOAD PATIENT CONTEXT                                 │
│ Patient: "John Smith"                                   │
│ Latest Tests:                                           │
│  - HbA1c: 5.4% (Normal)                                │
│  - Vitamin D: 18 ng/mL (Low)                           │
│  - Lipid Profile: 240 mg/dL (High)                     │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│ 6. BUILD SYSTEM PROMPT                                  │
│ System: "You are a medical assistant..."               │
│ + Patient context (HbA1c: 5.4%, etc)                   │
│ User: "What is my latest HbA1c?"                       │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│ 7. AI PROCESSING (Vercel AI SDK)                        │
│ Model: openai/gpt-4-turbo                              │
│ Streaming: Real-time token delivery                    │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│ 8. RESPONSE STREAM                                      │
│ "Your latest HbA1c result is 5.4%, which is..."       │
│ "This is within the normal range..."                   │
│ (Tokens streamed as they're generated)                 │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│ 9. STORE IN SESSION HISTORY                             │
│ session.conversationHistory.push({                      │
│   role: 'assistant',                                    │
│   content: "Your latest HbA1c..."                      │
│ })                                                      │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│ 10. DISPLAY IN UI                                       │
│ ChatInterface shows streamed response                   │
│ Auto-scrolls to bottom                                  │
│ User can ask follow-up questions                        │
└─────────────────────────────────────────────────────────┘
```

---

## Security Architecture

### Authentication Flow

```
Patient enters phone → Lookup in database → 
Create session token → Store in session → 
Return to frontend → Store in localStorage
```

### Data Isolation

```
Patient A requests chat
    ↓
Session lookup: patientId = "P001"
    ↓
Load ONLY P001's tests
    ↓
Inject P001's data into AI context
    ↓
AI cannot access P002, P003, etc.
    ↓
Response streamed only to P001's session
```

### Session Security

✅ **Unique Tokens** - Each session has cryptographic ID  
✅ **Server-Side Context** - Patient data never exposed to client  
✅ **Prompt Injection Prevention** - System prompts isolated  
✅ **Session Validation** - Every API call validates session  

### Future Enhancements

- [ ] Database-backed sessions (Redis/Postgres)
- [ ] Token expiration (30 min idle timeout)
- [ ] Refresh token mechanism
- [ ] HTTPS/TLS encryption
- [ ] Rate limiting per session
- [ ] Audit logging
- [ ] IP-based session validation

---

## AI Orchestration Pipeline

```
User Query
    ↓
┌─────────────────────────────────────┐
│ 1. INTENT DETECTION                 │
│ Classify query type:                │
│ - query_tests                       │
│ - query_history                     │
│ - query_specific_test               │
│ - admin_query                       │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ 2. ENTITY EXTRACTION                │
│ Extract from text:                  │
│ - test_type (HbA1c, Vitamin D)     │
│ - time_period (latest, this month) │
│ - conditions (high cholesterol)     │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ 3. QUERY BUILDER                    │
│ Build structured query:             │
│ - Filter criteria                   │
│ - Fields to retrieve                │
│ - Aggregation methods               │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ 4. DATA RETRIEVAL                   │
│ Execute query against data:         │
│ - Patient data lookup               │
│ - Test result filtering             │
│ - Aggregation/statistics            │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ 5. CONTEXT INJECTION                │
│ Prepare for LLM:                    │
│ - Inject retrieved data             │
│ - Add system prompt                 │
│ - Include conversation history      │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ 6. LLM RESPONSE                     │
│ Generate natural language:          │
│ - Explain test results              │
│ - Answer in conversational tone     │
│ - Suggest next steps                │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ 7. STREAMING                        │
│ Real-time delivery:                 │
│ - Token-by-token streaming          │
│ - Live transcript in UI              │
│ - Progressive rendering             │
└─────────────────────────────────────┘
    ↓
Human-Readable Response
```

---

## Technology Stack Justification

| Layer | Technology | Why |
|-------|-----------|-----|
| **Frontend** | React 19 + Next.js 16 | Server/client separation, streaming support |
| **Voice** | Web Speech API | Browser-native, no external dependencies |
| **AI** | Vercel AI SDK 6 | Provider-agnostic, streaming built-in |
| **Styling** | Tailwind CSS 4 | Fast development, responsive design |
| **Data** | JSON (file-based) | Demo-ready, can upgrade to DB |
| **Deployment** | Vercel | Native Next.js support, auto-scaling |

---

## Deployment Architecture

### Development
```
localhost:3000 → Next.js Dev Server → API Routes → Local Data
```

### Production (Vercel)
```
vercel.com/... → Vercel Edge Functions → API Routes → Database
                                      → AI Gateway → LLM Providers
```

---

## Scaling Strategy

### Current (Dev)
- In-memory sessions
- JSON file data
- Single instance

### Stage 1 (Production)
- Add Redis for sessions
- Move data to PostgreSQL
- Add Vercel Caching

### Stage 2 (Scale)
- Database replication
- Multi-region deployment
- Message queue (Bull/RabbitMQ)
- Vector DB for embeddings

### Stage 3 (Enterprise)
- Microservices architecture
- Kubernetes orchestration
- Advanced caching layers
- Custom LLM fine-tuning

---

## Monitoring & Observability

**Recommended Tools:**
- **Errors:** Sentry, LogRocket
- **Performance:** Vercel Analytics, Datadog
- **Logs:** Vercel Logs, ELK Stack
- **Tracing:** OpenTelemetry

---

## API Contract Examples

### Session API Response
```json
{
  "success": true,
  "sessionId": "session-1708942123456-a7b9c2d1",
  "patient": {
    "id": "P001",
    "name": "John Smith",
    "email": "john@example.com"
  },
  "message": "Welcome, John Smith!"
}
```

### Chat API Response (Streaming)
```
data: Your latest HbA1c result is 5.4%, which is excellent!
data: This indicates good blood sugar control.
data: Keep up the great work with your current routine.
```

---

## Error Handling Strategy

```
API Error
    ↓
Classify Error Type
    ├─ 400: Invalid Input → User message
    ├─ 401: Auth Failed → Redirect to login
    ├─ 404: Not Found → Show not found
    ├─ 500: Server Error → Retry with backoff
    └─ 503: Unavailable → Show maintenance message
    ↓
Log Error (Server)
    ↓
Display User-Friendly Message
    ↓
Option to Retry
```

---

## Conclusion

This architecture demonstrates:
✅ Modern web standards  
✅ AI SDK best practices  
✅ Scalable design patterns  
✅ Security considerations  
✅ Production-ready code  

Perfect for learning or extending into a full medical system!
