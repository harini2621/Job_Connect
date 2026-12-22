import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MapPin, IndianRupee, Briefcase, Building2, BookmarkPlus, Upload, ArrowLeft, CheckCircle } from 'lucide-react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import LoadingSpinner from '../../components/LoadingSpinner'
import Toast from '../../components/Toast'

export default function JobDetails() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)
  const [saving, setSaving] = useState(false)
  const [file, setFile] = useState(null)
  const [toast, setToast] = useState(null)
  const [applied, setApplied] = useState(false)
  const fileRef = useRef()

  useEffect(() => {
    api.get('/seeker/jobs')
      .then(res => { const found = res.data.jobs?.find(j => j._id === id); setJob(found || null) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [id])

  const handleApply = async () => {
    if (!file) return setToast({ message: 'Please select your resume (PDF)', type: 'error' })
    setApplying(true)
    try {
      const fd = new FormData()
      fd.append('resume', file)
      const res = await api.post(`/seeker/apply/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      setToast({ message: res.data.message, type: res.data.message.includes('successfully') ? 'success' : 'error' })
      if (res.data.message.includes('successfully')) setApplied(true)
    } catch { setToast({ message: 'Failed to submit application', type: 'error' }) }
    finally { setApplying(false) }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await api.post(`/seeker/save-job/${id}`, { email: user.email })
      setToast({ message: res.data.message, type: res.data.message.includes('saved') ? 'success' : 'error' })
    } catch { setToast({ message: 'Failed to save job', type: 'error' }) }
    finally { setSaving(false) }
  }

  if (loading) return <LoadingSpinner fullPage />
  if (!job) return <div style={{ textAlign: 'center', padding: 60 }}><h3>Job not found</h3></div>

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <motion.button onClick={() => navigate(-1)} className="btn btn-sm" style={{ marginBottom: 20, background: '#f5f5f5', border: '1px solid #e5e7eb', color: '#1a1a1a' }} whileTap={{ scale: 0.96 }}>
        <ArrowLeft size={14} /> Back to Jobs
      </motion.button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20, alignItems: 'start' }} className="job-detail-grid">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="card" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 52, height: 52, borderRadius: 12, background: '#FFD700', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '1.1rem', color: '#1a1a1a', flexShrink: 0 }}>
                  {job.company?.[0]}
                </div>
                <div>
                  <h1 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 4 }}>{job.title}</h1>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{job.company}</p>
                </div>
              </div>
              <span style={{ background: '#fffbea', color: '#92400e', padding: '4px 14px', borderRadius: 50, fontSize: '0.8rem', fontWeight: 700, border: '1px solid #FFD700' }}>{job.jobType}</span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid #f0f0f0' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><MapPin size={14} />{job.location}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><IndianRupee size={14} />{job.salary}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Briefcase size={14} />{job.jobType}</span>
            </div>

            <h3 style={{ fontWeight: 700, marginBottom: 10 }}>Job Description</h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: 1.8, fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>{job.description}</p>

            {job.skills?.length > 0 && (
              <div style={{ marginTop: 20 }}>
                <h3 style={{ fontWeight: 700, marginBottom: 10 }}>Skills Required</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {job.skills.map((s, i) => (
                    <span key={i} style={{ background: '#f5f5f5', color: '#1a1a1a', padding: '4px 14px', borderRadius: 50, fontSize: '0.82rem', fontWeight: 600 }}>{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Apply Sidebar */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}>
          <div className="card" style={{ position: 'sticky', top: 24 }}>
            {applied ? (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <CheckCircle size={40} style={{ color: '#10b981', margin: '0 auto 12px' }} />
                <p style={{ fontWeight: 700, color: '#10b981' }}>Application Submitted!</p>
              </div>
            ) : (
              <>
                <motion.button whileTap={{ scale: 0.97 }} className="btn btn-primary w-full" onClick={handleApply}
                  disabled={applying} style={{ width: '100%', justifyContent: 'center', marginBottom: 10 }}>
                  {applying ? 'Submitting...' : 'Apply Now'}
                </motion.button>

                <div className="form-group" style={{ marginBottom: 10 }}>
                  <div onClick={() => fileRef.current.click()}
                    style={{ border: `2px dashed ${file ? '#FFD700' : '#e5e7eb'}`, borderRadius: 10, padding: '16px', textAlign: 'center', cursor: 'pointer', background: file ? '#fffbea' : '#fff' }}>
                    <Upload size={18} style={{ color: file ? '#1a1a1a' : '#aaa', margin: '0 auto 6px' }} />
                    <p style={{ fontSize: '0.8rem', color: file ? '#1a1a1a' : '#aaa', fontWeight: file ? 700 : 400 }}>
                      {file ? file.name : 'Upload Resume (PDF)'}
                    </p>
                    <input ref={fileRef} type="file" accept=".pdf" style={{ display: 'none' }} onChange={e => setFile(e.target.files[0])} />
                  </div>
                </div>
              </>
            )}

            <motion.button whileTap={{ scale: 0.97 }} onClick={handleSave} disabled={saving}
              style={{ width: '100%', justifyContent: 'center', display: 'flex', alignItems: 'center', gap: 8, padding: '10px', borderRadius: 50, border: '2px solid #e5e7eb', background: '#fff', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer' }}>
              <BookmarkPlus size={15} /> {saving ? 'Saving...' : 'Save Job'}
            </motion.button>
          </div>
        </motion.div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .job-detail-grid { grid-template-columns: 1fr !important; }
          .job-detail-grid > div:last-child > div { position: static !important; }
        }
      `}</style>
    </div>
  )
}
