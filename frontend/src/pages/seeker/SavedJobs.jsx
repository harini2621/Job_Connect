import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Bookmark, MapPin, DollarSign, Building2, Trash2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import LoadingSpinner from '../../components/LoadingSpinner'
import Toast from '../../components/Toast'

export default function SavedJobs() {
  const { user } = useAuth()
  const [saved, setSaved] = useState([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState(null)

  const fetchSaved = () => {
    api.get(`/seeker/saved-jobs/${user.email}`)
      .then(res => setSaved(res.data.savedJobs || []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchSaved() }, [user.email])

  const handleRemove = async (id) => {
    try {
      const res = await api.delete(`/seeker/saved-jobs/${id}`)
      setToast({ message: res.data.message, type: 'success' })
      setSaved(s => s.filter(j => j._id !== id))
    } catch {
      setToast({ message: 'Failed to remove saved job', type: 'error' })
    }
  }

  if (loading) return <LoadingSpinner fullPage />

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: 4 }}>Saved Jobs</h1>
        <p style={{ color: 'var(--text-muted)' }}>{saved.length} saved job{saved.length !== 1 ? 's' : ''}</p>
      </motion.div>

      {saved.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', padding: '60px 0' }}>
          <Bookmark size={48} style={{ color: 'var(--border)', margin: '0 auto 16px' }} />
          <h3 style={{ fontWeight: 700, marginBottom: 8 }}>No saved jobs</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>Save jobs you're interested in to review later.</p>
          <Link to="/seeker/jobs" className="btn btn-primary">Browse Jobs</Link>
        </motion.div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
          {saved.map((item, i) => {
            const job = item.jobId
            return (
              <motion.div key={item._id} className="card"
                initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                whileHover={{ y: -4 }}
                style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 4 }}>{job?.title}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--text-muted)', fontSize: '0.83rem' }}>
                      <Building2 size={13} />{job?.company}
                    </div>
                  </div>
                  <span className="badge badge-purple">{job?.jobType}</span>
                </div>
                <div style={{ display: 'flex', gap: 14, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={12} />{job?.location}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><DollarSign size={12} />{job?.salary}</span>
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                  <Link to={`/seeker/jobs/${job?._id}`} className="btn btn-primary btn-sm" style={{ flex: 1, justifyContent: 'center' }}>View & Apply</Link>
                  <motion.button whileTap={{ scale: 0.95 }} className="btn btn-danger btn-sm" onClick={() => handleRemove(item._id)}>
                    <Trash2 size={14} />
                  </motion.button>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
