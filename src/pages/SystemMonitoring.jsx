import { useMemo, useState } from 'react'
import {
  Activity,
  BatteryCharging,
  AlertTriangle,
  BrainCircuit,
  Check,
  Cloud,
  Clock3,
  Cpu,
  Gauge,
  RefreshCw,
  Signal,
  Wifi,
} from 'lucide-react'

const initialIncidents = [
  {
    id: 'TM-204',
    category: 'Transmission',
    title: 'Intermittent packet loss',
    source: 'Flex Sensor 01',
    severity: 'Warning',
    status: 'Active',
    time: '12 min ago',
    details: 'Packets were missed during a short sensor transmission window.',
  },
  {
    id: 'APP-118',
    category: 'Application',
    title: 'Assessment request timed out',
    source: 'Assessment service',
    severity: 'Error',
    status: 'Active',
    time: '19 min ago',
    details: 'A demo assessment request exceeded the configured response window.',
  },
  {
    id: 'TM-203',
    category: 'Transmission',
    title: 'Delayed sensor packet',
    source: 'Flex Sensor 02',
    severity: 'Info',
    status: 'Acknowledged',
    time: '38 min ago',
    details: 'A sensor packet arrived later than expected and was acknowledged.',
  },
  {
    id: 'APP-117',
    category: 'Application',
    title: 'Dashboard request failed',
    source: 'Admin dashboard',
    severity: 'Warning',
    status: 'Acknowledged',
    time: '1 hr ago',
    details: 'A sample dashboard request failed and is awaiting follow-up.',
  },
  {
    id: 'TM-201',
    category: 'Transmission',
    title: 'Connection retry detected',
    source: 'Flex Sensor 01',
    severity: 'Info',
    status: 'Resolved',
    time: '2 hrs ago',
    details: 'The device reconnected successfully after a brief retry.',
  },
  {
    id: 'APP-115',
    category: 'Application',
    title: 'Input validation exception',
    source: 'User management',
    severity: 'Info',
    status: 'Resolved',
    time: 'Yesterday',
    details: 'An invalid sample form value was rejected by frontend validation.',
  },
]

const initialAlerts = [
  { id: 'ALT-031', title: 'Low battery', source: 'Flex Sensor 02 · 18% battery', status: 'Active' },
  { id: 'ALT-030', title: 'Sensor error', source: 'MPU6050 · Calibration required', status: 'Active' },
  { id: 'ALT-029', title: 'Device disconnection', source: 'Flex Sensor 04 · Last seen 8 min ago', status: 'Active' },
]

const systemOverview = [
  { title: 'Total devices', value: '24', detail: 'Registered wearable devices', icon: <Cpu size={20} />, tone: 'blue' },
  { title: 'Online devices', value: '22', detail: 'Currently connected', icon: <Wifi size={20} />, tone: 'emerald' },
  { title: 'Offline devices', value: '2', detail: 'Require attention', icon: <AlertTriangle size={20} />, tone: 'amber' },
  { title: 'System uptime', value: '98.5%', detail: 'Demo uptime estimate', icon: <Activity size={20} />, tone: 'violet' },
]

const recentActivities = [
  { time: '2 min ago', message: 'Flex Sensor 01 sent a new reading', type: 'Device activity' },
  { time: '12 min ago', message: 'Packet loss detected on Flex Sensor 01', type: 'Transmission error' },
  { time: '38 min ago', message: 'Flex Sensor 02 reconnected to the network', type: 'Device activity' },
]

const statusStyles = {
  Active: 'bg-rose-100 text-rose-700',
  Acknowledged: 'bg-amber-100 text-amber-700',
  Resolved: 'bg-emerald-100 text-emerald-700',
}

const severityStyles = {
  Error: 'text-rose-700',
  Warning: 'text-amber-700',
  Info: 'text-slate-500',
}

