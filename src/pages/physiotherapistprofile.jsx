
import { useEffect, useState } from 'react'

const defaultProfile = {
  name: 'Dr. Anjali Mehta',
  email: 'anjali@gmail.com',
  phone: '',
  qualification: 'BPT',
  specialization: 'Orthopedic Physiotherapy',
  registration: '',
  experience: '5',
  clinic: '',
  city: '',
  bio: 'Physiotherapist focused on patient assessment and rehabilitation support.',
  availability: 'Available',
}

function PhysiotherapistProfile() {
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('smartflex-physio-profile')
      return saved ? { ...defaultProfile, ...JSON.parse(saved) } : defaultProfile
    } catch {
      return defaultProfile
    }
  })

  const [editing, setEditing] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    localStorage.setItem('smartflex-physio-profile', JSON.stringify(profile))
  }, [profile])

  const updateField = (e) => {
    const { name, value } = e.target
    setProfile((previous) => ({ ...previous, [name]: value }))
  }

  const saveProfile = (e) => {
    e.preventDefault()
    setEditing(false)
    setMessage('Professional profile saved successfully.')
    window.setTimeout(() => setMessage(''), 3000)
  }

  const initials = profile.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

  return (
    <section>
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
        PHYSIOTHERAPIST WORKSPACE
      </p>

      <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
            My Profile
          </h1>
          <p className="mt-3 max-w-2xl leading-7 text-slate-500">
            Manage your professional identity, qualifications and contact details.
          </p>
        </div>

        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="w-fit rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Edit Profile
          </button>
        )}
      </div>

      {message && (
        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-700">
          {message}
        </div>
      )}

      <div className="mt-7 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-gradient-to-r from-blue-700 to-cyan-600 p-6 text-white md:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-white/30 bg-white text-2xl font-bold text-blue-700">
              {initials || 'PT'}
            </div>

            <div className="flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-100">
                Professional Account
              </p>
              <h2 className="mt-2 text-2xl font-bold">{profile.name}</h2>
              <p className="mt-1 text-sm text-blue-100">
                {profile.specialization}
              </p>
              <p className="mt-2 text-sm text-blue-100">{profile.email}</p>
            </div>

            <span className="w-fit rounded-full bg-white/15 px-4 py-2 text-xs font-semibold">
              ● {profile.availability}
            </span>
          </div>
        </div>

        <div className="grid gap-4 p-5 sm:grid-cols-3 md:p-7">
          <SummaryCard label="Qualification" value={profile.qualification} />
          <SummaryCard label="Experience" value={`${profile.experience || '0'} Years`} />
          <SummaryCard label="Specialization" value={profile.specialization} />
        </div>
      </div>

      <form onSubmit={saveProfile}>
        <article className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-900">
              Personal & Professional Information
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Maintain your professional account information.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <ProfileField
              label="Full Name"
              name="name"
              value={profile.name}
              onChange={updateField}
              editing={editing}
              required
            />

            <ProfileField
              label="Email Address"
              name="email"
              type="email"
              value={profile.email}
              onChange={updateField}
              editing={editing}
              required
            />

            <ProfileField
              label="Phone Number"
              name="phone"
              value={profile.phone}
              onChange={updateField}
              editing={editing}
              placeholder="Enter contact number"
            />

            <ProfileField
              label="Qualification"
              name="qualification"
              value={profile.qualification}
              onChange={updateField}
              editing={editing}
              placeholder="Example: BPT, MPT"
            />

            <ProfileField
              label="Specialization"
              name="specialization"
              value={profile.specialization}
              onChange={updateField}
              editing={editing}
            />

            <ProfileField
              label="Professional Registration Number"
              name="registration"
              value={profile.registration}
              onChange={updateField}
              editing={editing}
              placeholder="Enter registration number"
            />

            <ProfileField
              label="Years of Experience"
              name="experience"
              type="number"
              value={profile.experience}
              onChange={updateField}
              editing={editing}
            />

            <ProfileField
              label="Clinic / Hospital Name"
              name="clinic"
              value={profile.clinic}
              onChange={updateField}
              editing={editing}
              placeholder="Enter workplace"
            />

            <ProfileField
              label="City"
              name="city"
              value={profile.city}
              onChange={updateField}
              editing={editing}
              placeholder="Enter city"
            />

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Availability
              </label>
              <select
                name="availability"
                value={profile.availability}
                onChange={updateField}
                disabled={!editing}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-75"
              >
                <option>Available</option>
                <option>Busy</option>
                <option>On Leave</option>
              </select>
            </div>
          </div>

          <div className="mt-5">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Professional Bio
            </label>
            <textarea
              name="bio"
              rows="4"
              value={profile.bio}
              onChange={updateField}
              disabled={!editing}
              placeholder="Write a short professional introduction..."
              className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 outline-none focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-75"
            />
          </div>

          {editing && (
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Save Profile
              </button>

              <button
                type="button"
                onClick={() => {
                  setProfile(() => {
                    try {
                      const saved = localStorage.getItem('smartflex-physio-profile')
                      return saved ? { ...defaultProfile, ...JSON.parse(saved) } : defaultProfile
                    } catch {
                      return defaultProfile
                    }
                  })
                  setEditing(false)
                }}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          )}
        </article>
      </form>

      <article className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <h2 className="text-lg font-bold text-slate-900">
          Professional Account Information
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Professional registration details and qualifications should be
          verified by the platform administrator before being treated as
          verified credentials.
        </p>
        <span className="mt-4 inline-flex rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
          Verification requires administrator review
        </span>
      </article>

      <p className="mt-6 text-center text-xs text-slate-400">
        SmartFlex · Physiotherapist Professional Portal
      </p>
    </section>
  )
}

function ProfileField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  editing,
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
        disabled={!editing}
        required={required}
        min={type === 'number' ? 0 : undefined}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-75"
      />
    </div>
  )
}

function SummaryCard({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-2 break-words text-sm font-bold text-slate-900">
        {value || 'Not provided'}
      </p>
    </div>
  )
}

export default PhysiotherapistProfile
