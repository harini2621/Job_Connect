import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { User, Mail, Briefcase, Building2, Edit2, Save, X, Calendar } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import LoadingSpinner from '../../components/LoadingSpinner'
import Toast from '../../components/Toast'

export default function RecruiterProfile() {
  const { user, login, token } = useAuth()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    api.get('/recruiter/profile')
      .then(res => { setProfile(res.data.profile); setForm({ name: res.data.profile?.name || '' }) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await api.patch('/recruiter/profile', { name: form.name })
      setProfile(res.data.profile)
      login({ ...user, name: res.data.profile.name }, token)
      setToast({ message: res.data.message || 'Profile updated', type: 'success' })
      setEditing(false)
    } catch { setToast({ message: 'Failed to update profile', type: 'error' }) }
    finally { setSaving(false) }
  }

  if (loading) return <LoadingSpinner fullPage />

  const memberSince = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
    : '—'

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: 4 }}>Company Profile</h1>
        <p style={{ color: 'var(--text-muted)' }}>Your recruiter account details</p>
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'start' }} className="profile-grid">

        {/* LEFT CARD — Edit Form */}
        <motion.div initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45 }}
          style={{ background: '#fff', borderRadius: 20, border: '1px solid #e5e7eb', boxShadow: '0 4px 24px rgba(0,0,0,0.06)' }}>

          {/* Header strip */}
          <div style={{ background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)', padding: '28px 28px 20px', position: 'relative', overflow: 'hidden', borderRadius: '20px 20px 0 0' }}>
            <div style={{ position: 'absolute', top: -30, right: -30, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,215,0,0.08)' }} />
            <div style={{ position: 'absolute', bottom: -20, left: -20, width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,215,0,0.05)' }} />
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.78rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Recruiter</p>
            <h2 style={{ color: '#fff', fontWeight: 900, fontSize: '1.3rem', marginTop: 4, marginBottom: 20 }}>{profile?.name}</h2>
            {/* Avatar inside header at bottom */}
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'linear-gradient(135deg, #FFD700, #FFA500)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1a1a1a', fontWeight: 900, fontSize: '1.4rem', lineHeight: 1, border: '3px solid rgba(255,255,255,0.15)', boxShadow: '0 4px 12px rgba(255,215,0,0.4)' }}>
              {profile?.name?.[0]?.toUpperCase()}
            </div>
          </div>

          <div style={{ padding: '0 28px 28px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { icon: User, label: 'Company Name', field: 'name', value: profile?.name, editable: true },
              { icon: Mail, label: 'Email', field: 'email', value: profile?.email },
              { icon: Briefcase, label: 'Role', field: 'role', value: profile?.role },
            ].map(({ icon: Icon, label, field, value, editable }) => (
              <div key={field} style={{ borderBottom: '1px solid #f3f4f6', paddingBottom: 14 }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  <Icon size={13} /> {label}
                </label>
                <AnimatePresence mode="wait">
                  {editing && editable ? (
                    <motion.input key="input" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                      className="form-control" style={{ fontSize: '0.88rem' }}
                      value={form[field] || ''} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))} />
                  ) : (
                    <motion.p key="text" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                      style={{ fontSize: '0.9rem', color: value ? '#1a1a1a' : '#ccc', fontWeight: 600 }}>
                      {value || '—'}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            ))}

            <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
              {editing ? (
                <>
                  <motion.button whileTap={{ scale: 0.97 }} whileHover={{ scale: 1.02 }} onClick={handleSave} disabled={saving}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 18px', borderRadius: 10, background: '#FFD700', color: '#1a1a1a', fontWeight: 700, fontSize: '0.85rem', border: 'none', cursor: 'pointer', boxShadow: '0 4px 14px rgba(255,215,0,0.35)' }}>
                    <Save size={14} /> {saving ? 'Saving...' : 'Save Changes'}
                  </motion.button>
                  <motion.button whileTap={{ scale: 0.97 }} onClick={() => setEditing(false)}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 14px', borderRadius: 10, background: '#f5f5f5', color: '#666', fontWeight: 700, fontSize: '0.85rem', border: '1px solid #e5e7eb', cursor: 'pointer' }}>
                    <X size={14} /> Cancel
                  </motion.button>
                </>
              ) : (
                <motion.button whileTap={{ scale: 0.97 }} whileHover={{ scale: 1.02 }} onClick={() => setEditing(true)}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 18px', borderRadius: 10, background: '#1a1a1a', color: '#FFD700', fontWeight: 700, fontSize: '0.85rem', border: 'none', cursor: 'pointer' }}>
                  <Edit2 size={14} /> Edit Profile
                </motion.button>
              )}
            </div>
          </div>
        </motion.div>

        {/* RIGHT CARD — Dark glass identity card */}
        <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45, delay: 0.1 }}
          style={{ borderRadius: 20, overflow: 'hidden', position: 'relative', background: 'linear-gradient(145deg, #0f0f0f 0%, #1a1a2e 60%, #16213e 100%)', boxShadow: '0 20px 60px rgba(0,0,0,0.35)', border: '1px solid rgba(255,215,0,0.12)', minHeight: 380 }}>

          {/* Background blobs */}
          <motion.div animate={{ scale: [1, 1.15, 1], x: [0, 20, 0] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            style={{ position: 'absolute', top: -60, right: -60, width: 220, height: 220, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,215,0,0.14) 0%, transparent 70%)', filter: 'blur(30px)', pointerEvents: 'none' }} />
          <motion.div animate={{ scale: [1, 1.1, 1], y: [0, -15, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
            style={{ position: 'absolute', bottom: -40, left: -40, width: 180, height: 180, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,165,0,0.1) 0%, transparent 70%)', filter: 'blur(25px)', pointerEvents: 'none' }} />

          {/* Grid lines */}
          <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,215,0,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,215,0,0.03) 1px, transparent 1px)', backgroundSize: '40px 40px', pointerEvents: 'none' }} />

          <div style={{ position: 'relative', zIndex: 1, padding: 28 }}>
            {/* Top label */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'rgba(255,215,0,0.6)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>Recruiter Card</span>
              <div style={{ width: 28, height: 28, borderRadius: 7, background: 'linear-gradient(135deg, #FFD700, #FFA500)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Building2 size={14} color="#1a1a1a" />
              </div>
            </div>

            {/* Avatar + name */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
              <div style={{ width: 64, height: 64, borderRadius: 16, background: 'linear-gradient(135deg, #FFD700, #FFA500)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1a1a1a', fontWeight: 900, fontSize: '1.6rem', flexShrink: 0, boxShadow: '0 8px 24px rgba(255,215,0,0.35)' }}>
                {profile?.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <h3 style={{ color: '#fff', fontWeight: 900, fontSize: '1.15rem', marginBottom: 4 }}>{profile?.name}</h3>
                <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.8rem' }}>{profile?.email}</p>
                <span style={{ display: 'inline-block', marginTop: 6, padding: '2px 10px', borderRadius: 50, background: 'rgba(255,215,0,0.12)', border: '1px solid rgba(255,215,0,0.3)', color: '#FFD700', fontSize: '0.72rem', fontWeight: 700 }}>Recruiter</span>
              </div>
            </div>

            {/* Divider */}
            <div style={{ height: 1, background: 'linear-gradient(90deg, rgba(255,215,0,0.3), transparent)', marginBottom: 24 }} />

            {/* Info rows */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 24 }}>
              {[
                { icon: Mail, label: 'Email', value: profile?.email },
                { icon: Briefcase, label: 'Role', value: profile?.role },
                { icon: Calendar, label: 'Member Since', value: memberSince },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(255,215,0,0.1)', border: '1px solid rgba(255,215,0,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon size={14} color="#FFD700" />
                  </div>
                  <div>
                    <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>{label}</p>
                    <p style={{ color: '#fff', fontSize: '0.88rem', fontWeight: 600 }}>{value || '—'}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom tag */}
            <div style={{ padding: '12px 16px', borderRadius: 12, background: 'rgba(255,215,0,0.07)', border: '1px solid rgba(255,215,0,0.12)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#4ade80', boxShadow: '0 0 8px rgba(74,222,128,0.6)' }} />
              <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', fontWeight: 500 }}>Active recruiter account</span>
            </div>
          </div>
        </motion.div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .profile-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}