function getTime() {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function SystemMonitoring() {
  const [incidents, setIncidents] = useState(initialIncidents)
  const [alerts, setAlerts] = useState(initialAlerts)
  const [categoryFilter, setCategoryFilter] = useState('All categories')
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [expandedIncident, setExpandedIncident] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(getTime)
  const [notice, setNotice] = useState('')

  const activeTransmissionErrors = incidents.filter(
    (incident) => incident.category === 'Transmission' && incident.status === 'Active',
  ).length
  const activeApplicationErrors = incidents.filter(
    (incident) => incident.category === 'Application' && incident.status === 'Active',
  ).length
  const activeIncidents = incidents.filter((incident) => incident.status === 'Active').length
  const activeAlerts = alerts.filter((alert) => alert.status === 'Active').length

  const filteredIncidents = useMemo(
    () => incidents.filter((incident) => {
      const matchesCategory =
        categoryFilter === 'All categories' || incident.category === categoryFilter
      const matchesStatus =
        statusFilter === 'All statuses' || incident.status === statusFilter
      return matchesCategory && matchesStatus
    }),
    [categoryFilter, incidents, statusFilter],
  )

  const refreshMonitoring = () => {
    setLastUpdated(getTime())
    setNotice('Demo monitoring snapshot refreshed.')
  }

  const acknowledgeIncident = (incidentId) => {
    setIncidents((current) => current.map((incident) => (
      incident.id === incidentId && incident.status === 'Active'
        ? { ...incident, status: 'Acknowledged' }
        : incident
    )))
    setNotice(`${incidentId} acknowledged.`)
  }

  const acknowledgeAll = () => {
    if (!activeIncidents) {
      setNotice('There are no active errors to acknowledge.')
      return
    }

    setIncidents((current) => current.map((incident) => (
      incident.status === 'Active'
        ? { ...incident, status: 'Acknowledged' }
        : incident
    )))
    setNotice(`${activeIncidents} active error${activeIncidents === 1 ? '' : 's'} acknowledged.`)
  }

  const clearFilters = () => {
    setCategoryFilter('All categories')
    setStatusFilter('All statuses')
    setNotice('Filters cleared.')
  }

  const acknowledgeAlert = (alertId) => {
    setAlerts((current) => current.map((alert) => (
      alert.id === alertId ? { ...alert, status: 'Acknowledged' } : alert
    )))
    setNotice(`${alertId} acknowledged.`)
  }

  return (
    <section>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
            SYSTEM MANAGEMENT
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
            System Monitoring
          </h1>
          <p className="mt-3 max-w-2xl leading-7 text-slate-500">
            Review transmission errors, application errors, and AI service availability.
          </p>
        </div>
        <button
          type="button"
          onClick={refreshMonitoring}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:w-auto sm:shrink-0"
        >
          <RefreshCw size={16} />
          Refresh status
        </button>
      </div>

      <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-4">
        <div className="flex items-start gap-3">
          <Activity size={19} className="mt-0.5 shrink-0 text-blue-700" />
          <div>
            <p className="font-semibold text-blue-900">Frontend demo monitoring</p>
            <p className="mt-1 text-sm leading-6 text-blue-800">
              The values and incident records below are sample data. They are not connected to live services.
            </p>
          </div>
        </div>
      </div>

      <section className="mt-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">System overview</h2>
            <p className="mt-1 text-sm text-slate-500">Device availability and overall service health</p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Monitoring active
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {systemOverview.map((item) => (
            <MetricCard key={item.title} {...item} />
          ))}
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Live sensor monitoring</h2>
          <p className="mt-1 text-sm text-slate-500">Sample readings from the connected sensor devices</p>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <ReadingCard title="Joint angle" value="65°" detail="Knee joint" icon={<Gauge size={18} />} />
          <ReadingCard title="Flex sensor" value="720" detail="Raw sensor reading" icon={<Activity size={18} />} />
          <ReadingCard title="Motion sensor" value="Active" detail="MPU6050" icon={<Cpu size={18} />} />
        </div>
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold text-slate-900">Sensor &amp; hardware health</h2>
          <div className="mt-4 space-y-3">
            <HealthRow name="Flex Sensor" status="Working" />
            <HealthRow name="MPU6050 motion sensor" status="Working" />
            <HealthRow name="ESP32" status="Connected" />
            <HealthRow name="Cloud database" status="Connected" />
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold text-slate-900">Connectivity &amp; battery monitoring</h2>
          <div className="mt-4 space-y-4">
            <ProgressRow label="Wi-Fi signal strength" value={86} icon={<Wifi size={16} />} />
            <ProgressRow label="Device battery percentage" value={72} icon={<BatteryCharging size={16} />} />
            <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3 text-sm">
              <span className="text-slate-500">Last communication</span>
              <span className="font-semibold text-slate-800">12 seconds ago</span>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold text-slate-900">Data transmission &amp; cloud status</h2>
          <div className="mt-4 space-y-3">
            <HealthRow name="Data upload status" status="Uploading" />
            <HealthRow name="Database synchronization" status="Synced" />
            <div className="grid grid-cols-2 gap-3 pt-1">
              <CountCard label="Successful transmissions" value="1,284" tone="emerald" />
              <CountCard label="Failed transmissions" value="3" tone="rose" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
            <Cloud size={17} className="text-blue-600" />
            Cloud database connection is available in this demo snapshot.
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Alerts &amp; notifications</h2>
              <p className="mt-1 text-sm text-slate-500">{activeAlerts} active sample alerts</p>
            </div>
            <Signal size={19} className="text-amber-500" />
          </div>
          <div className="mt-4 space-y-3">
            {alerts.map((alert) => (
              <div key={alert.id} className="flex flex-col gap-3 rounded-xl bg-slate-50 p-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800">{alert.title}</p>
                  <p className="mt-1 text-xs text-slate-500">{alert.source}</p>
                </div>
                {alert.status === 'Active' ? (
                  <button
                    type="button"
                    onClick={() => acknowledgeAlert(alert.id)}
                    className="min-h-9 self-start rounded-lg border border-amber-200 bg-white px-3 text-xs font-semibold text-amber-800 transition hover:bg-amber-50 sm:self-auto"
                  >
                    Acknowledge
                  </button>
                ) : (
                  <span className="self-start rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700 sm:self-auto">
                    Acknowledged
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">System activity logs</h2>
            <p className="mt-1 text-sm text-slate-500">Recent device activities and error history</p>
          </div>
          <span className="text-xs text-slate-500">Last system update: {lastUpdated}</span>
        </div>
        <div className="mt-4 divide-y divide-slate-100">
          {recentActivities.map((activity) => (
            <div key={`${activity.time}-${activity.message}`} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <div className="flex min-w-0 items-start gap-3">
                <Clock3 size={16} className="mt-0.5 shrink-0 text-slate-400" />
                <p className="text-sm text-slate-700">{activity.message}</p>
              </div>
              <div className="flex items-center justify-between gap-3 pl-7 sm:shrink-0 sm:pl-0">
                <span className="text-xs text-slate-500">{activity.type}</span>
                <span className="text-xs text-slate-400">{activity.time}</span>
              </div>
            </div>
          ))}
        </div>
        <a
          href="#error-activity"
          className="mt-3 inline-flex text-sm font-semibold text-blue-700 hover:text-blue-800"
        >
          View error history
        </a>
      </section>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          icon={<Wifi size={20} />}
          title="Transmission errors"
          value={activeTransmissionErrors}
          detail="Active errors"
          tone="amber"
        />
        <MetricCard
          icon={<AlertTriangle size={20} />}
          title="Application errors"
          value={activeApplicationErrors}
          detail="Active errors"
          tone="rose"
        />
        <MetricCard
          icon={<BrainCircuit size={20} />}
          title="AI service availability"
          value="99.9%"
          detail="Demo availability · Operational"
          tone="emerald"
        />
      </div>

      <section id="error-activity" className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Error activity</h2>
            <p className="mt-1 text-sm text-slate-500">
              Transmission and application error events
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <label className="sr-only" htmlFor="monitoring-category">Filter by category</label>
            <select
              id="monitoring-category"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option>All categories</option>
              <option>Transmission</option>
              <option>Application</option>
            </select>
            <label className="sr-only" htmlFor="monitoring-status">Filter by status</label>
            <select
              id="monitoring-status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option>All statuses</option>
              <option>Active</option>
              <option>Acknowledged</option>
              <option>Resolved</option>
            </select>
            <button
              type="button"
              onClick={clearFilters}
              disabled={categoryFilter === 'All categories' && statusFilter === 'All statuses'}
              className="min-h-10 rounded-xl border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Clear filters
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 rounded-xl bg-slate-50 p-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Clock3 size={16} className="text-slate-400" />
            Last updated at {lastUpdated}
          </div>
          <button
            type="button"
            onClick={acknowledgeAll}
            disabled={activeIncidents === 0}
            className="inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
          >
            <Check size={16} />
            Acknowledge all active ({activeIncidents})
          </button>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-500">
              <tr className="border-b border-slate-200">
                <th scope="col" className="px-3 py-3 font-semibold">Event</th>
                <th scope="col" className="px-3 py-3 font-semibold">Category</th>
                <th scope="col" className="px-3 py-3 font-semibold">Severity</th>
                <th scope="col" className="px-3 py-3 font-semibold">Status</th>
                <th scope="col" className="px-3 py-3 font-semibold">Time</th>
                <th scope="col" className="px-3 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredIncidents.map((incident) => (
                <IncidentRow
                  key={incident.id}
                  incident={incident}
                  isExpanded={expandedIncident === incident.id}
                  onToggleDetails={() => setExpandedIncident(
                    expandedIncident === incident.id ? null : incident.id,
                  )}
                  onAcknowledge={() => acknowledgeIncident(incident.id)}
                />
              ))}
              {filteredIncidents.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-3 py-10 text-center text-sm text-slate-500">
                    No error events match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p role="status" aria-live="polite" className="mt-3 min-h-5 text-sm text-emerald-700">
          {notice}
        </p>
      </section>

      <p className="mt-5 text-center text-xs text-slate-400">
        SmartFlex Admin · Demonstration interface · No live service data
      </p>
    </section>
  )
}

function MetricCard({ icon, title, value, detail, tone }) {
  const tones = {
    blue: 'bg-blue-50 text-blue-700',
    amber: 'bg-amber-50 text-amber-700',
    rose: 'bg-rose-50 text-rose-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    violet: 'bg-violet-50 text-violet-700',
  }

  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
        </div>
        <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tones[tone]}`}>
          {icon}
        </span>
      </div>
      <p className="mt-3 text-xs text-slate-500">{detail}</p>
    </article>
  )
}

function ReadingCard({ title, value, detail, icon }) {
  return (
    <article className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-4">
      <div>
        <p className="text-sm text-slate-500">{title}</p>
        <p className="mt-1 text-xl font-bold text-slate-900">{value}</p>
        <p className="mt-1 text-xs text-slate-500">{detail}</p>
      </div>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
        {icon}
      </span>
    </article>
  )
}

function HealthRow({ name, status }) {
  const statusTone = status === 'Uploading'
    ? 'bg-blue-100 text-blue-700'
    : 'bg-emerald-100 text-emerald-700'

  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 last:border-0 last:pb-0">
      <span className="text-sm text-slate-700">{name}</span>
      <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${statusTone}`}>
        {status}
      </span>
    </div>
  )
}

function ProgressRow({ label, value, icon }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
        <span className="flex items-center gap-2 text-slate-600">
          <span className="text-slate-400">{icon}</span>
          {label}
        </span>
        <span className="font-semibold text-slate-800">{value}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        className="h-2 overflow-hidden rounded-full bg-slate-100"
      >
        <div className="h-full rounded-full bg-blue-600" style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}

function CountCard({ label, value, tone }) {
  const tones = {
    emerald: 'bg-emerald-50 text-emerald-700',
    rose: 'bg-rose-50 text-rose-700',
  }

  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <p className="text-xs leading-5 text-slate-500">{label}</p>
      <p className={`mt-1 text-lg font-bold ${tones[tone]}`}>{value}</p>
    </div>
  )
}

