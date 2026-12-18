import React from 'react'
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, User, FileText, CheckCircle, XCircle, Clock } from 'lucide-react'
import api from '../../services/api'
import LoadingSpinner from '../../components/LoadingSpinner'
import Toast from '../../components/Toast'

const statusStyle = {
  Applied: { background: '#dbeafe', color: '#1d4ed8' },
  Shortlisted: { background: '#d1fae5', color: '#065f46' },
  Rejected: { background: '#fee2e2', color: '#991b1b' },
}

export default function ViewApplicants() {
  const { jobId } = useParams()
  const navigate = useNavigate()
  const [applicants, setApplicants] = useState([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState(null)
  const [filter, setFilter] = useState('All')
  const [detail, setDetail] = useState(null)

  useEffect(() => {
    api.get(`/recruiter/applicants/${jobId}`)
      .then(res => setApplicants(res.data.applicants || []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [jobId])

  const handleStatus = async (appId, status) => {
    try {
      const res = await api.patch(`/recruiter/application/${appId}/status`, { status })
      setToast({ message: res.data.message, type: 'success' })
      setApplicants(a => a.map(ap => ap._id === appId ? { ...ap, status } : ap))
    } catch { setToast({ message: 'Failed to update status', type: 'error' }) }
  }

  const viewDetail = async (appId) => {
    try {
      const res = await api.get(`/recruiter/applicant/${appId}`)
      setDetail(detail?.application?._id === appId ? null : res.data)
    } catch { setToast({ message: 'Failed to load details', type: 'error' }) }
  }

  const filtered = filter === 'All' ? applicants : applicants.filter(a => a.status === filter)

  if (loading) return <LoadingSpinner fullPage />

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <motion.button onClick={() => navigate(-1)} className="btn btn-sm" style={{ marginBottom: 20, background: '#f5f5f5', border: '1px solid #e5e7eb', color: '#1a1a1a' }} whileTap={{ scale: 0.96 }}>
        <ArrowLeft size={14} /> Back to Jobs
      </motion.button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: 4 }}>Applicants</h1>
          <p style={{ color: 'var(--text-muted)' }}>{applicants.length} total applicant{applicants.length !== 1 ? 's' : ''}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {['All', 'Applied', 'Shortlisted', 'Rejected'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              style={{
                padding: '6px 14px', borderRadius: 50, fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer',
                background: filter === f ? '#FFD700' : '#f5f5f5',
                color: filter === f ? '#1a1a1a' : '#6b7280',
                border: filter === f ? '2px solid #FFD700' : '2px solid #e5e7eb',
              }}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <User size={48} style={{ color: '#e5e7eb', margin: '0 auto 16px' }} />
          <h3 style={{ fontWeight: 700 }}>No applicants {filter !== 'All' ? `with status "${filter}"` : 'yet'}</h3>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f9f9f9', borderBottom: '1px solid #e5e7eb' }}>
                {['Name', 'Email', 'Applied On', 'Status', 'Action'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '0.8rem', fontWeight: 700, color: '#6b7280' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((app, i) => (
                <React.Fragment key={app._id}>
                  <motion.tr key={app._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                    style={{ borderBottom: '1px solid #f0f0f0' }}>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#FFD700', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem', color: '#1a1a1a', flexShrink: 0 }}>
                          {app.email?.[0]?.toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{app.email?.split('@')[0]}</span>
                      </div>
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>{app.email}</td>
                    <td style={{ padding: '14px 16px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>{new Date(app.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                    <td style={{ padding: '14px 16px' }}>
                      <span style={{ ...(statusStyle[app.status] || statusStyle.Applied), padding: '3px 12px', borderRadius: 50, fontSize: '0.75rem', fontWeight: 700 }}>
                        {app.status}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <motion.button whileTap={{ scale: 0.95 }} className="btn btn-sm"
                          onClick={() => handleStatus(app._id, 'Shortlisted')}
                          style={{ background: '#d1fae5', color: '#065f46', border: 'none', fontWeight: 700 }}>
                          Shortlist
                        </motion.button>
                        <motion.button whileTap={{ scale: 0.95 }} className="btn btn-sm"
                          onClick={() => handleStatus(app._id, 'Rejected')}
                          style={{ background: '#fee2e2', color: '#991b1b', border: 'none', fontWeight: 700 }}>
                          Reject
                        </motion.button>
                        <motion.button whileTap={{ scale: 0.95 }} className="btn btn-sm"
                          onClick={() => viewDetail(app._id)}
                          style={{ background: '#f5f5f5', border: '1px solid #e5e7eb', color: '#1a1a1a', fontWeight: 700 }}>
                          View
                        </motion.button>
                      </div>
                    </td>
                  </motion.tr>

                  <AnimatePresence>
                    {detail && detail.application?._id === app._id && (
                      <motion.tr key={`detail-${app._id}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <td colSpan={5} style={{ padding: '16px', background: '#fffbea', borderBottom: '1px solid #f0f0f0' }}>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
                            {[
                              { label: 'Name', value: detail.applicant?.name },
                              { label: 'Email', value: detail.applicant?.email },
                              { label: 'Education', value: detail.applicant?.education },
                              { label: 'Experience', value: detail.applicant?.experience },
                              { label: 'Skills', value: detail.applicant?.skills?.join(', ') },
                            ].map(({ label, value }) => (
                              <div key={label} style={{ background: '#fff', padding: '10px 14px', borderRadius: 10, border: '1px solid #e5e7eb' }}>
                                <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, marginBottom: 3 }}>{label}</p>
                                <p style={{ fontSize: '0.85rem', fontWeight: 600 }}>{value || '—'}</p>
                              </div>
                            ))}
                          </div>
                          <button onClick={() => setDetail(null)} style={{ marginTop: 10, background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.82rem', cursor: 'pointer' }}>Close</button>
                        </td>
                      </motion.tr>
                    )}
                  </AnimatePresence>
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
