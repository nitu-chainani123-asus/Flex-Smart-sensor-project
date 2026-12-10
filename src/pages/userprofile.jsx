
import { useEffect, useState } from 'react'

const initialProfile = {
  name: 'Patient Name',
  email: 'patient@example.com',
  phone: '',
  age: '',
  units: 'Degrees (°)',
  theme: 'Light',
  physiotherapist: 'Not connected',
}

const initialNotifications = {
  email: true,
  assessment: true,
  device: false,
}

function Profile() {
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('smartflex-profile')
      return saved ? { ...initialProfile, ...JSON.parse(saved) } : initialProfile
    } catch {
      return initialProfile
    }
  })

  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem('smartflex-notifications')
      return saved
        ? { ...initialNotifications, ...JSON.parse(saved) }
        : initialNotifications
    } catch {
      return initialNotifications
    }
  })

  const [password, setPassword] = useState({
    current: '',
    newPassword: '',
    confirm: '',
  })

  const [message, setMessage] = useState('')

  useEffect(() => {
    localStorage.setItem('smartflex-profile', JSON.stringify(profile))
  }, [profile])

  useEffect(() => {
    localStorage.setItem(
      'smartflex-notifications',
      JSON.stringify(notifications)
    )
  }, [notifications])

  const handleProfileChange = (e) => {
    const { name, value } = e.target
    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleNotification = (key) => {
    setNotifications((previous) => ({
      ...previous,
      [key]: !previous[key],
    }))
  }

  const showMessage = (text) => {
    setMessage(text)
    window.setTimeout(() => setMessage(''), 3000)
  }

  const saveProfile = (e) => {
    e.preventDefault()
    showMessage('Profile updated successfully!')
  }

  const changePassword = (e) => {
    e.preventDefault()

    if (!password.current || !password.newPassword || !password.confirm) {
      showMessage('Please fill all password fields.')
      return
    }

    if (password.newPassword.length < 8) {
      showMessage('New password must contain at least 8 characters.')
      return
    }

    if (password.newPassword !== password.confirm) {
      showMessage('New passwords do not match.')
      return
    }

    showMessage('Password form validated. Backend integration is required to update it.')
    setPassword({ current: '', newPassword: '', confirm: '' })
  }

  const exportData = () => {
    const data = {
      profile,
      notifications,
      exportedAt: new Date().toISOString(),
    }

    const file = new Blob(
      [JSON.stringify(data, null, 2)],
      { type: 'application/json' }
    )

    const url = URL.createObjectURL(file)
    const link = document.createElement('a')

    link.href = url
    link.download = 'SmartFlex-Profile-Data.json'
    link.click()

    URL.revokeObjectURL(url)
  }

  const requestDeletion = () => {
    const confirmed = window.confirm(
      'Are you sure you want to request account deletion?'
    )

    if (confirmed) {
      showMessage(
        'Deletion request UI completed. Actual account deletion requires backend integration.'
      )
    }
  }

  const initials = profile.name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'P'

  return (
    <section>
      {/* Page Heading */}
      <div className="mb-7">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
          PATIENT WORKSPACE
        </p>

        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
          My Profile
        </h1>

        <p className="mt-3 max-w-2xl leading-7 text-slate-500">
          Manage your personal information, preferences and account security.
        </p>
      </div>

      {/* Notification Message */}
      {message && (
        <div
          role="status"
          className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
        >
          {message}
        </div>
      )}

      {/* Profile Banner */}
      <div className="mb-6 flex flex-col gap-5 rounded-2xl bg-gradient-to-r from-blue-700 to-cyan-600 p-6 text-white shadow-sm sm:flex-row sm:items-center">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-2 border-white/30 bg-white text-2xl font-bold text-blue-700">
          {initials}
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-bold">{profile.name}</h2>
          <p className="mt-1 break-all text-sm text-blue-100">
            {profile.email}
          </p>
          <span className="mt-3 inline-flex rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold">
            Patient Account
          </span>
        </div>

        <div className="w-fit rounded-xl bg-emerald-400/20 px-4 py-2 text-xs font-semibold text-white">
          ● Account Active
        </div>
      </div>

      {/* Personal Information */}
      <form onSubmit={saveProfile}>
        <article className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Personal Information
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Update your basic account details.
              </p>
            </div>

            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-700">
              ♙
            </span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              label="Full Name"
              name="name"
              value={profile.name}
              onChange={handleProfileChange}
              placeholder="Enter your name"
              required
            />

            <FormField
              label="Email Address"
              name="email"
              type="email"
              value={profile.email}
              onChange={handleProfileChange}
              placeholder="Enter your email"
              required
            />

            <FormField
              label="Phone Number (Optional)"
              name="phone"
              value={profile.phone}
              onChange={handleProfileChange}
              placeholder="Enter phone number"
            />

            <FormField
              label="Age (Optional)"
              name="age"
              type="number"
              value={profile.age}
              onChange={handleProfileChange}
              placeholder="Enter age"
            />
          </div>

          <button
            type="submit"
            className="mt-6 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            Save Changes →
          </button>
        </article>
      </form>

      {/* Preferences */}
      <article className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <SectionHeading
          title="Preferences & Display Settings"
          description="Customize how your dashboard displays information."
          icon="⚙"
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <FormSelect
            label="Preferred Measurement Units"
            name="units"
            value={profile.units}
            onChange={handleProfileChange}
            options={['Degrees (°)', 'Radians']}
          />

          <FormSelect
            label="Display Theme"
            name="theme"
            value={profile.theme}
            onChange={handleProfileChange}
            options={['Light', 'Dark', 'System Default']}
          />
        </div>

        <button
          type="button"
          onClick={() => showMessage('Preferences saved successfully!')}
          className="mt-6 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Save Preferences
        </button>
      </article>

      {/* Additional Information */}
      <article className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <SectionHeading
          title="Additional Profile Information"
          description="Optional information associated with your account."
          icon="▤"
        />

        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-800">
            Patient Profile
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            You can add optional details such as your phone number and age
            above. Only provide information required by your application.
          </p>
        </div>
      </article>

      {/* Physiotherapist */}
      <article className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <SectionHeading
          title="Authorized Physiotherapist"
          description="View your professional association."
          icon="✚"
        />

        <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-xl text-blue-700">
            ♙
          </div>

          <div className="flex-1">
            <p className="font-semibold text-slate-800">
              Physiotherapist Association
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {profile.physiotherapist}
            </p>
          </div>

          <span className="w-fit rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-700">
            Not Connected
          </span>
        </div>
      </article>

      {/* Notification Preferences */}
      <article className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <SectionHeading
          title="Notification Preferences"
          description="Choose the notifications you want to receive."
          icon="♧"
        />

        <div className="divide-y divide-slate-100">
          <ToggleRow
            title="Email Notifications"
            description="Receive important account updates through email."
            checked={notifications.email}
            onChange={() => handleNotification('email')}
          />

          <ToggleRow
            title="Assessment Notifications"
            description="Get updates about completed assessments."
            checked={notifications.assessment}
            onChange={() => handleNotification('assessment')}
          />

          <ToggleRow
            title="Device Notifications"
            description="Receive updates about sensor connectivity."
            checked={notifications.device}
            onChange={() => handleNotification('device')}
          />
        </div>
      </article>

      {/* Password & Security */}
      <article className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <SectionHeading
          title="Password & Security"
          description="Manage your account security."
          icon="♙"
        />

        <form onSubmit={changePassword}>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              label="Current Password"
              type="password"
              value={password.current}
              onChange={(e) =>
                setPassword({ ...password, current: e.target.value })
              }
              placeholder="Enter current password"
            />

            <FormField
              label="New Password"
              type="password"
              value={password.newPassword}
              onChange={(e) =>
                setPassword({ ...password, newPassword: e.target.value })
              }
              placeholder="Enter new password"
            />

            <FormField
              label="Confirm New Password"
              type="password"
              value={password.confirm}
              onChange={(e) =>
                setPassword({ ...password, confirm: e.target.value })
              }
              placeholder="Confirm new password"
            />
          </div>

          <button
            type="submit"
            className="mt-6 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Update Password
          </button>
        </form>

        <div className="mt-7 rounded-xl border border-slate-100 bg-slate-50 p-5">
          <h3 className="font-semibold text-slate-800">Active Sessions</h3>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Manage devices where your SmartFlex account is logged in.
          </p>

          <button
            type="button"
            onClick={() =>
              showMessage('Session management requires backend integration.')
            }
            className="mt-4 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-blue-50"
          >
            Manage Sessions
          </button>
        </div>
      </article>

      {/* Privacy & Data */}
      <article className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <SectionHeading
          title="Privacy & Data Management"
          description="Control your account data and privacy."
          icon="♧"
        />

        <div className="space-y-4">
          <div className="flex flex-col gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-semibold text-slate-800">
                Data Sharing Permissions
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Control sharing with authorized professionals.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                showMessage('Privacy permission controls require backend integration.')
              }
              className="w-fit rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-blue-50"
            >
              Manage Permissions
            </button>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-semibold text-slate-800">
                Export Account Data
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Download your profile and notification preferences.
              </p>
            </div>

            <button
              type="button"
              onClick={exportData}
              className="w-fit rounded-xl bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-100"
            >
              ↓ Export Data
            </button>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-red-100 bg-red-50/50 p-5">
          <h3 className="font-semibold text-red-700">Delete Account</h3>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            You can request deletion of your SmartFlex account. Actual
            deletion must be handled securely by the backend.
          </p>

          <button
            type="button"
            onClick={requestDeletion}
            className="mt-4 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            Request Account Deletion
          </button>
        </div>
      </article>

      <p className="mb-5 text-center text-xs text-slate-400">
        SmartFlex Patient Portal · Profile & Settings
      </p>
    </section>
  )
}

/* Reusable Components */

function SectionHeading({ title, description, icon }) {
  return (
    <div className="mb-6 flex items-center justify-between gap-4">
      <div>
        <h2 className="text-lg font-bold text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>

      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-700">
        {icon}
      </span>
    </div>
  )
}

function FormField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        min={type === 'number' ? 1 : undefined}
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
      />
    </div>
  )
}

function FormSelect({ label, name, value, onChange, options }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <select
        name={name}
        value={value}
        onChange={onChange}
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  )
}

function ToggleRow({ title, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-5">
      <div>
        <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={onChange}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? 'bg-blue-600' : 'bg-slate-300'
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition ${
            checked ? 'left-6' : 'left-1'
          }`}
        />
      </button>
    </div>
  )
}

export default Profile
