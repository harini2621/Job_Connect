import React, { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, User, Download, ChevronDown, ChevronUp, CheckCircle2, XCircle } from 'lucide-react'
import api from '../../services/api'
import LoadingSpinner from '../../components/LoadingSpinner'
import Toast from '../../components/Toast'
import { ResumeMatchPanel } from './ViewApplicants'

// Simple MatchRing for the list view
function MatchBadge({ analysis }) {
  if (!analysis) return null;
  const { matchPercentage, status } = analysis;
  const color = matchPercentage >= 75 ? '#10b981' : matchPercentage >= 40 ? '#92400e' : '#ef4444';
  const bg = matchPercentage >= 75 ? '#dcfce7' : matchPercentage >= 40 ? '#fffbea' : '#fee2e2';
  
  return (
    <div style={{ minWidth: 70, textAlign: 'center' }}>
      <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: 2 }}>Match</p>
      <div style={{ 
        padding: '2px 8px', borderRadius: 50, fontSize: '0.75rem', fontWeight: 800, 
        background: bg, color: color, border: `1px solid ${color}33`,
        display: 'inline-block'
      }}>
        {matchPercentage}%
      </div>
    </div>
  );
}

const statusStyle = {
  Applied:     { background: '#dbeafe', color: '#1d4ed8' },
  Shortlisted: { background: '#d1fae5', color: '#065f46' },
  Rejected:    { background: '#fee2e2', color: '#991b1b' },
}

export default function AllApplicants() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const isRecent = searchParams.get('view') === 'recent'

  const [applicants, setApplicants] = useState([])
  const [loading, setLoading]       = useState(true)
  const [toast, setToast]           = useState(null)
  const [filter, setFilter]         = useState('All')
  const [expanded, setExpanded]     = useState(null)

  const apiUrl = isRecent
    ? '/recruiter/all-applicants?limit=recent'
    : '/recruiter/all-applicants'

  useEffect(() => {
    api.get(apiUrl)
      .then(res => setApplicants(res.data.applicants || []))
      .catch(() => setToast({ message: 'Failed to load applicants', type: 'error' }))
      .finally(() => setLoading(false))
  }, [apiUrl])

  const handleStatus = async (appId, status) => {
    try {
      const res = await api.patch(`/recruiter/application/${appId}/status`, { status })
      setToast({ message: res.data.message, type: 'success' })
      setApplicants(a => a.map(ap => ap._id === appId ? { ...ap, status } : ap))
    } catch { setToast({ message: 'Failed to update status', type: 'error' }) }
  }

  const filtered = filter === 'All' ? applicants : applicants.filter(a => a.status === filter)

  if (loading) return <LoadingSpinner fullPage />

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <motion.button onClick={() => navigate(-1)} className="btn btn-sm"
        style={{ marginBottom: 20, background: '#f5f5f5', border: '1px solid #e5e7eb', color: '#1a1a1a' }}
        whileTap={{ scale: 0.96 }}>
        <ArrowLeft size={14} /> Back
      </motion.button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: 4 }}>
            {isRecent ? 'Recent Applicants' : 'All Applicants'}
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>{filtered.length} applicant{filtered.length !== 1 ? 's' : ''}</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map((app, i) => (
            <motion.div key={app._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>

              {/* Main row */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', flexWrap: 'wrap' }}>
                {/* Avatar */}
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#FFD700', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.9rem', color: '#1a1a1a', flexShrink: 0 }}>
                  {app.name?.[0]?.toUpperCase()}
                </div>

                {/* Name + email */}
                <div style={{ flex: 1, minWidth: 140 }}>
                  <p style={{ fontWeight: 700, fontSize: '0.88rem' }}>{app.name}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{app.email}</p>
                </div>

                {/* Job title */}
                <div style={{ minWidth: 120 }}>
                  <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Job</p>
                  <p style={{ fontSize: '0.82rem', fontWeight: 700 }}>{app.jobTitle}</p>
                </div>

                {/* Match Analysis Badge */}
                <MatchBadge analysis={app.matchAnalysis} />

                {/* Date */}
                <div style={{ minWidth: 90 }}>
                  <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Applied</p>
                  <p style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                    {new Date(app.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </p>
                </div>

                {/* Status badge */}
                <span style={{ ...(statusStyle[app.status] || statusStyle.Applied), padding: '3px 12px', borderRadius: 50, fontSize: '0.75rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
                  {app.status}
                </span>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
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
                  {app.resume && (
                    <a href={`${import.meta.env.VITE_API_BASE_URL}/uploads/${app.resume}`} target="_blank" rel="noreferrer"
                      className="btn btn-sm"
                      style={{ background: '#1a1a1a', color: '#FFD700', border: 'none', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Download size={12} /> Resume
                    </a>
                  )}
                  <motion.button whileTap={{ scale: 0.95 }} className="btn btn-sm"
                    onClick={() => setExpanded(expanded === app._id ? null : app._id)}
                    style={{ background: '#f5f5f5', border: '1px solid #e5e7eb', color: '#1a1a1a', fontWeight: 700 }}>
                    {expanded === app._id ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                  </motion.button>
                </div>
              </div>

              {/* Expanded detail */}
              <AnimatePresence>
                {expanded === app._id && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                    style={{ overflow: 'hidden' }}>
                    <ResumeMatchPanel app={app} jobSkills={app.jobSkills || []} />
                    <div style={{ padding: '14px 16px', background: '#fffbea', borderTop: '1px solid #f0f0f0' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10 }}>
                        {[
                          { label: 'Education', value: app.education },
                          { label: 'Experience', value: app.experience },
                        ].map(({ label, value }) => (
                          <div key={label} style={{ background: '#fff', padding: '10px 14px', borderRadius: 10, border: '1px solid #e5e7eb' }}>
                            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, marginBottom: 3 }}>{label}</p>
                            <p style={{ fontSize: '0.82rem', fontWeight: 600 }}>{value || '—'}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
