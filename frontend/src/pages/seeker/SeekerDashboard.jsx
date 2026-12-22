
import { useEffect, useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Briefcase, BookmarkCheck, FileText, Eye, ArrowRight, IndianRupee, MapPin, Sparkles, CheckCircle2, XCircle, Upload } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import StatCard from '../../components/StatCard'
import LoadingSpinner from '../../components/LoadingSpinner'
import Toast from '../../components/Toast'

function MatchBadge({ percent }) {
  const bg = percent >= 75 ? '#dcfce7' : percent >= 40 ? '#fffbea' : '#f5f5f5'
  const color = percent >= 75 ? '#15803d' : percent >= 40 ? '#92400e' : '#6b7280'
  const border = percent >= 75 ? '#86efac' : percent >= 40 ? '#FFD700' : '#e5e7eb'
  return (
    <span style={{ background: bg, color, border: `1px solid ${border}`, padding: '2px 10px', borderRadius: 50, fontSize: '0.75rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
      {percent}% match
    </span>
  )
}

function ApplyModal({ job, onClose, onSuccess }) {
  const [file, setFile] = useState(null)
  const [applying, setApplying] = useState(false)
  const [toast, setToast] = useState(null)
  const fileRef = useRef()

  const handleApply = async () => {
    if (!file) return setToast({ message: 'Please select your resume (PDF)', type: 'error' })
    setApplying(true)
    try {
      const fd = new FormData()
      fd.append('resume', file)
      const res = await api.post(`/seeker/apply/${job._id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      if (res.data.message.includes('successfully')) {
        onSuccess(job._id)
        onClose()
      } else {
        setToast({ message: res.data.message, type: 'error' })
      }
    } catch { setToast({ message: 'Failed to submit application', type: 'error' }) }
    finally { setApplying(false) }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}
      onClick={onClose}>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.2 }}
        onClick={e => e.stopPropagation()}
        style={{ background: '#fff', borderRadius: 16, padding: 28, width: '100%', maxWidth: 380, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
        <h3 style={{ fontWeight: 800, fontSize: '1rem', marginBottom: 4 }}>Apply for {job.title}</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginBottom: 20 }}>{job.company}</p>
        <div onClick={() => fileRef.current.click()}
          style={{ border: `2px dashed ${file ? '#FFD700' : '#e5e7eb'}`, borderRadius: 10, padding: '20px', textAlign: 'center', cursor: 'pointer', background: file ? '#fffbea' : '#fafafa', marginBottom: 16 }}>
          <Upload size={20} style={{ color: file ? '#1a1a1a' : '#aaa', margin: '0 auto 8px' }} />
          <p style={{ fontSize: '0.82rem', color: file ? '#1a1a1a' : '#aaa', fontWeight: file ? 700 : 400 }}>
            {file ? file.name : 'Upload Resume (PDF)'}
          </p>
          <input ref={fileRef} type="file" accept=".pdf" style={{ display: 'none' }} onChange={e => setFile(e.target.files[0])} />
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <motion.button whileTap={{ scale: 0.97 }} onClick={handleApply} disabled={applying}
            style={{ flex: 1, padding: '10px', borderRadius: 10, background: '#FFD700', color: '#1a1a1a', fontWeight: 700, fontSize: '0.88rem', border: 'none', cursor: applying ? 'not-allowed' : 'pointer' }}>
            {applying ? 'Submitting...' : 'Submit Application'}
          </motion.button>
          <button onClick={onClose}
            style={{ padding: '10px 16px', borderRadius: 10, background: '#f5f5f5', border: '1px solid #e5e7eb', color: '#666', fontWeight: 600, fontSize: '0.88rem', cursor: 'pointer' }}>
            Cancel
          </button>
        </div>
      </motion.div>
    </div>
  )
}

export default function SeekerDashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [recs, setRecs] = useState([])
  const [recsLoading, setRecsLoading] = useState(true)
  const [recsError, setRecsError] = useState(false)
  const [matchSource, setMatchSource] = useState('profile')
  const [appliedIds, setAppliedIds] = useState(new Set())
  const [applyModal, setApplyModal] = useState(null)

  const fetchRecs = () => {
    setRecsLoading(true)
    setRecsError(false)
    api.get('/seeker/recommendations')
      .then(res => { setRecs(res.data.recommendations || []); setMatchSource(res.data.matchSource || 'profile') })
      .catch(() => setRecsError(true))
      .finally(() => setRecsLoading(false))
  }

  useEffect(() => {
    api.get(`/seeker/dashboard/${user.email}`)
      .then(res => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [user.email])

  useEffect(() => { fetchRecs() }, [])

  if (loading) return <LoadingSpinner fullPage />

  // Deduplicate recs against recentJobs already shown
  const recentJobIds = new Set((data?.recentJobs || []).map(j => j._id))
  const uniqueRecs = recs.filter(r => !recentJobIds.has(r.job._id)).slice(0, 5)

  return (
    <div>
      {applyModal && (
        <ApplyModal
          job={applyModal}
          onClose={() => setApplyModal(null)}
          onSuccess={(id) => { setAppliedIds(prev => new Set([...prev, id])); fetchRecs() }}
        />
      )}

      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: 4 }}>
          Welcome, {data?.profile?.name || user.name}! 👋
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>Here's what's happening with your job search</p>
      </motion.div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 28 }}>
        <StatCard icon={<FileText size={20} />} label="Applied Jobs" value={data?.totalApplications ?? 0} index={0} />
        <StatCard icon={<BookmarkCheck size={20} />} label="Saved Jobs" value={data?.totalSavedJobs ?? 0} index={1} />
        <StatCard
          icon={<Eye size={20} />}
          label="Profile Views"
          value={data?.profileViews ?? 0}
          index={2}
        />
        <StatCard icon={<Briefcase size={20} />} label="Total Jobs" value={data?.totalJobs ?? '250+'} index={3} />
      </div>

      {/* ── Smart Recommendations ── */}
      <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={18} color="#FFD700" />
            <h2 style={{ fontWeight: 700, fontSize: '1rem' }}>Recommended Jobs For You</h2>
            <span style={{
              padding: '2px 10px', borderRadius: 50, fontSize: '0.72rem', fontWeight: 700,
              background: matchSource === 'resume' ? '#dbeafe' : '#f5f5f5',
              color: matchSource === 'resume' ? '#1d4ed8' : '#6b7280',
              border: `1px solid ${matchSource === 'resume' ? '#93c5fd' : '#e5e7eb'}`
            }}>
              {matchSource === 'resume' ? '📄 Resume Match' : '👤 Profile Match'}
            </span>
          </div>
          <Link to="/seeker/jobs" style={{ color: '#1a1a1a', fontSize: '0.82rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
            View All <ArrowRight size={13} />
          </Link>
        </div>

        {recsLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '24px 0' }}>
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
              style={{ width: 24, height: 24, border: '3px solid #FFD700', borderTopColor: 'transparent', borderRadius: '50%' }} />
          </div>
        ) : recsError ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', textAlign: 'center', padding: '16px 0' }}>Failed to load recommendations.</p>
        ) : uniqueRecs.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', textAlign: 'center', padding: '16px 0' }}>
            No recommendations yet. Update your profile skills to get matched!
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {uniqueRecs.map(({ job, matchPercent, matchedSkills, missingSkills }, i) => (
              <motion.div key={job._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }}
                style={{ padding: '14px', borderRadius: 10, background: '#f9f9f9', border: '1px solid #eee' }}>
                {/* Top row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 38, height: 38, borderRadius: 9, background: '#FFD700', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem', color: '#1a1a1a', flexShrink: 0 }}>
                      {job.company?.[0]}
                    </div>
                    <div>
                      <p style={{ fontWeight: 700, fontSize: '0.88rem' }}>{job.title}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{job.company}</p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 2 }}>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 3 }}>
                          <MapPin size={10} />{job.location}
                        </span>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 3 }}>
                          <IndianRupee size={10} />{job.salary}
                        </span>
                      </div>
                    </div>
                  </div>
                  <MatchBadge percent={matchPercent} />
                </div>

                {/* Skills row */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                  {matchedSkills.map((s, idx) => (
                    <span key={idx} style={{ display: 'flex', alignItems: 'center', gap: 3, padding: '2px 8px', borderRadius: 50, background: '#dcfce7', border: '1px solid #86efac', color: '#15803d', fontSize: '0.72rem', fontWeight: 600 }}>
                      <CheckCircle2 size={10} />{s}
                    </span>
                  ))}
                  {missingSkills.map((s, idx) => (
                    <span key={idx} style={{ display: 'flex', alignItems: 'center', gap: 3, padding: '2px 8px', borderRadius: 50, background: '#fee2e2', border: '1px solid #fca5a5', color: '#991b1b', fontSize: '0.72rem', fontWeight: 600 }}>
                      <XCircle size={10} />{s}
                    </span>
                  ))}
                </div>

                {/* Action buttons */}
                <div style={{ display: 'flex', gap: 8 }}>
                  <Link to={`/seeker/jobs/${job._id}`}
                    style={{ padding: '6px 14px', borderRadius: 8, background: '#1a1a1a', color: '#fff', fontWeight: 600, fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                    View Details
                  </Link>
                  {appliedIds.has(job._id) ? (
                    <span style={{ padding: '6px 14px', borderRadius: 8, background: '#dcfce7', color: '#15803d', fontWeight: 600, fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <CheckCircle2 size={12} /> Applied
                    </span>
                  ) : (
                    <motion.button whileTap={{ scale: 0.97 }} onClick={() => setApplyModal(job)}
                      style={{ padding: '6px 14px', borderRadius: 8, background: '#FFD700', color: '#1a1a1a', fontWeight: 700, fontSize: '0.78rem', border: 'none', cursor: 'pointer' }}>
                      Apply Now
                    </motion.button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* ── Existing 2-col section ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }} className="dash-two-col">
        {/* Recent Jobs */}
        <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontWeight: 700, fontSize: '1rem' }}>Recent Jobs</h2>
            <Link to="/seeker/jobs" style={{ color: '#1a1a1a', fontSize: '0.82rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
              View All <ArrowRight size={13} />
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {data?.recentJobs?.length > 0 ? data.recentJobs.slice(0, 3).map((job, i) => (
              <motion.div key={job._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 * i }}
                style={{ padding: '12px', borderRadius: 10, background: '#f9f9f9', border: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 8, background: '#FFD700', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.75rem', color: '#1a1a1a', flexShrink: 0 }}>
                    {job.company?.[0]}
                  </div>
                  <div>
                    <p style={{ fontWeight: 700, fontSize: '0.85rem' }}>{job.title}</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{job.company}</p>
                    <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 3 }}>
                      <IndianRupee size={10} />{job.salary}
                    </p>
                  </div>
                </div>
                <Link to={`/seeker/jobs/${job._id}`} className="btn btn-primary btn-sm">Apply Now</Link>
              </motion.div>
            )) : <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No jobs available yet.</p>}
          </div>
        </motion.div>

        {/* Saved Jobs */}
        <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontWeight: 700, fontSize: '1rem' }}>Saved Jobs</h2>
            <Link to="/seeker/saved-jobs" style={{ color: '#1a1a1a', fontSize: '0.82rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
              View All <ArrowRight size={13} />
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {data?.savedJobs?.length > 0 ? data.savedJobs.slice(0, 3).map((saved, i) => (
              <motion.div key={saved._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 * i }}
                style={{ padding: '12px', borderRadius: 10, background: '#f9f9f9', border: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 8, background: '#1a1a1a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.75rem', color: '#FFD700', flexShrink: 0 }}>
                    {saved.jobId?.company?.[0]}
                  </div>
                  <div>
                    <p style={{ fontWeight: 700, fontSize: '0.85rem' }}>{saved.jobId?.title}</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{saved.jobId?.company}</p>
                    <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 3 }}>
                      <IndianRupee size={10} />{saved.jobId?.salary}
                    </p>
                  </div>
                </div>
                <Link to={`/seeker/jobs/${saved.jobId?._id}`} className="btn btn-sm" style={{ background: '#f5f5f5', border: '1px solid #e5e7eb', color: '#1a1a1a', fontWeight: 700 }}>View Job</Link>
              </motion.div>
            )) : <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No saved jobs yet.</p>}
          </div>
        </motion.div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .dash-two-col { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}
