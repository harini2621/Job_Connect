import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Briefcase, Users, CheckCircle, XCircle, PlusCircle, ArrowRight } from 'lucide-react'
import api from '../../services/api'
import StatCard from '../../components/StatCard'
import LoadingSpinner from '../../components/LoadingSpinner'

export default function RecruiterDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/recruiter/dashboard')
      .then(res => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner fullPage />

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: 4 }}>Recruiter Dashboard</h1>
        <p style={{ color: 'var(--text-muted)' }}>Manage your job postings and find the best talent.</p>
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 28 }}>
        <StatCard icon={<Briefcase size={20} />} label="Posted Jobs" value={data?.totalJobs ?? 0} index={0} />
        <StatCard icon={<Users size={20} />} label="Total Applicants" value={data?.totalApplicants ?? 0} index={1} />
        <StatCard icon={<CheckCircle size={20} />} label="Shortlisted" value={data?.shortlisted ?? 0} index={2} />
        <StatCard icon={<XCircle size={20} />} label="Hired" value={data?.hired ?? 0} index={3} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Recent Applications */}
        <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontWeight: 700, fontSize: '1rem' }}>Recent Applications</h2>
            <Link to="/recruiter/jobs" style={{ color: '#1a1a1a', fontSize: '0.82rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
              View All <ArrowRight size={13} />
            </Link>
          </div>
          {data?.recentApplications?.length > 0 ? data.recentApplications.slice(0, 4).map((app, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#FFD700', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem', color: '#1a1a1a' }}>
                  {app.email?.[0]?.toUpperCase()}
                </div>
                <div>
                  <p style={{ fontWeight: 600, fontSize: '0.85rem' }}>{app.email}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{app.jobTitle || 'Applied'}</p>
                </div>
              </div>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Applied {new Date(app.createdAt).toLocaleDateString()}</span>
            </div>
          )) : (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No applications yet.</p>
          )}
        </motion.div>

        {/* Quick Links */}
        <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <h2 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 16 }}>Quick Links</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { label: 'Post a New Job', to: '/recruiter/jobs/add', icon: <PlusCircle size={16} /> },
              { label: 'Manage Jobs', to: '/recruiter/jobs', icon: <Briefcase size={16} /> },
              { label: 'View Applicants', to: '/recruiter/jobs', icon: <Users size={16} /> },
            ].map(item => (
              <Link key={item.to} to={item.to}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', borderRadius: 10, background: '#f9f9f9', border: '1px solid #eee', fontSize: '0.88rem', fontWeight: 600, color: '#1a1a1a' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>{item.icon} {item.label}</span>
                <ArrowRight size={14} style={{ color: '#aaa' }} />
              </Link>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
