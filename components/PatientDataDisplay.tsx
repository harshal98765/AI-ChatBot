'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChevronDown, ChevronUp } from 'lucide-react'

interface PatientStats {
  patient: {
    id: string
    name: string
    email: string
    phone: string
    gender: string
    dob: string
    registration_date: string
  }
  totalTests: number
  latestTests: Array<{
    test: string
    val: number
    unit: string
    stat: string
    date: string
  }>
  testsByType: Record<string, Array<{ val: number; stat: string; date: string }>>
}

interface PatientDataDisplayProps {
  sessionId: string
}

export function PatientDataDisplay({ sessionId }: PatientDataDisplayProps) {
  const [data, setData] = useState<PatientStats | null>(null)
  const [expanded, setExpanded] = useState(true)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`/api/patient?sessionId=${sessionId}`)
        const result = await response.json()

        if (result.success) {
          // Transform the response into stats format
          const latestTests: any[] = []
          const testsByType: Record<string, any[]> = {}

          result.tests.forEach((test: any) => {
            if (!testsByType[test.test]) {
              testsByType[test.test] = []
            }
            testsByType[test.test].push(test)
          })

          Object.keys(testsByType).forEach((testType) => {
            const sorted = testsByType[testType].sort(
              (a: any, b: any) =>
                new Date(b.date).getTime() - new Date(a.date).getTime()
            )
            latestTests.push(sorted[0])
          })

          setData({
            patient: result.patient,
            totalTests: result.tests.length,
            latestTests,
            testsByType,
          })
        }
      } catch (error) {
        console.error('Failed to fetch patient data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [sessionId])

  if (loading) {
    return (
      <Card className="p-4">
        <p className="text-sm text-gray-500">Loading patient data...</p>
      </Card>
    )
  }

  if (!data) {
    return (
      <Card className="p-4">
        <p className="text-sm text-gray-500">Unable to load patient data</p>
      </Card>
    )
  }

  const getStatusColor = (stat: string) => {
    if (stat === 'Normal' || stat === 'Optimal') return 'text-green-600'
    if (stat === 'High' || stat === 'Very High' || stat === 'Critical Low')
      return 'text-red-600'
    if (stat === 'Low' || stat === 'Borderline' || stat === 'Pre-diabetic')
      return 'text-yellow-600'
    return 'text-gray-600'
  }

  return (
    <Card className="p-6 space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-semibold text-lg">Medical Records</h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </Button>
      </div>

      {expanded && (
        <div className="space-y-4">
          {/* Patient Info */}
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <p className="text-gray-500">Gender</p>
              <p className="font-medium">{data.patient.gender}</p>
            </div>
            <div>
              <p className="text-gray-500">Age</p>
              <p className="font-medium">
                {new Date().getFullYear() -
                  new Date(data.patient.dob).getFullYear()}
              </p>
            </div>
          </div>

          {/* Latest Tests */}
          <div>
            <h4 className="font-medium mb-2 text-sm">Latest Test Results</h4>
            <div className="space-y-2">
              {data.latestTests.map((test, idx) => (
                <div
                  key={idx}
                  className="flex justify-between items-center p-2 bg-gray-50 dark:bg-slate-800 rounded text-sm"
                >
                  <div>
                    <p className="font-medium">{test.test}</p>
                    <p className="text-gray-600 dark:text-gray-400 text-xs">
                      {test.date}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">
                      {test.val} {test.unit}
                    </p>
                    <p className={`text-xs font-medium ${getStatusColor(test.stat)}`}>
                      {test.stat}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Statistics */}
          <div className="p-2 bg-blue-50 dark:bg-blue-950 rounded text-sm">
            <p className="text-gray-600 dark:text-gray-300">
              Total tests on record:{' '}
              <span className="font-medium text-blue-600 dark:text-blue-400">
                {data.totalTests}
              </span>
            </p>
          </div>
        </div>
      )}
    </Card>
  )
}
