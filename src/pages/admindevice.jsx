
import { useMemo, useState } from 'react'

const initialDevices = [
  {
    id: 'SF-ESP32-001',
    name: 'Flex Sensor Device 01',
    assignedUser: 'Aarav Sharma',
    userId: 'SF-P001',
    joint: 'Knee',
    status: 'Connected',
    registration: 'Registered',
    lastSeen: 'Just now',
  },
  {
    id: 'SF-ESP32-002',
    name: 'Flex Sensor Device 02',
    assignedUser: 'Priya Verma',
    userId: 'SF-P002',
    joint: 'Elbow',
    status: 'Disconnected',
    registration: 'Registered',
    lastSeen: '2 hours ago',
  },
  {
    id: 'SF-ESP32-003',
    name: 'Flex Sensor Device 03',
    assignedUser: 'Not Assigned',
    userId: '',
    joint: 'Knee',
    status: 'Pending',
    registration: 'Pending',
    lastSeen: 'Never',
  },
]

const initialUsers = [
  { id: 'SF-P001', name: 'Aarav Sharma' },
  { id: 'SF-P002', name: 'Priya Verma' },
  { id: 'SF-P003', name: 'Rohan Patel' },
]

function AdminDevice() {
  const [devices, setDevices] = useState(() => {
    try {
      const saved = localStorage.getItem('smartflex-admin-devices')
      return saved ? JSON.parse(saved) : initialDevices
    } catch {
      return initialDevices
    }
  })

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [selectedDevice, setSelectedDevice] = useState(null)
  const [message, setMessage] = useState('')

  const [form, setForm] = useState({
    id: '',
    name: '',
    assignedUser: '',
    joint: 'Knee',
  })

  const persistDevices = (next) => {
    setDevices(next)
    localStorage.setItem('smartflex-admin-devices', JSON.stringify(next))
  }

  const notify = (text) => {
    setMessage(text)
    window.setTimeout(() => setMessage(''), 3000)
  }

  const filteredDevices = useMemo(() => {
    return devices.filter((device) => {
      const matchesSearch =
        device.id.toLowerCase().includes(search.toLowerCase()) ||
        device.name.toLowerCase().includes(search.toLowerCase()) ||
        device.assignedUser.toLowerCase().includes(search.toLowerCase())

      const matchesFilter =
        filter === 'All' || device.status === filter

      return matchesSearch && matchesFilter
    })
  }, [devices, search, filter])

  const registerDevice = (e) => {
    e.preventDefault()

    const id = form.id.trim().toUpperCase()

    if (devices.some((device) => device.id === id)) {
      notify('This Device ID already exists.')
      return
    }

    const user = initialUsers.find(
      (item) => item.id === form.assignedUser
    )

    const newDevice = {
      id,
      name: form.name.trim(),
      assignedUser: user ? user.name : 'Not Assigned',
      userId: user ? user.id : '',
      joint: form.joint,
      status: 'Pending',
      registration: 'Registered',
      lastSeen: 'Never',
    }

    persistDevices([...devices, newDevice])
    setForm({ id: '', name: '', assignedUser: '', joint: 'Knee' })
    setShowForm(false)
    notify('Device added to the demo registry.')
  }

  const updateDevice = (id, updates) => {
    const next = devices.map((device) =>
      device.id === id ? { ...device, ...updates } : device
    )
    persistDevices(next)
  }

  const toggleDemoStatus = (device) => {
    const nextStatus =
      device.status === 'Connected' ? 'Disconnected' : 'Connected'

    updateDevice(device.id, {
      status: nextStatus,
      lastSeen:
        nextStatus === 'Connected' ? 'Demo: just now' : device.lastSeen,
    })

    notify(`Demo status changed to ${nextStatus}.`)
  }

  const deleteDevice = (id) => {
    if (!window.confirm('Remove this device from the demo registry?')) return

    persistDevices(devices.filter((device) => device.id !== id))
    setSelectedDevice(null)
    notify('Device removed from the demo registry.')
  }

  const stats = [
    {
      label: 'Total Devices',
      value: devices.length,
      icon: '▣',
      tone: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Connected Devices',
      value: devices.filter((d) => d.status === 'Connected').length,
      icon: '⌁',
      tone: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Disconnected',
      value: devices.filter((d) => d.status === 'Disconnected').length,
      icon: '◌',
      tone: 'bg-red-50 text-red-700',
    },
    {
      label: 'Pending',
      value: devices.filter((d) => d.status === 'Pending').length,
      icon: '◷',
      tone: 'bg-amber-50 text-amber-700',
    },
  ]

  return (
    <section>
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
        ADMIN WORKSPACE
      </p>

      <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
            Device Management
          </h1>
          <p className="mt-3 max-w-2xl leading-7 text-slate-500">
            Register ESP32 devices, manage ownership and review device
            connection information.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="w-fit rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          + Register Device
        </button>
      </div>

      <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <p className="font-semibold text-amber-900">Demo device registry</p>
        <p className="mt-1 text-sm leading-6 text-amber-800">
          Device information is sample data. Connection status is not
          verified from a real ESP32. Live connectivity requires backend
          and hardware integration.
        </p>
      </div>

      {message && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          {message}
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <article
            key={stat.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                {stat.label}
              </p>
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl ${stat.tone}`}>
                {stat.icon}
              </span>
            </div>
            <p className="mt-4 text-3xl font-bold text-slate-900">
              {stat.value}
            </p>
          </article>
        ))}
      </div>

      {showForm && (
        <form
          onSubmit={registerDevice}
          className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7"
        >
          <h2 className="text-lg font-bold text-slate-900">
            Register New Device
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Add a device to the local demonstration registry.
          </p>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Field
              label="Device ID"
              value={form.id}
              onChange={(value) => setForm({ ...form, id: value })}
              placeholder="Example: SF-ESP32-004"
              required
            />

            <Field
              label="Device Name"
              value={form.name}
              onChange={(value) => setForm({ ...form, name: value })}
              placeholder="Enter device name"
              required
            />

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Assign Patient
              </label>
              <select
                value={form.assignedUser}
                onChange={(e) =>
                  setForm({ ...form, assignedUser: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="">Not Assigned</option>
                {initialUsers.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} ({user.id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Joint Type
              </label>
              <select
                value={form.joint}
                onChange={(e) =>
                  setForm({ ...form, joint: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option>Knee</option>
                <option>Elbow</option>
                <option>Wrist</option>
                <option>Shoulder</option>
                <option>Ankle</option>
              </select>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Save Device
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-end">
          <div className="flex-1">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Search Devices
            </label>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by device ID, name or patient..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div className="md:w-52">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Connection Status
            </label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option>All</option>
              <option>Connected</option>
              <option>Disconnected</option>
              <option>Pending</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5">
          <h2 className="text-lg font-bold text-slate-900">Device Registry</h2>
          <p className="mt-1 text-sm text-slate-500">
            {filteredDevices.length} device(s) found
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-4">Device</th>
                <th className="px-5 py-4">Assigned Patient</th>
                <th className="px-5 py-4">Joint</th>
                <th className="px-5 py-4">Connection</th>
                <th className="px-5 py-4">Last Seen</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredDevices.map((device) => (
                <tr key={device.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-800">{device.name}</p>
                    <p className="mt-1 text-xs text-slate-500">{device.id}</p>
                  </td>

                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-700">{device.assignedUser}</p>
                    <p className="mt-1 text-xs text-slate-500">{device.userId || 'No patient ID'}</p>
                  </td>

                  <td className="px-5 py-4 text-slate-600">{device.joint}</td>

                  <td className="px-5 py-4">
                    <StatusBadge status={device.status} />
                  </td>

                  <td className="px-5 py-4 text-slate-500">{device.lastSeen}</td>

                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => setSelectedDevice(device)}
                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-blue-50"
                      >
                        Manage
                      </button>
                      <button
                        onClick={() => toggleDemoStatus(device)}
                        className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                      >
                        Demo Toggle
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredDevices.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center text-slate-500">
                    No devices found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedDevice && (
        <div className="mt-6 rounded-2xl border border-blue-200 bg-white p-5 shadow-sm md:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                DEVICE DETAILS
              </p>
              <h2 className="mt-2 text-xl font-bold text-slate-900">
                {selectedDevice.name}
              </h2>
              <p className="mt-1 text-sm text-slate-500">{selectedDevice.id}</p>
            </div>
            <button
              onClick={() => setSelectedDevice(null)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600"
            >
              Close
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Assign Patient
              </label>
              <select
                value={selectedDevice.userId}
                onChange={(e) => {
                  const user = initialUsers.find((u) => u.id === e.target.value)
                  const updates = {
                    userId: user?.id || '',
                    assignedUser: user?.name || 'Not Assigned',
                  }
                  updateDevice(selectedDevice.id, updates)
                  setSelectedDevice({ ...selectedDevice, ...updates })
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
              >
                <option value="">Not Assigned</option>
                {initialUsers.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Joint Type
              </label>
              <select
                value={selectedDevice.joint}
                onChange={(e) => {
                  updateDevice(selectedDevice.id, { joint: e.target.value })
                  setSelectedDevice({ ...selectedDevice, joint: e.target.value })
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
              >
                {['Knee', 'Elbow', 'Wrist', 'Shoulder', 'Ankle'].map((joint) => (
                  <option key={joint}>{joint}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={() => deleteDevice(selectedDevice.id)}
            className="mt-6 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
          >
            Remove Device
          </button>
        </div>
      )}
    </section>
  )
}

function Field({ label, value, onChange, placeholder, required }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500"
      />
    </div>
  )
}

function StatusBadge({ status }) {
  const styles = {
    Connected: 'bg-emerald-50 text-emerald-700',
    Disconnected: 'bg-red-50 text-red-700',
    Pending: 'bg-amber-50 text-amber-700',
  }

  return (
    <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${styles[status] || 'bg-slate-100 text-slate-600'}`}>
      {status}
    </span>
  )
}

export default AdminDevice