function IncidentRow({ incident, isExpanded, onToggleDetails, onAcknowledge }) {
  const detailId = `incident-details-${incident.id}`

  return (
    <>
      <tr className="border-b border-slate-100 last:border-0">
        <td className="px-3 py-4">
          <p className="font-semibold text-slate-800">{incident.title}</p>
          <p className="mt-1 text-xs text-slate-500">{incident.id} · {incident.source}</p>
        </td>
        <td className="px-3 py-4 text-slate-600">{incident.category}</td>
        <td className={`px-3 py-4 font-medium ${severityStyles[incident.severity]}`}>
          {incident.severity}
        </td>
        <td className="px-3 py-4">
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[incident.status]}`}>
            {incident.status}
          </span>
        </td>
        <td className="px-3 py-4 text-slate-500">{incident.time}</td>
        <td className="px-3 py-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onToggleDetails}
              aria-expanded={isExpanded}
              aria-controls={detailId}
              className="font-semibold text-blue-700 hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              {isExpanded ? 'Hide details' : 'Details'}
            </button>
            {incident.status === 'Active' && (
              <button
                type="button"
                onClick={onAcknowledge}
                className="font-semibold text-slate-600 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-600"
              >
                Acknowledge
              </button>
            )}
          </div>
        </td>
      </tr>
      {isExpanded && (
        <tr id={detailId} className="border-b border-slate-100 bg-slate-50">
          <td colSpan="6" className="px-4 py-3 text-sm leading-6 text-slate-600">
            {incident.details}
          </td>
        </tr>
      )}
    </>
  )
}

export default SystemMonitoring
