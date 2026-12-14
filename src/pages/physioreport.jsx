
import { useMemo, useState } from 'react'

const sampleSessions = [
  {
    id: 'AS-1001',
    patientId: 'SF-P001',
    patient: 'Aarav Sharma',
    date: '2026-11-20',
    joint: 'Knee',
    minAngle: 15,
    maxAngle: 105,
    rom: 90,
    status: 'Completed',
    classification: 'Demo: Category A',
  },
  {
    id: 'AS-1002',
    patientId: 'SF-P001',
    patient: 'Aarav Sharma',
    date: '2026-11-27',
    joint: 'Knee',
    minAngle: 12,
    maxAngle: 112,
    rom: 100,
    status: 'Completed',
    classification: 'Demo: Category A',
  },
  {
    id: 'AS-1003',
    patientId: 'SF-P001',
    patient: 'Aarav Sharma',
    date: '2026-12-04',
    joint: 'Knee',
    minAngle: 10,
    maxAngle: 118,
    rom: 108,
    status: 'Completed',
    classification: 'Demo: Category B',
  },
  {
    id: 'AS-2001',
    patientId: 'SF-P002',
    patient: 'Priya Verma',
    date: '2026-11-22',
    joint: 'Elbow',
    minAngle: 20,
    maxAngle: 125,
    rom: 105,
    status: 'Completed',
    classification: 'Demo: Category A',
  },
  {
    id: 'AS-2002',
    patientId: 'SF-P002',
    patient: 'Priya Verma',
    date: '2026-12-03',
    joint: 'Elbow',
    minAngle: 18,
    maxAngle: 130,
    rom: 112,
    status: 'Completed',
    classification: 'Demo: Category B',
  },
]

