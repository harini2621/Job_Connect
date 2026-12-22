import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { PlusCircle, Edit2, Trash2, Users } from 'lucide-react'
import api from '../../services/api'
import LoadingSpinner from '../../components/LoadingSpinner'
import Toast from '../../components/Toast'

export default function MyJobs() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState(null)
  const [editJob, setEditJob] = useState(null)
  const [editForm, setEditForm] = useState({})
  const [saving, setSaving] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/recruiter/jobs')
      .then(res => setJobs(res.data.jobs || []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this job?')) return
    try {
      await api.delete(`/recruiter/jobs/${id}`)
      setToast({ message: 'Job deleted successfully', type: 'success' })
      setJobs(j => j.filter(job => job._id !== id))
    } catch { setToast({ message: 'Failed to delete job', type: 'error' }) }
  }

  const openEdit = (job) => { setEditJob(job._id); setEditForm({ ...job, skills: job.skills?.join(', ') || '' }) }

  const handleUpdate = async () => {
    setSaving(true)
    try {
      const payload = { ...editForm, skills: editForm.skills.split(',').map(s => s.trim()).filter(Boolean) }
      const res = await api.put(`/recruiter/jobs/${editJob}`, payload)
      setToast({ message: res.data.message, type: 'success' })
      setJobs(j => j.map(job => job._id === editJob ? res.data.job : job))
      setEditJob(null)
    } catch { setToast({ message: 'Failed to update job', type: 'error' }) }
    finally { setSaving(false) }
  }

  if (loading) return <LoadingSpinner fullPage />

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: 4 }}>Manage Jobs</h1>
          <p style={{ color: 'var(--text-muted)' }}>View and manage your job postings</p>
        </div>
        <Link to="/recruiter/jobs/add" className="btn btn-primary"><PlusCircle size={15} /> Add Job</Link>
      </div>

      {jobs.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', padding: '60px 0' }}>
          <h3 style={{ fontWeight: 700, marginBottom: 8 }}>No jobs posted yet</h3>
          <Link to="/recruiter/jobs/add" className="btn btn-primary" style={{ marginTop: 8 }}>Post Your First Job</Link>
        </motion.div>
      ) : (
        <>
          <div className="card responsive-table-card" style={{ padding: 0, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f9f9f9', borderBottom: '1px solid #e5e7eb' }}>
                  {['Job Title', 'Posted On', 'Status', 'Action'].map(h => (
                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: '#6b7280' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {jobs.map((job, i) => (
                  <motion.tr key={job._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                    style={{ borderBottom: '1px solid #f0f0f0' }}>
                    <td style={{ padding: '14px 16px', fontWeight: 700, fontSize: '0.88rem' }}>{job.title}</td>
                    <td style={{ padding: '14px 16px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {new Date(job.createdAt || Date.now()).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span style={{ background: '#d1fae5', color: '#065f46', padding: '3px 12px', borderRadius: 50, fontSize: '0.75rem', fontWeight: 700 }}>Active</span>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <motion.button whileTap={{ scale: 0.95 }} className="btn btn-sm"
                          onClick={() => navigate(`/recruiter/applicants/${job._id}`)}
                          style={{ background: '#fffbea', border: '1px solid #FFD700', color: '#1a1a1a' }}>
                          <Users size={13} />
                        </motion.button>
                        <motion.button whileTap={{ scale: 0.95 }} className="btn btn-sm"
                          onClick={() => openEdit(job)}
                          style={{ background: '#f5f5f5', border: '1px solid #e5e7eb', color: '#1a1a1a' }}>
                          <Edit2 size={13} />
                        </motion.button>
                        <motion.button whileTap={{ scale: 0.95 }} className="btn btn-danger btn-sm" onClick={() => handleDelete(job._id)}>
                          <Trash2 size={13} />
                        </motion.button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Edit Modal */}
          <AnimatePresence>
            {editJob && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 24 }}>
                <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
                  className="card" style={{ width: '100%', maxWidth: 560, maxHeight: '90vh', overflow: 'auto' }}>
                  <h3 style={{ fontWeight: 800, marginBottom: 20 }}>Edit Job</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    {[['title', 'Job Title'], ['company', 'Company'], ['location', 'Location'], ['salary', 'Salary'], ['jobType', 'Job Type'], ['skills', 'Skills (comma separated)']].map(([f, l]) => (
                      <div key={f} className="form-group" style={{ marginBottom: 0, gridColumn: f === 'skills' ? 'span 2' : 'auto' }}>
                        <label style={{ fontSize: '0.8rem' }}>{l}</label>
                        <input className="form-control" value={editForm[f] || ''} onChange={e => setEditForm(p => ({ ...p, [f]: e.target.value }))} />
                      </div>
                    ))}
                    <div className="form-group" style={{ marginBottom: 0, gridColumn: 'span 2' }}>
                      <label style={{ fontSize: '0.8rem' }}>Description</label>
                      <textarea className="form-control" rows={3} value={editForm.description || ''} onChange={e => setEditForm(p => ({ ...p, description: e.target.value }))} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
                    <motion.button whileTap={{ scale: 0.96 }} className="btn btn-primary" onClick={handleUpdate} disabled={saving}>
                      {saving ? 'Saving...' : 'Save Changes'}
                    </motion.button>
                    <motion.button whileTap={{ scale: 0.96 }} className="btn btn-sm" onClick={() => setEditJob(null)}
                      style={{ background: '#f5f5f5', border: '1px solid #e5e7eb', color: '#1a1a1a' }}>Cancel</motion.button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}

      <style>{`
        @media (max-width: 640px) {
          .responsive-table-card table { font-size: 0.8rem; }
          .responsive-table-card th:nth-child(2),
          .responsive-table-card td:nth-child(2) { display: none; }
        }
      `}</style>
    </div>
  )
}
