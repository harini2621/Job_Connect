import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, Briefcase, Shield, Users, TrendingUp, ArrowRight, Trophy } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const features = [
  { icon: <Briefcase size={20} />, title: 'Fast & Easy Job Search', desc: 'Find jobs matching your skills instantly.' },
  { icon: <Shield size={20} />, title: 'Secure & Trusted Platform', desc: 'Your data is safe and secure with us.' },
  { icon: <Users size={20} />, title: 'Connect with Top Recruiters', desc: 'Direct access to leading companies.' },
  { icon: <TrendingUp size={20} />, title: 'Grow Your Career', desc: 'Tools and insights to accelerate growth.' },
]

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('')
  const navigate = useNavigate()

  const handleSearch = (e) => {
    e.preventDefault()
    navigate(searchQuery.trim() ? `/seeker/jobs?search=${encodeURIComponent(searchQuery.trim())}` : '/seeker/jobs')
  }

  return (
    <div style={{ background: '#fff' }}>
      <Navbar />

      {/* Hero */}
      <section style={{ background: '#1a1a1a', padding: '60px 0 0', overflow: 'hidden', position: 'relative' }}>
        {/* Yellow blobs */}
        <div style={{ position: 'absolute', top: -60, right: -60, width: 300, height: 300, borderRadius: '50%', background: '#FFD700', opacity: 0.12, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: 0, left: '40%', width: 200, height: 200, borderRadius: '50%', background: '#FFD700', opacity: 0.08, pointerEvents: 'none' }} />

        <div className="container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'center' }} className="hero-grid">
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 900, lineHeight: 1.15, marginBottom: 16, color: '#fff' }}>
              Find Your Dream Job<br />with{' '}
              <span style={{ color: '#FFD700' }}>JobConnect</span>
            </h1>
            <p style={{ fontSize: '1rem', color: '#aaa', marginBottom: 32, lineHeight: 1.7, maxWidth: 460 }}>
              Explore top job opportunities, build your career and achieve your goals.
            </p>

            <form onSubmit={handleSearch} style={{ display: 'flex', gap: 0, background: '#fff', borderRadius: 50, padding: '6px 6px 6px 20px', boxShadow: '0 8px 32px rgba(0,0,0,0.3)', marginBottom: 40, maxWidth: 480 }}>
              <Search size={18} style={{ color: '#999', alignSelf: 'center', flexShrink: 0 }} />
              <input
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search for jobs (e.g. Developer, Designer...)"
                style={{ flex: 1, border: 'none', background: 'none', padding: '8px 12px', fontSize: '0.9rem', color: '#1a1a1a' }}
              />
              <motion.button whileTap={{ scale: 0.96 }} type="submit" className="btn btn-primary">
                Search
              </motion.button>
            </form>

            {/* Feature badges */}
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }} className="hero-features">
              {features.map((f, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.07)', borderRadius: 10, padding: '8px 14px' }}>
                  <span style={{ color: '#FFD700' }}>{f.icon}</span>
                  <span style={{ color: '#ddd', fontSize: '0.78rem', fontWeight: 600 }}>{f.title}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right illustration area */}
          <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', position: 'relative', minHeight: 340 }}>
            {/* Big yellow circle */}
            <div style={{ position: 'absolute', right: 0, bottom: 0, width: 320, height: 320, borderRadius: '50%', background: '#FFD700', opacity: 0.15 }} />
            <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
              <motion.div animate={{ y: [0, -12, 0] }} transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}>
                <div style={{ width: 180, height: 180, borderRadius: '50%', background: '#FFD700', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', boxShadow: '0 20px 60px rgba(255,215,0,0.4)' }}>
                  <Briefcase size={80} color="#1a1a1a" />
                </div>
              </motion.div>
              <div style={{ background: '#FFD700', borderRadius: 12, padding: '10px 20px', display: 'inline-block' }}>
                <p style={{ fontWeight: 900, fontSize: '1rem', color: '#1a1a1a' }}>Your Career</p>
                <p style={{ fontWeight: 700, fontSize: '0.85rem', color: '#1a1a1a' }}>Starts Here!</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* CTA Banner */}
        <div style={{ background: '#FFD700', marginTop: 48, padding: '16px 0' }}>
          <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Trophy size={22} color="#1a1a1a" />
              <div>
                <p style={{ fontWeight: 800, fontSize: '0.95rem', color: '#1a1a1a' }}>Take the Next Step in <strong>Your Career</strong></p>
                <p style={{ fontSize: '0.78rem', color: '#333' }}>Join JobConnect today and get hired by top companies!</p>
              </div>
            </div>
            <Link to="/register" className="btn btn-dark btn-sm">Register Now →</Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section style={{ padding: '56px 0', background: '#fff' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 24 }}>
            {[
              { value: '10,000+', label: 'Active Jobs' },
              { value: '5,000+', label: 'Companies' },
              { value: '50,000+', label: 'Job Seekers' },
              { value: '95%', label: 'Satisfaction Rate' },
            ].map((stat, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                style={{ textAlign: 'center', padding: '28px 16px', borderRadius: 14, background: '#fffbea', border: '2px solid #FFD700' }}
              >
                <p style={{ fontSize: '2rem', fontWeight: 900, color: '#1a1a1a' }}>{stat.value}</p>
                <p style={{ color: '#6b7280', fontSize: '0.85rem', marginTop: 4 }}>{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '72px 0', background: '#1a1a1a' }}>
        <div className="container">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ textAlign: 'center', marginBottom: 48 }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 12, color: '#fff' }}>Why Choose <span style={{ color: '#FFD700' }}>JobConnect?</span></h2>
            <p style={{ color: '#aaa', maxWidth: 500, margin: '0 auto' }}>Everything you need to find your next opportunity.</p>
          </motion.div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 24 }}>
            {features.map((f, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                whileHover={{ y: -4 }}
                style={{ background: '#222', borderRadius: 14, padding: 24, border: '1px solid #333' }}
              >
                <div style={{ width: 48, height: 48, borderRadius: 12, background: '#FFD700', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1a1a1a', marginBottom: 16 }}>
                  {f.icon}
                </div>
                <h3 style={{ fontWeight: 700, marginBottom: 8, color: '#fff' }}>{f.title}</h3>
                <p style={{ color: '#aaa', fontSize: '0.88rem', lineHeight: 1.6 }}>{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '72px 0', background: '#FFD700' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#1a1a1a', marginBottom: 16 }}>Ready to Get Started?</h2>
            <p style={{ color: '#333', marginBottom: 32, fontSize: '1.05rem' }}>Join thousands of professionals who found their dream jobs on JobConnect.</p>
            <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-dark btn-lg">Get Started Free</Link>
              <Link to="/seeker/jobs" className="btn btn-lg" style={{ background: '#fff', color: '#1a1a1a', border: 'none' }}>Browse Jobs</Link>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />

      <style>{`
        @media (max-width: 768px) {
          .hero-grid { grid-template-columns: 1fr !important; gap: 24px !important; }
          .hero-grid > div:last-child { display: none !important; }
          .hero-features { gap: 8px !important; }
          .hero-features > div { padding: 6px 10px !important; }
        }
      `}</style>
    </div>
  )
}
