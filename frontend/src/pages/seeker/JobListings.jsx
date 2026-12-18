import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, Filter } from 'lucide-react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import JobCard from '../../components/JobCard'
import LoadingSpinner from '../../components/LoadingSpinner'
import Toast from '../../components/Toast'

export default function JobListings() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [toast, setToast] = useState(null)
  const { user } = useAuth()
  const [searchParams] = useSearchParams()

  const fetchJobs = useCallback(async (title = '') => {
    setLoading(true)
    try {
      const url = title ? `/seeker/jobs/${encodeURIComponent(title)}` : '/seeker/jobs'
      const res = await api.get(url)
      setJobs(res.data.jobs || [])
    } catch { setJobs([]) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => {
    const s = searchParams.get('search') || ''
    setQuery(s)
    fetchJobs(s)
  }, [searchParams, fetchJobs])

  const handleSearch = (e) => {
    e.preventDefault()
    fetchJobs(query.trim())
  }

  const handleSave = async (jobId) => {
    try {
      const res = await api.post(`/seeker/save-job/${jobId}`, { email: user.email })
      setToast({ message: res.data.message, type: res.data.message.includes('saved') ? 'success' : 'error' })
    } catch {
      setToast({ message: 'Failed to save job', type: 'error' })
    }
  }

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: 4 }}>Browse Jobs</h1>
        <p style={{ color: 'var(--text-muted)' }}>Find the perfect opportunity for you</p>
      </motion.div>

      {/* Search Bar */}
      <motion.form onSubmit={handleSearch} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        style={{ display: 'flex', gap: 12, marginBottom: 28, background: '#fff', padding: '8px 8px 8px 20px', borderRadius: 50, boxShadow: 'var(--shadow)', maxWidth: 560 }}>
        <Search size={18} style={{ color: 'var(--text-muted)', alignSelf: 'center', flexShrink: 0 }} />
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by job title..."
          style={{ flex: 1, border: 'none', background: 'none', fontSize: '0.95rem', color: 'var(--text)' }} />
        <motion.button whileTap={{ scale: 0.96 }} type="submit" className="btn btn-primary btn-sm">Search</motion.button>
        {query && <motion.button whileTap={{ scale: 0.96 }} type="button" className="btn btn-outline btn-sm" onClick={() => { setQuery(''); fetchJobs('') }}>Clear</motion.button>}
      </motion.form>

      {loading ? <LoadingSpinner /> : (
        <>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 20 }}>
            {jobs.length} job{jobs.length !== 1 ? 's' : ''} found
          </p>
          {jobs.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', padding: '60px 0' }}>
              <Filter size={48} style={{ color: 'var(--border)', margin: '0 auto 16px' }} />
              <h3 style={{ fontWeight: 700, marginBottom: 8 }}>No jobs found</h3>
              <p style={{ color: 'var(--text-muted)' }}>Try a different search term</p>
            </motion.div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
              {jobs.map((job, i) => (
                <JobCard key={job._id} job={job} onSave={handleSave} index={i} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
