import { Link } from 'react-router-dom'
import { Briefcase } from 'lucide-react'

export default function Footer() {
  return (
    <footer style={{ background: '#1a1a1a', color: '#aaa', padding: '48px 0 24px' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 32, marginBottom: 40 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: '#FFD700', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Briefcase size={16} color="#1a1a1a" />
              </div>
              <span style={{ fontWeight: 900, fontSize: '1.1rem', color: '#FFD700' }}>JobConnect</span>
            </div>
            <p style={{ fontSize: '0.85rem', lineHeight: 1.7 }}>Connecting talent with opportunity. Find your dream job or hire the best candidates.</p>
          </div>
          <div>
            <h4 style={{ color: '#fff', fontWeight: 700, marginBottom: 14, fontSize: '0.95rem' }}>For Job Seekers</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.85rem' }}>
              <Link to="/seeker/jobs" style={{ color: '#aaa' }}>Browse Jobs</Link>
              <Link to="/register" style={{ color: '#aaa' }}>Create Account</Link>
              <Link to="/seeker/applications" style={{ color: '#aaa' }}>My Applications</Link>
            </div>
          </div>
          <div>
            <h4 style={{ color: '#fff', fontWeight: 700, marginBottom: 14, fontSize: '0.95rem' }}>For Recruiters</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.85rem' }}>
              <Link to="/register" style={{ color: '#aaa' }}>Post a Job</Link>
              <Link to="/recruiter/dashboard" style={{ color: '#aaa' }}>Dashboard</Link>
              <Link to="/recruiter/jobs" style={{ color: '#aaa' }}>Manage Jobs</Link>
            </div>
          </div>
        </div>
        <div style={{ borderTop: '1px solid #333', paddingTop: 20, textAlign: 'center', fontSize: '0.82rem' }}>
          © {new Date().getFullYear()} JobConnect. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
