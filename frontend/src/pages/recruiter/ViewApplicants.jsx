
import React from 'react'
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, User, Download, ChevronDown, ChevronUp, CheckCircle2, XCircle, AlertCircle } from 'lucide-react'
import api from '../../services/api'
import LoadingSpinner from '../../components/LoadingSpinner'
import Toast from '../../components/Toast'

const statusStyle = {
  Applied: { background: '#dbeafe', color: '#1d4ed8' },
  Shortlisted: { background: '#d1fae5', color: '#065f46' },
  Rejected: { background: '#fee2e2', color: '#991b1b' },
}

// Animated circular progress ring
function MatchRing({ percent, size = 80 }) {
  const r = (size - 10) / 2
  const circ = 2 * Math.PI * r
  const safePercent = isNaN(percent) || percent === null ? 0 : percent
  const offset = circ - (safePercent / 100) * circ
  const color = safePercent >= 75 ? '#10b981' : safePercent >= 40 ? '#FFD700' : '#ef4444'

  return (
    <svg width={size} height={size} style={{ flexShrink: 0 }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#f0f0f0" strokeWidth={8} />
      <motion.circle
        cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={color} strokeWidth={8}
        strokeLinecap="round"
        strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
        style={{ transformOrigin: 'center', transform: 'rotate(-90deg)' }}
      />
      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central"
        style={{ fontSize: '0.82rem', fontWeight: 900, fill: '#1a1a1a' }}>
        {percent === null ? 'N/A' : `${percent}%`}
      </text>
    </svg>
  )
}

function matchLabel(percent) {
  if (percent >= 75) return { text: 'Strong Match', bg: '#dcfce7', color: '#15803d', border: '#86efac' }
  if (percent >= 40) return { text: 'Moderate Match', bg: '#fffbea', color: '#92400e', border: '#FFD700' }
  return { text: 'Low Match', bg: '#fee2e2', color: '#991b1b', border: '#fca5a5' }
}

export function ResumeMatchPanel({ app, jobSkills }) {
  // Use pre-calculated analysis from backend if available
  const analysis = app.matchAnalysis

  const requiredSkills = analysis
    ? analysis.requiredSkills
    : (jobSkills || []).map(s => s.toLowerCase().trim())

  // No required skills on the job
  if (requiredSkills.length === 0) {
    return (
      <div style={{ padding: '14px 16px', background: '#f9f9f9', borderTop: '1px solid #f0f0f0' }}>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          No required skills listed for this job — match analysis unavailable.
        </p>
      </div>
    )
  }

  const resumeSkillsRaw = app.resumeSkills || []
  const profileSkillsRaw = app.profileSkills || []
  const hasResumeSkills = resumeSkillsRaw.length > 0
  const hasProfileSkills = profileSkillsRaw.length > 0

  // No skills at all
  if (!analysis && !hasResumeSkills && !hasProfileSkills) {
    return (
      <div style={{ padding: '14px 16px', background: '#fffbea', borderTop: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', gap: 8 }}>
        <AlertCircle size={16} color="#92400e" />
        <p style={{ fontSize: '0.82rem', color: '#92400e', fontWeight: 600 }}>
          Resume analysis unavailable — no skills extracted from resume and no profile skills found.
        </p>
      </div>
    )
  }

  // Choose source: prefer resume skills, fall back to profile
  const sourceSkills = analysis ? [] : (hasResumeSkills
    ? resumeSkillsRaw.map(s => s.toLowerCase().trim())
    : profileSkillsRaw.map(s => s.toLowerCase().trim()))

  const matchSource = analysis ? analysis.source.toLowerCase() : (hasResumeSkills ? 'resume' : 'profile')
  const sourceLabel = analysis
    ? (analysis.source === 'Resume' ? '📄 Resume' : '👤 Profile (fallback)')
    : (hasResumeSkills ? '📄 Resume' : '👤 Profile (fallback)')

  const sourceBg = matchSource === 'resume' ? '#dbeafe' : '#f5f5f5'
  const sourceColor = matchSource === 'resume' ? '#1d4ed8' : '#6b7280'
  const sourceBorder = matchSource === 'resume' ? '#93c5fd' : '#e5e7eb'

  const percent = analysis
    ? analysis.matchPercentage
    : Math.round((requiredSkills.filter(s => sourceSkills.includes(s)).length / requiredSkills.length) * 100)

  const label = matchLabel(percent)

  // Map back to original casing
  const matchedDisplay = analysis
    ? analysis.matchedSkills
    : requiredSkills.filter(s => sourceSkills.includes(s)).map(s => jobSkills.find(o => o.toLowerCase().trim() === s) || s)

  const missingDisplay = analysis
    ? analysis.missingSkills
    : requiredSkills.filter(s => !sourceSkills.includes(s)).map(s => jobSkills.find(o => o.toLowerCase().trim() === s) || s)

  const sourceDisplay = analysis
    ? (analysis.source === 'Resume' ? app.resumeSkills : app.profileSkills)
    : (hasResumeSkills ? resumeSkillsRaw : profileSkillsRaw)

  const displayRequired = analysis ? analysis.requiredSkills : jobSkills

  return (
    <div style={{ padding: '16px', background: '#fffbea', borderTop: '1px solid #f0e68c' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
        {/* Ring */}
        <MatchRing percent={percent} size={76} />

        {/* Details */}
        <div style={{ flex: 1, minWidth: 200 }}>
          {/* Header row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
            <span style={{ padding: '3px 10px', borderRadius: 50, fontSize: '0.72rem', fontWeight: 700, background: label.bg, color: label.color, border: `1px solid ${label.border}` }}>
              {label.text}
            </span>
            <span style={{ padding: '2px 8px', borderRadius: 50, fontSize: '0.68rem', fontWeight: 700, background: sourceBg, color: sourceColor, border: `1px solid ${sourceBorder}` }}>
              {sourceLabel}
            </span>
          </div>

          {/* Required skills */}
          <div style={{ marginBottom: 6 }}>
            <p style={{ fontSize: '0.72rem', fontWeight: 700, color: '#6b7280', marginBottom: 4 }}>
              Required Skills ({displayRequired.length})
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {displayRequired.map((s, i) => (
                <span key={i} style={{ padding: '2px 8px', borderRadius: 50, background: '#f5f5f5', border: '1px solid #e5e7eb', color: '#1a1a1a', fontSize: '0.7rem', fontWeight: 600 }}>{s}</span>
              ))}
            </div>
          </div>

          {/* Matched skills */}
          {matchedDisplay.length > 0 && (
            <div style={{ marginBottom: 6 }}>
              <p style={{ fontSize: '0.72rem', fontWeight: 700, color: '#065f46', marginBottom: 4 }}>✓ Matched ({matchedDisplay.length})</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {matchedDisplay.map((s, i) => (
                  <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 3, padding: '2px 8px', borderRadius: 50, background: '#dcfce7', border: '1px solid #86efac', color: '#15803d', fontSize: '0.7rem', fontWeight: 600 }}>
                    <CheckCircle2 size={9} />{s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Missing skills */}
          {missingDisplay.length > 0 && (
            <div style={{ marginBottom: 6 }}>
              <p style={{ fontSize: '0.72rem', fontWeight: 700, color: '#991b1b', marginBottom: 4 }}>✕ Missing ({missingDisplay.length})</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {missingDisplay.map((s, i) => (
                  <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 3, padding: '2px 8px', borderRadius: 50, background: '#fee2e2', border: '1px solid #fca5a5', color: '#991b1b', fontSize: '0.7rem', fontWeight: 600 }}>
                    <XCircle size={9} />{s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Source skills detected */}
          {sourceDisplay.length > 0 && (
            <div>
              <p style={{ fontSize: '0.72rem', fontWeight: 700, color: '#6b7280', marginBottom: 4 }}>
                {hasResumeSkills ? 'Resume Skills Detected' : 'Profile Skills Used'}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {sourceDisplay.slice(0, 10).map((s, i) => (
                  <span key={i} style={{ padding: '2px 8px', borderRadius: 50, background: '#f5f5f5', border: '1px solid #e5e7eb', color: '#6b7280', fontSize: '0.68rem', fontWeight: 600 }}>{s}</span>
                ))}
                {sourceDisplay.length > 10 && (
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', alignSelf: 'center' }}>+{sourceDisplay.length - 10} more</span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function ViewApplicants() {
  const { jobId } = useParams()
  const navigate = useNavigate()

  const [applicants, setApplicants] = useState([])
  const [jobSkills, setJobSkills] = useState([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState(null)
  const [filter, setFilter] = useState('All')
  const [expanded, setExpanded] = useState(null)

  useEffect(() => {
    api.get(`/recruiter/applicants/${jobId}`)
      .then(res => {
        setApplicants(res.data.applicants || [])
        setJobSkills(res.data.jobSkills || [])
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [jobId])

  const handleStatus = async (appId, status) => {
    try {
      const res = await api.patch(`/recruiter/application/${appId}/status`, { status })
      setToast({ message: res.data.message, type: 'success' })
      setApplicants(a => a.map(ap => ap._id === appId ? { ...ap, status } : ap))
    } catch {
      setToast({ message: 'Failed to update status', type: 'error' })
    }
  }

  // Record a unique profile view when recruiter opens applicant analysis/details
  const handleToggleAnalysis = async (appId) => {
    const isOpening = expanded !== appId

    setExpanded(isOpening ? appId : null)

    if (isOpening) {
      try {
        await api.get(`/recruiter/applicant/${appId}`)
      } catch (error) {
        console.error('Failed to record profile view:', error)
      }
    }
  }

  const filtered = filter === 'All'
    ? applicants
    : applicants.filter(a => a.status === filter)

  if (loading) return <LoadingSpinner fullPage />

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <motion.button onClick={() => navigate(-1)} className="btn btn-sm"
        style={{ marginBottom: 20, background: '#f5f5f5', border: '1px solid #e5e7eb', color: '#1a1a1a' }}
        whileTap={{ scale: 0.96 }}>
        <ArrowLeft size={14} /> Back to Jobs
      </motion.button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: 4 }}>Applicants</h1>
          <p style={{ color: 'var(--text-muted)' }}>{applicants.length} total applicant{applicants.length !== 1 ? 's' : ''}</p>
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
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', flexWrap: 'wrap' }}>
                {/* Avatar */}
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#FFD700', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.9rem', color: '#1a1a1a', flexShrink: 0 }}>
                  {app.applicantName?.[0]?.toUpperCase() || app.email?.[0]?.toUpperCase()}
                </div>

                {/* Name + email */}
                <div style={{ flex: 1, minWidth: 140 }}>
                  <p style={{ fontWeight: 700, fontSize: '0.88rem' }}>{app.applicantName || app.email?.split('@')[0]}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{app.email}</p>
                </div>

                {/* Date */}
                <div style={{ minWidth: 90 }} className="va-date-col">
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
                    onClick={() => handleToggleAnalysis(app._id)}
                    style={{ background: '#fffbea', border: '1px solid #FFD700', color: '#1a1a1a', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                    Analysis {expanded === app._id ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                  </motion.button>
                </div>
              </div>

              {/* Resume Match Analysis panel */}
              <AnimatePresence>
                {expanded === app._id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    style={{ overflow: 'hidden' }}>
                    <ResumeMatchPanel app={app} jobSkills={jobSkills} />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      )}

      <style>{`
        @media (max-width: 640px) {
          .va-date-col { display: none; }
        }
      `}</style>
    </div>
  )
}
