import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { Briefcase, Menu, X, LogOut, User } from 'lucide-react'
import { useState } from 'react'

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => { logout(); navigate('/') }

  const isActive = (path) => location.pathname === path

  return (
    <motion.nav
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: '#1a1a1a',
        borderBottom: '1px solid #333',
        boxShadow: '0 2px 16px rgba(0,0,0,0.3)',
      }}
    >
      <div className="container flex-between" style={{ height: 64 }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 9, background: '#FFD700', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Briefcase size={18} color="#1a1a1a" />
          </div>
          <span style={{ fontWeight: 900, fontSize: '1.2rem', color: '#FFD700' }}>JobConnect</span>
        </Link>

        <div style={{ display: 'flex', gap: 4 }} className="nav-desktop">
          {[
            { to: '/', label: 'Home' },
            { to: '/seeker/jobs', label: 'Jobs' },
          ].map(({ to, label }) => (
            <Link key={to} to={to} style={{
              padding: '6px 14px', borderRadius: 8, fontSize: '0.9rem', fontWeight: 600,
              color: isActive(to) ? '#FFD700' : '#ccc',
              background: isActive(to) ? 'rgba(255,215,0,0.1)' : 'transparent',
              transition: 'all 0.2s',
            }}>{label}</Link>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {isAuthenticated ? (
            <>
              <Link to={user?.role === 'Recruiter' ? '/recruiter/dashboard' : '/seeker/dashboard'}
                className="btn btn-sm" style={{ background: 'rgba(255,215,0,0.1)', color: '#FFD700', border: '1px solid #FFD700' }}>
                <User size={14} /> Dashboard
              </Link>
              <motion.button whileTap={{ scale: 0.95 }} className="btn btn-primary btn-sm" onClick={handleLogout}>
                <LogOut size={14} /> Logout
              </motion.button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-sm" style={{ background: 'transparent', color: '#ccc', border: '1px solid #555' }}>Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
            </>
          )}
          <button onClick={() => setMenuOpen(o => !o)}
            style={{ background: 'none', border: 'none', display: 'none', padding: 4, cursor: 'pointer', color: '#fff' }}
            className="mobile-menu-btn">
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            style={{ overflow: 'hidden', borderTop: '1px solid #333', background: '#1a1a1a' }}>
            <div style={{ padding: '12px 24px', display: 'flex', flexDirection: 'column', gap: 4 }}>
              <Link to="/" onClick={() => setMenuOpen(false)} style={{ padding: '10px 0', color: '#ccc', fontWeight: 500, borderBottom: '1px solid #333' }}>Home</Link>
              <Link to="/seeker/jobs" onClick={() => setMenuOpen(false)} style={{ padding: '10px 0', color: '#ccc', fontWeight: 500, borderBottom: '1px solid #333' }}>Jobs</Link>
              {!isAuthenticated && (
                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                  <Link to="/login" className="btn btn-sm" style={{ background: 'transparent', color: '#ccc', border: '1px solid #555' }} onClick={() => setMenuOpen(false)}>Login</Link>
                  <Link to="/register" className="btn btn-primary btn-sm" onClick={() => setMenuOpen(false)}>Register</Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media (max-width: 768px) {
          .nav-desktop { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
        }
      `}</style>
    </motion.nav>
  )
}
