import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { FileText } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import LoadingSpinner from '../../components/LoadingSpinner'

const statusStyle = {
  Applied: { background: '#dbeafe', color: '#1d4ed8' },
  Shortlisted: { background: '#d1fae5', color: '#065f46' },
  Rejected: { background: '#fee2e2', color: '#991b1b' },
  Interview: { background: '#fef3c7', color: '#92400e' },
  Offer: { background: '#d1fae5', color: '#065f46' },
}

export default function MyApplications() {
  const { user } = useAuth()
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    api.get(`/seeker/applications/${user.email}`)
      .then(res => setApps(res.data.applications || []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [user.email])

  const filters = ['All', 'Applied', 'Interview', 'Offer', 'Rejected']
  const filtered = filter === 'All' ? apps : apps.filter(a => a.status === filter)

  if (loading) return <LoadingSpinner fullPage />

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: 4 }}>My Applications</h1>
        <p style={{ color: 'var(--text-muted)' }}>Track the status of your job applications</p>
      </motion.div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {filters.map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{
              padding: '6px 16px', borderRadius: 50, fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer',
              background: filter === f ? '#FFD700' : '#f5f5f5',
              color: filter === f ? '#1a1a1a' : '#6b7280',
              border: filter === f ? '2px solid #FFD700' : '2px solid #e5e7eb',
            }}>
            {f} {f === 'All' ? `(${apps.length})` : `(${apps.filter(a => a.status === f).length})`}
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
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f9f9f9', borderBottom: '1px solid #e5e7eb' }}>
                {['Job Title', 'Company', 'Applied On', 'Status', 'Action'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: '#6b7280' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((app, i) => (
                <motion.tr key={app._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                  style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ padding: '14px 16px', fontWeight: 600, fontSize: '0.88rem' }}>{app.jobId?.title || 'Job'}</td>
                  <td style={{ padding: '14px 16px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{app.jobId?.company}</td>
                  <td style={{ padding: '14px 16px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>{new Date(app.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ ...(statusStyle[app.status] || statusStyle.Applied), padding: '3px 12px', borderRadius: 50, fontSize: '0.75rem', fontWeight: 700 }}>
                      {app.status}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <a href={`${import.meta.env.VITE_API_BASE_URL}/uploads/${app.resume}`} target="_blank" rel="noreferrer"
                      className="btn btn-sm" style={{ background: '#f5f5f5', border: '1px solid #e5e7eb', color: '#1a1a1a', fontWeight: 700 }}>
                      View
                    </a>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