function PhysioReport() {
  const [patientFilter, setPatientFilter] = useState('All')
  const [dateFilter, setDateFilter] = useState('')
  const [selectedIds, setSelectedIds] = useState(['AS-1001', 'AS-1002'])
  const [notes, setNotes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('smartflex-physio-report-notes') || '{}')
    } catch {
      return {}
    }
  })
  const [message, setMessage] = useState('')

  const filteredSessions = useMemo(() => {
    return sampleSessions.filter((session) => {
      const matchesPatient =
        patientFilter === 'All' || session.patientId === patientFilter

      const matchesDate =
        !dateFilter || session.date >= dateFilter

      return matchesPatient && matchesDate
    })
  }, [patientFilter, dateFilter])

  const selectedSessions = filteredSessions.filter((session) =>
    selectedIds.includes(session.id)
  )

  const toggleSession = (id) => {
    setSelectedIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    )
  }

  const saveNotes = (id, value) => {
    const updated = { ...notes, [id]: value }
    setNotes(updated)
    localStorage.setItem('smartflex-physio-report-notes', JSON.stringify(updated))
  }

  const notify = (text) => {
    setMessage(text)
    window.setTimeout(() => setMessage(''), 3000)
  }

  const exportCSV = () => {
    if (selectedSessions.length === 0) {
      notify('Select at least one assessment session first.')
      return
    }

    const headers = [
      'Session ID',
      'Patient',
      'Patient ID',
      'Date',
      'Joint',
      'Minimum Angle',
      'Maximum Angle',
      'Range of Motion',
      'Status',
      'Assessment Classification',
      'Professional Notes',
    ]

    const rows = selectedSessions.map((s) => [
      s.id,
      s.patient,
      s.patientId,
      s.date,
      s.joint,
      s.minAngle,
      s.maxAngle,
      s.rom,
      s.status,
      s.classification,
      notes[s.id] || '',
    ])

    const escapeCSV = (value) =>
      `"${String(value ?? '').replace(/"/g, '""')}"`

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(','))
      .join('\n')

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'SmartFlex-Professional-Report.csv'
    link.click()
    URL.revokeObjectURL(url)

    notify('Report exported successfully.')
  }

  const printReport = () => {
    if (selectedSessions.length === 0) {
      notify('Select assessment sessions before printing.')
      return
    }
    window.print()
  }

  const uniquePatients = [
    ...new Map(
      sampleSessions.map((s) => [
        s.patientId,
        { id: s.patientId, name: s.patient },
      ])
    ).values(),
  ]

  const averageROM = selectedSessions.length
    ? Math.round(
        selectedSessions.reduce((sum, s) => sum + s.rom, 0) /
        selectedSessions.length
      )
    : 0

  return (
    <section>
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
        PHYSIOTHERAPIST WORKSPACE
      </p>

      <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
        Professional Reports
      </h1>

      <p className="mt-3 max-w-2xl leading-7 text-slate-500">
        Review patient assessment records, compare sessions, add professional
        observations and export reports.
      </p>

      <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <p className="font-semibold text-amber-900">Demonstration report data</p>
        <p className="mt-1 text-sm leading-6 text-amber-800">
          The displayed sessions and classifications are illustrative sample
          data, not actual patient records or clinical findings. Real reports
          must use authorized backend records.
        </p>
      </div>

      {message && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          {message}
        </div>
      )}

      {/* Filters */}
      <article className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">
          Report Filters
        </h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Select Patient
            </label>
            <select
              value={patientFilter}
              onChange={(e) => setPatientFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="All">All Assigned Patients</option>
              {uniquePatients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.name} ({patient.id})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              From Date
            </label>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </article>

      {/* Summary */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <SummaryCard
          label="Available Sessions"
          value={filteredSessions.length}
          icon="▤"
          tone="blue"
        />
        <SummaryCard
          label="Selected Sessions"
          value={selectedSessions.length}
          icon="✓"
          tone="green"
        />
        <SummaryCard
          label="Average ROM"
          value={`${averageROM}°`}
          icon="⌁"
          tone="violet"
        />
      </div>

      {/* Session Selection */}
      <article className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5">
          <h2 className="text-lg font-bold text-slate-900">
            Assessment Sessions
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Select sessions to include in your professional report.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">Select</th>
                <th className="px-5 py-4">Patient / Session</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Joint</th>
                <th className="px-5 py-4">ROM</th>
                <th className="px-5 py-4">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredSessions.map((session) => (
                <tr key={session.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(session.id)}
                      onChange={() => toggleSession(session.id)}
                      className="h-4 w-4 accent-blue-600"
                      aria-label={`Select ${session.id}`}
                    />
                  </td>

                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-800">
                      {session.patient}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {session.id} · {session.patientId}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {session.date}
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {session.joint}
                  </td>

                  <td className="px-5 py-4 font-semibold text-slate-800">
                    {session.rom}°
                  </td>

                  <td className="px-5 py-4">
                    <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                      {session.status}
                    </span>
                  </td>
                </tr>
              ))}

              {filteredSessions.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center text-slate-500">
                    No sessions found for these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </article>

      {/* Comparison */}
      <article className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <h2 className="text-lg font-bold text-slate-900">
          Session Comparison
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Compare the recorded minimum, maximum and range of motion values.
        </p>

        <div className="mt-5 space-y-5">
          {selectedSessions.map((session) => (
            <div key={session.id}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-slate-800">
                    {session.patient}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {session.id} · {session.date}
                  </p>
                </div>
                <span className="text-sm font-bold text-blue-700">
                  ROM: {session.rom}°
                </span>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2">
                <Measurement
                  label="Minimum"
                  value={`${session.minAngle}°`}
                />
                <Measurement
                  label="Maximum"
                  value={`${session.maxAngle}°`}
                />
                <Measurement
                  label="Range"
                  value={`${session.rom}°`}
                />
              </div>
            </div>
          ))}

          {selectedSessions.length === 0 && (
            <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
              Select assessment sessions above to compare measurements.
            </p>
          )}
        </div>
      </article>

      {/* Professional Notes */}
      <article className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <h2 className="text-lg font-bold text-slate-900">
          Professional Observations & Notes
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Record professional observations for each selected session.
        </p>

        <div className="mt-5 space-y-5">
          {selectedSessions.map((session) => (
            <div key={session.id}>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                {session.patient} · {session.id}
              </label>
              <textarea
                rows="3"
                value={notes[session.id] || ''}
                onChange={(e) => saveNotes(session.id, e.target.value)}
                placeholder="Enter professional observations and follow-up notes..."
                className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 outline-none focus:border-blue-500"
              />
            </div>
          ))}

          {selectedSessions.length === 0 && (
            <p className="text-sm text-slate-500">
              Select a session to add its professional notes.
            </p>
          )}
        </div>

        <p className="mt-4 text-xs text-emerald-700">
          Notes are saved locally in this browser.
        </p>
      </article>

      {/* Classification */}
      <article className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <h2 className="text-lg font-bold text-slate-900">
          Assessment Classification
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Recorded demonstration classifications for selected sessions.
        </p>

        <div className="mt-4 space-y-3">
          {selectedSessions.map((session) => (
            <div
              key={session.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4"
            >
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {session.patient}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {session.id}
                </p>
              </div>
              <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                {session.classification}
              </span>
            </div>
          ))}
        </div>

        <p className="mt-4 text-xs leading-5 text-slate-500">
          Classification labels are placeholders, not medical diagnoses.
          Actual model output must include its version and documented limitations.
        </p>
      </article>

      {/* Export */}
      <article className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7 print:hidden">
        <h2 className="text-lg font-bold text-slate-900">
          Generate & Export Report
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Export the selected assessment records and professional notes.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            onClick={exportCSV}
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            ↓ Export CSV
          </button>

          <button
            onClick={printReport}
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Print / Save as PDF
          </button>
        </div>
      </article>

      <p className="mt-6 text-center text-xs text-slate-400">
        SmartFlex · Professional Assessment Reports
      </p>
    </section>
  )
}

function SummaryCard({ label, value, icon, tone }) {
  const tones = {
    blue: 'bg-blue-50 text-blue-700',
    green: 'bg-emerald-50 text-emerald-700',
    violet: 'bg-violet-50 text-violet-700',
  }

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg ${tones[tone]}`}>
          {icon}
        </span>
      </div>
      <p className="mt-4 text-3xl font-bold text-slate-900">{value}</p>
    </article>
  )
}

function Measurement({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-2 text-lg font-bold text-slate-900">{value}</p>
    </div>
  )
}

export default PhysioReport
