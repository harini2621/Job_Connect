import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Briefcase, BookmarkCheck, FileText, Eye, ArrowRight, MapPin, Building2, IndianRupee } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import StatCard from '../../components/StatCard'
import LoadingSpinner from '../../components/LoadingSpinner'

export default function SeekerDashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get(`/seeker/dashboard/${user.email}`)
      .then(res => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [user.email])

  if (loading) return <LoadingSpinner fullPage />

  return (
    <div>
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
        <StatCard icon={<Eye size={20} />} label="Profile Views" value="18" index={2} />
        <StatCard icon={<Briefcase size={20} />} label="Total Jobs" value={data?.totalJobs ?? '250+'} index={3} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Recommended Jobs */}
        <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontWeight: 700, fontSize: '1rem' }}>Recommended Jobs</h2>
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
    </div>
  )
}
