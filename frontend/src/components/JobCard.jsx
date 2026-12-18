import { motion } from 'framer-motion'
import { MapPin, Briefcase, Building2, BookmarkPlus, Eye, IndianRupee } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function JobCard({ job, onSave, showSave = true, index = 0 }) {
  const navigate = useNavigate()

  return (
    <motion.div
      className="card"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.4 }}
      whileHover={{ y: -4, boxShadow: '0 12px 36px rgba(0,0,0,0.12)' }}
      style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#1a1a1a', marginBottom: 4 }}>{job.title}</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            <Building2 size={14} /><span>{job.company}</span>
          </div>
        </div>
        <span style={{ background: '#fffbea', color: '#92400e', padding: '3px 10px', borderRadius: 50, fontSize: '0.75rem', fontWeight: 700, border: '1px solid #FFD700' }}>{job.jobType}</span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, fontSize: '0.83rem', color: 'var(--text-muted)' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={13} />{job.location}</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><IndianRupee size={13} />{job.salary}</span>
      </div>

      {job.skills?.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {job.skills.slice(0, 4).map((s, i) => (
            <span key={i} style={{ background: '#f5f5f5', color: '#1a1a1a', padding: '2px 10px', borderRadius: 50, fontSize: '0.75rem', fontWeight: 600 }}>{s}</span>
          ))}
          {job.skills.length > 4 && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', alignSelf: 'center' }}>+{job.skills.length - 4}</span>}
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
        <motion.button whileTap={{ scale: 0.96 }} className="btn btn-primary btn-sm"
          onClick={() => navigate(`/seeker/jobs/${job._id}`)} style={{ flex: 1, justifyContent: 'center' }}>
          <Eye size={14} /> View Details
        </motion.button>
        {showSave && (
          <motion.button whileTap={{ scale: 0.96 }} className="btn btn-sm"
            onClick={() => onSave && onSave(job._id)}
            style={{ background: '#f5f5f5', border: '1px solid #e5e7eb', color: '#1a1a1a' }}>
            <BookmarkPlus size={14} />
          </motion.button>
        )}
      </div>
    </motion.div>
  )
}
