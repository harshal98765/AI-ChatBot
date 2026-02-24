// it loads patient and test data from JSON files, stores it in memory, and provides fast helper functions to query

import fs from 'fs'
import path from 'path'

interface Patient {
  id: string
  name: string
  email: string
  phone: string
  gender: string
  dob: string
  registration_date: string
}

interface TestResult {
  p_id: string
  test: string
  val: number
  unit: string
  stat: string
  date: string
}

let cachedPatients: Patient[] | null = null
let cachedTests: TestResult[] | null = null

export async function loadData() {
  if (cachedPatients && cachedTests) {
    return { patients: cachedPatients, tests: cachedTests }
  }

  try {
    const cwd = process.cwd()
    const patientsFile = path.join(cwd, 'public', 'data', 'patients.json')
    const testsFile = path.join(cwd, 'public', 'data', 'tests.json')

    const patientsRaw = fs.readFileSync(patientsFile, 'utf8')
    const testsRaw = fs.readFileSync(testsFile, 'utf8')

    cachedPatients = JSON.parse(patientsRaw)
    cachedTests = JSON.parse(testsRaw)

    console.log('[v0] Data loaded - Patients:', cachedPatients.length, 'Tests:', cachedTests.length)
  } catch (error) {
    console.error('[v0] Load error:', error instanceof Error ? error.message : error)
    cachedPatients = []
    cachedTests = []
  }

  return { patients: cachedPatients, tests: cachedTests }
}

export function getPatientByPhone(phone: string): Patient | undefined {
  return cachedPatients?.find((p) => p.phone === phone)
}

export function getPatientById(id: string): Patient | undefined {
  return cachedPatients?.find((p) => p.id === id)
}

export function getTestsByPatient(patientId: string): TestResult[] {
  return cachedTests?.filter((t) => t.p_id === patientId) || []
}

export function getPatientsWithHighCholesterol(): Patient[] {
  if (!cachedPatients || !cachedTests) return []
  const ids = new Set<string>()
  cachedTests
    .filter((t) => t.test === 'Lipid Profile' && t.val > 200)
    .forEach((t) => ids.add(t.p_id))
  return cachedPatients.filter((p) => ids.has(p.id))
}

export function getMalePatients(): Patient[] {
  return cachedPatients?.filter((p) => p.gender === 'Male') || []
}

export function getPatientsWithVitaminDDeficiency(): Patient[] {
  if (!cachedPatients || !cachedTests) return []
  const ids = new Set<string>()
  cachedTests
    .filter((t) => t.test === 'Vitamin D' && t.val < 20)
    .forEach((t) => ids.add(t.p_id))
  return cachedPatients.filter((p) => ids.has(p.id))
}
