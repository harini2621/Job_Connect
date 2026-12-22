import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FileText, Trash2, Download, Info, CheckCircle, XCircle } from 'lucide-react'

// Status messages and icons
const statusMessages = {
  Applied: {
    text: "Your application has been submitted successfully. Waiting for recruiter review.",
    icon: <Info size={14} />,
    color: '#1d4ed8',
    bg: '#eff6ff'
  },
  Shortlisted: {
    text: "Congratulations! Your application has been shortlisted. The recruiter may contact you regarding the next interview or selection round. Please check your updates regularly.",
    icon: <CheckCircle size={14} />,
    color: '#065f46',
    bg: '#ecfdf5'
  },
  Rejected: {
    text: "Thank you for your interest. Unfortunately, your application was not selected for this position. Don't lose hope! Keep exploring other opportunities on JobConnect.",
    icon: <XCircle size={14} />,
    color: '#991b1b',
    bg: '#fef2f2'
  }
}
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import LoadingSpinner from '../../components/LoadingSpinner'
import Toast from '../../components/Toast'

const statusStyle = {
  Applied:     { background: '#dbeafe', color: '#1d4ed8' },
  Shortlisted: { background: '#d1fae5', color: '#065f46' },
  Rejected:    { background: '#fee2e2', color: '#991b1b' },
  Interview:   { background: '#fef3c7', color: '#92400e' },
  Offer:       { background: '#d1fae5', color: '#065f46' },
}

function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}
      onClick={onCancel}>
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.18 }}
        onClick={e => e.stopPropagation()}
        style={{ background: '#fff', borderRadius: 16, padding: 28, width: '100%', maxWidth: 360, boxShadow: '0 20px 60px rgba(0,0,0,0.25)' }}>
        <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#fee2e2', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
          <Trash2 size={22} color="#ef4444" />
        </div>
        <h3 style={{ fontWeight: 800, fontSize: '1rem', textAlign: 'center', marginBottom: 8 }}>Withdraw Application?</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', marginBottom: 24 }}>{message}</p>
        <div style={{ display: 'flex', gap: 10 }}>
          <motion.button whileTap={{ scale: 0.97 }} onClick={onConfirm}
            style={{ flex: 1, padding: '10px', borderRadius: 10, background: '#ef4444', color: '#fff', fontWeight: 700, fontSize: '0.88rem', border: 'none', cursor: 'pointer' }}>
            Yes, Withdraw
          </motion.button>
          <button onClick={onCancel}
            style={{ flex: 1, padding: '10px', borderRadius: 10, background: '#f5f5f5', border: '1px solid #e5e7eb', color: '#666', fontWeight: 600, fontSize: '0.88rem', cursor: 'pointer' }}>
            Cancel
          </button>
        </div>
      </motion.div>
    </div>
  )
}

export default function MyApplications() {
  const { user } = useAuth()
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('All')
  const [toast, setToast] = useState(null)
  const [confirmId, setConfirmId] = useState(null)
  const [withdrawing, setWithdrawing] = useState(false)

  useEffect(() => {
    api.get(`/seeker/applications/${user.email}`)
      .then(res => setApps(res.data.applications || []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [user.email])

  const handleWithdraw = async () => {
    if (!confirmId) return
    setWithdrawing(true)
    try {
      const res = await api.delete(`/seeker/applications/${confirmId}`)
      setToast({ message: res.data.message, type: 'success' })
      setApps(a => a.filter(app => app._id !== confirmId))
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Failed to withdraw', type: 'error' })
    } finally {
      setWithdrawing(false)
      setConfirmId(null)
    }
  }

  const filters = ['All', 'Applied', 'Shortlisted', 'Interview', 'Offer', 'Rejected']
  const filtered = filter === 'All' ? apps : apps.filter(a => a.status === filter)

  if (loading) return <LoadingSpinner fullPage />

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      {confirmId && (
        <ConfirmDialog
          message="This will permanently remove your application. This action cannot be undone."
          onConfirm={handleWithdraw}
          onCancel={() => !withdrawing && setConfirmId(null)}
        />
      )}

      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: 4 }}>My Applications</h1>
        <p style={{ color: 'var(--text-muted)' }}>Track the status of your job applications</p>
      </motion.div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {filters.map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{
              padding: '6px 14px', borderRadius: 50, fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer',
              background: filter === f ? '#FFD700' : '#f5f5f5',
              color: filter === f ? '#1a1a1a' : '#6b7280',
              border: filter === f ? '2px solid #FFD700' : '2px solid #e5e7eb',
            }}>
            {f} ({f === 'All' ? apps.length : apps.filter(a => a.status === f).length})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', padding: '60px 0' }}>
          <FileText size={48} style={{ color: '#e5e7eb', margin: '0 auto 16px' }} />
          <h3 style={{ fontWeight: 700, marginBottom: 8 }}>No applications yet</h3>
          <p style={{ color: 'var(--text-muted)' }}>Start applying to jobs to see them here.</p>
        </motion.div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map((app, i) => (
            <motion.div key={app._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', flexWrap: 'wrap' }}>
                {/* Company avatar */}
                <div style={{ width: 40, height: 40, borderRadius: 10, background: '#FFD700', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '0.9rem', color: '#1a1a1a', flexShrink: 0 }}>
                  {app.jobId?.company?.[0]?.toUpperCase() || '?'}
                </div>

                {/* Job info */}
                <div style={{ flex: 1, minWidth: 140 }}>
                  <p style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 2 }}>{app.jobId?.title || 'Job'}</p>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{app.jobId?.company}</p>
                </div>

                {/* Date */}
                <div style={{ minWidth: 80 }} className="app-date-col">
                  <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Applied</p>
                  <p style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                    {new Date(app.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </p>
                </div>

                {/* Status */}
                <span style={{ ...(statusStyle[app.status] || statusStyle.Applied), padding: '3px 12px', borderRadius: 50, fontSize: '0.75rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
                  {app.status}
                </span>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {app.resume && (
                    <a href={`${import.meta.env.VITE_API_BASE_URL}/uploads/${app.resume}`} target="_blank" rel="noreferrer"
                      className="btn btn-sm"
                      style={{ background: '#f5f5f5', border: '1px solid #e5e7eb', color: '#1a1a1a', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Download size={12} /> Resume
                    </a>
                  )}
                  {app.status === 'Applied' && (
                    <motion.button whileTap={{ scale: 0.95 }} className="btn btn-sm"
                      onClick={() => setConfirmId(app._id)}
                      style={{ background: '#fee2e2', border: '1px solid #fca5a5', color: '#991b1b', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Trash2 size={12} /> Withdraw
                    </motion.button>
                  )}
                </div>
              </div>

              {/* Status Message Section */}
              {statusMessages[app.status] && (
                <div style={{
                  padding: '10px 16px',
                  background: statusMessages[app.status].bg,
                  borderTop: '1px solid rgba(0,0,0,0.05)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 8
                }}>
                  <span style={{ color: statusMessages[app.status].color, marginTop: 2 }}>
                    {statusMessages[app.status].icon}
                  </span>
                  <p style={{
                    fontSize: '0.78rem',
                    lineHeight: 1.4,
                    color: statusMessages[app.status].color,
                    fontWeight: 500,
                    margin: 0
                  }}>
                    {statusMessages[app.status].text}
                  </p>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      <style>{`
        @media (max-width: 600px) {
          .app-date-col { display: none; }
        }
      `}</style>
    </div>
  )
}
