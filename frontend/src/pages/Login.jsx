import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, Briefcase, Eye, EyeOff, ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import Toast from '../components/Toast'

const blobs = [
  { w: 500, h: 500, top: '-15%', left: '-10%', dur: 18, delay: 0 },
  { w: 400, h: 400, top: '50%', right: '-10%', dur: 22, delay: 3 },
  { w: 300, h: 300, bottom: '-10%', left: '30%', dur: 16, delay: 6 },
]

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await api.post('/login', form)
      const data = res.data
      login({ name: data.name || form.email.split('@')[0], email: form.email, role: data.role }, data.Token)
      setToast({ message: 'Login successful! Redirecting...', type: 'success' })
      setTimeout(() => navigate(data.role === 'Recruiter' ? '/recruiter/dashboard' : '/seeker/dashboard'), 800)
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Server error. Please try again.', type: 'error' })
    } finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', background: 'linear-gradient(135deg, #0f0f0f 0%, #1a1a2e 50%, #16213e 100%)' }}>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      {/* Animated blobs */}
      {blobs.map((b, i) => (
        <motion.div key={i}
          animate={{ scale: [1, 1.15, 1], x: [0, 30, -20, 0], y: [0, -25, 20, 0] }}
          transition={{ duration: b.dur, delay: b.delay, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute', width: b.w, height: b.h, borderRadius: '50%',
            background: i === 0
              ? 'radial-gradient(circle, rgba(255,215,0,0.18) 0%, transparent 70%)'
              : i === 1
              ? 'radial-gradient(circle, rgba(255,215,0,0.12) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(255,180,0,0.1) 0%, transparent 70%)',
            top: b.top, left: b.left, right: b.right, bottom: b.bottom,
            filter: 'blur(40px)', pointerEvents: 'none',
          }}
        />
      ))}

      {/* Floating particles */}
      {[...Array(12)].map((_, i) => (
        <motion.div key={`p${i}`}
          animate={{ y: [0, -120, 0], opacity: [0, 0.6, 0] }}
          transition={{ duration: 4 + (i % 4), delay: i * 0.6, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute',
            left: `${8 + i * 7.5}%`,
            bottom: `${10 + (i % 3) * 15}%`,
            width: i % 3 === 0 ? 6 : 4,
            height: i % 3 === 0 ? 6 : 4,
            borderRadius: '50%',
            background: '#FFD700',
            pointerEvents: 'none',
          }}
        />
      ))}

      {/* Grid overlay */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: 'linear-gradient(rgba(255,215,0,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,215,0,0.03) 1px, transparent 1px)',
        backgroundSize: '60px 60px',
      }} />

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.88, y: 32 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        style={{
          position: 'relative', zIndex: 10, width: '100%', maxWidth: 420, margin: '0 24px',
          background: 'rgba(255,255,255,0.06)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: 24,
          padding: '40px 36px',
          boxShadow: '0 32px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,215,0,0.08)',
        }}
      >
        {/* Logo */}
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.4 }}
          style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: '#FFD700', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Briefcase size={22} color="#1a1a1a" />
            </div>
            <span style={{ fontWeight: 900, fontSize: '1.3rem', color: '#fff' }}>JobConnect</span>
          </Link>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.4 }}>
          <h2 style={{ fontWeight: 900, fontSize: '1.6rem', color: '#fff', marginBottom: 6 }}>Welcome back 👋</h2>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.88rem', marginBottom: 28 }}>
            No account?{' '}
            <Link to="/register" style={{ color: '#FFD700', fontWeight: 700 }}>Register here</Link>
          </p>
        </motion.div>

        <form onSubmit={handleSubmit}>
          {[
            { label: 'Email Address', type: 'email', field: 'email', icon: Mail, placeholder: 'you@example.com', delay: 0.25 },
          ].map(({ label, type, field, icon: Icon, placeholder, delay }) => (
            <motion.div key={field} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay, duration: 0.4 }} className="form-group">
              <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.82rem', fontWeight: 600 }}>{label}</label>
              <div style={{ position: 'relative' }}>
                <Icon size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.35)' }} />
                <input className="form-control" type={type} placeholder={placeholder} required
                  value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                  style={{ paddingLeft: 40, background: 'rgba(255,255,255,0.07)', border: '1.5px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: 10 }} />
              </div>
            </motion.div>
          ))}

          <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.32, duration: 0.4 }} className="form-group">
            <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.82rem', fontWeight: 600 }}>Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.35)' }} />
              <input className="form-control" type={showPass ? 'text' : 'password'} placeholder="Enter your password" required
                value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                style={{ paddingLeft: 40, paddingRight: 40, background: 'rgba(255,255,255,0.07)', border: '1.5px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: 10 }} />
              <button type="button" onClick={() => setShowPass(s => !s)}
                style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', display: 'flex', cursor: 'pointer' }}>
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.4 }}>
            <motion.button
              whileHover={{ scale: 1.02, boxShadow: '0 8px 32px rgba(255,215,0,0.55)' }}
              whileTap={{ scale: 0.97 }}
              type="submit" disabled={loading}
              style={{
                width: '100%', padding: '13px', borderRadius: 12, fontWeight: 800, fontSize: '0.95rem',
                background: '#FFD700', color: '#1a1a1a', border: 'none',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow: '0 4px 20px rgba(255,215,0,0.4)',
                opacity: loading ? 0.8 : 1,
              }}>
              {loading ? (
                <>
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
                    style={{ width: 17, height: 17, border: '2.5px solid #1a1a1a', borderTopColor: 'transparent', borderRadius: '50%' }} />
                  Signing in...
                </>
              ) : <>Login <ArrowRight size={17} /></>}
            </motion.button>
          </motion.div>
        </form>
      </motion.div>

      <style>{`
        .form-control::placeholder { color: rgba(255,255,255,0.25) !important; }
        .form-control:focus { border-color: rgba(255,215,0,0.5) !important; box-shadow: 0 0 0 3px rgba(255,215,0,0.12) !important; background: rgba(255,255,255,0.1) !important; }
      `}</style>
    </div>
  )
}
