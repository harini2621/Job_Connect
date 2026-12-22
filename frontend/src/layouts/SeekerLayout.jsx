import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { LayoutDashboard, Briefcase, FileText, Bookmark, User, LogOut, Menu, X, Briefcase as Logo, ChevronDown } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'

const links = [
  { to: '/seeker/dashboard', icon: <LayoutDashboard size={15} />, label: 'Dashboard' },
  { to: '/seeker/jobs', icon: <Briefcase size={15} />, label: 'Browse Jobs' },
  { to: '/seeker/applications', icon: <FileText size={15} />, label: 'Applications' },
  { to: '/seeker/saved-jobs', icon: <Bookmark size={15} />, label: 'Saved Jobs' },
]

export default function SeekerLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropOpen, setDropOpen] = useState(false)
  const dropRef = useRef(null)

  const handleLogout = () => { logout(); navigate('/') }

  useEffect(() => {
    const handler = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div style={{ minHeight: '100vh', background: '#f0f0f0' }}>
      <motion.nav
        initial={{ y: -70, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        style={{
          position: 'sticky', top: 0, zIndex: 100,
          background: 'rgba(15, 15, 15, 0.92)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,215,0,0.12)',
          boxShadow: '0 4px 30px rgba(0,0,0,0.35)',
        }}
      >
        <div className="container flex-between" style={{ height: 64 }}>

          {/* Logo */}
          <NavLink to="/seeker/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <motion.div whileHover={{ rotate: 8, scale: 1.1 }} transition={{ type: 'spring', stiffness: 300 }}
              style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #FFD700, #FFA500)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(255,215,0,0.4)' }}>
              <Logo size={18} color="#1a1a1a" />
            </motion.div>
            <span style={{ fontWeight: 900, fontSize: '1.15rem', background: 'linear-gradient(90deg, #FFD700, #FFA500)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              JobConnect
            </span>
          </NavLink>

          {/* Nav Links */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 2 }} className="nav-desktop">
            {links.map(({ to, icon, label }) => (
              <NavLink key={to} to={to} style={{ textDecoration: 'none' }}>
                {({ isActive }) => (
                  <motion.div whileHover={{ y: -1 }} style={{ position: 'relative', padding: '6px 14px', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                    <span style={{ color: isActive ? '#FFD700' : 'rgba(255,255,255,0.55)', transition: 'color 0.2s', display: 'flex' }}>{icon}</span>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: isActive ? '#FFD700' : 'rgba(255,255,255,0.55)', transition: 'color 0.2s' }}>{label}</span>
                    {isActive && (
                      <motion.div layoutId="seeker-nav-indicator"
                        style={{ position: 'absolute', bottom: -1, left: '20%', right: '20%', height: 2, borderRadius: 2, background: 'linear-gradient(90deg, #FFD700, #FFA500)' }}
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      />
                    )}
                  </motion.div>
                )}
              </NavLink>
            ))}
          </div>

          {/* Right side */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* User Dropdown */}
            <div ref={dropRef} style={{ position: 'relative' }} className="nav-desktop">
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                onClick={() => setDropOpen(o => !o)}
                style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px 6px 6px', borderRadius: 50, background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer' }}>
                <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg, #FFD700, #FFA500)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1a1a1a', fontWeight: 800, fontSize: '0.82rem' }}>
                  {user?.name?.[0]?.toUpperCase()}
                </div>
                <span style={{ color: '#fff', fontSize: '0.83rem', fontWeight: 600, maxWidth: 90, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</span>
                <motion.span animate={{ rotate: dropOpen ? 180 : 0 }} transition={{ duration: 0.2 }} style={{ display: 'flex', color: 'rgba(255,255,255,0.4)' }}>
                  <ChevronDown size={14} />
                </motion.span>
              </motion.button>

              <AnimatePresence>
                {dropOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    transition={{ duration: 0.18 }}
                    style={{
                      position: 'absolute', top: 'calc(100% + 10px)', right: 0, minWidth: 180,
                      background: 'rgba(20,20,20,0.97)', backdropFilter: 'blur(16px)',
                      border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12,
                      boxShadow: '0 16px 40px rgba(0,0,0,0.5)', overflow: 'hidden',
                    }}>
                    <div style={{ padding: '12px 14px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                      <p style={{ color: '#fff', fontWeight: 700, fontSize: '0.85rem' }}>{user?.name}</p>
                      <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', marginTop: 2 }}>Job Seeker</p>
                    </div>
                    <NavLink to="/seeker/profile" onClick={() => setDropOpen(false)}
                      style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem', fontWeight: 500, textDecoration: 'none', transition: 'background 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <User size={14} /> Profile
                    </NavLink>
                    <button onClick={handleLogout}
                      style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', color: '#ff6b6b', fontSize: '0.85rem', fontWeight: 500, background: 'none', border: 'none', width: '100%', cursor: 'pointer', borderTop: '1px solid rgba(255,255,255,0.07)', transition: 'background 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,107,107,0.08)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <LogOut size={14} /> Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile hamburger */}
            <motion.button whileTap={{ scale: 0.9 }} onClick={() => setMenuOpen(o => !o)}
              style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#fff', display: 'none', cursor: 'pointer', padding: '6px 8px' }}
              className="mobile-menu-btn">
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </motion.button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              style={{ overflow: 'hidden', borderTop: '1px solid rgba(255,215,0,0.1)' }}>
              <div style={{ padding: '10px 16px 16px', display: 'flex', flexDirection: 'column', gap: 2 }}>
                {[...links, { to: '/seeker/profile', icon: <User size={15} />, label: 'Profile' }].map(({ to, icon, label }) => (
                  <NavLink key={to} to={to} onClick={() => setMenuOpen(false)}
                    style={({ isActive }) => ({
                      display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8,
                      fontWeight: 600, fontSize: '0.88rem', textDecoration: 'none',
                      color: isActive ? '#1a1a1a' : 'rgba(255,255,255,0.6)',
                      background: isActive ? '#FFD700' : 'transparent',
                    })}>
                    {icon}{label}
                  </NavLink>
                ))}
                <button onClick={handleLogout}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8, color: '#ff6b6b', background: 'rgba(255,107,107,0.08)', border: 'none', fontWeight: 600, fontSize: '0.88rem', cursor: 'pointer', marginTop: 4 }}>
                  <LogOut size={15} /> Logout
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      <main>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
          style={{ padding: '28px 24px', maxWidth: 1100, margin: '0 auto' }} className="layout-main">
          <Outlet />
        </motion.div>
      </main>

      <style>{`
        @media (max-width: 768px) {
          .nav-desktop { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
          .layout-main { padding: 16px 14px !important; }
        }
      `}</style>
    </div>
  )
}
