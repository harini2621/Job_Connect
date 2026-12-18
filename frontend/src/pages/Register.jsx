import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, Lock, User, Briefcase, Eye, EyeOff, GraduationCap, Wrench, Clock, ArrowRight } from 'lucide-react'
import api from '../services/api'
import Toast from '../components/Toast'

const blobs = [
  { w: 500, h: 500, top: '-20%', right: '-10%', dur: 20, delay: 0 },
  { w: 380, h: 380, bottom: '-15%', left: '-8%', dur: 24, delay: 4 },
  { w: 280, h: 280, top: '40%', left: '40%', dur: 17, delay: 8 },
]

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'Job Seeker', education: '', skills: '', experience: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)
  const navigate = useNavigate()

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = { name: form.name, email: form.email, password: form.password, role: form.role }
      if (form.role === 'Job Seeker') {
        payload.education = form.education
        payload.skills = form.skills.split(',').map(s => s.trim()).filter(Boolean)
        payload.experience = form.experience
      }
      const res = await api.post('/register', payload)
      if (res.data.message === 'User registered successfully') {
        setToast({ message: 'Account created! Please login.', type: 'success' })
        setTimeout(() => navigate('/login'), 1200)
      } else {
        setToast({ message: res.data.message || 'Registration failed', type: 'error' })
      }
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Server error', type: 'error' })
    } finally { setLoading(false) }
  }

  const inputStyle = {
    paddingLeft: 40,
    background: 'rgba(255,255,255,0.07)',
    border: '1.5px solid rgba(255,255,255,0.1)',
    color: '#fff',
    borderRadius: 10,
  }

  const labelStyle = { color: 'rgba(255,255,255,0.7)', fontSize: '0.82rem', fontWeight: 600 }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', background: 'linear-gradient(135deg, #0f0f0f 0%, #1a1a2e 50%, #16213e 100%)', padding: '32px 24px' }}>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      {/* Animated blobs */}
      {blobs.map((b, i) => (
        <motion.div key={i}
          animate={{ scale: [1, 1.2, 0.95, 1], x: [0, 25, -15, 0], y: [0, -20, 25, 0] }}
          transition={{ duration: b.dur, delay: b.delay, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute', width: b.w, height: b.h, borderRadius: '50%',
            background: i === 0
              ? 'radial-gradient(circle, rgba(255,215,0,0.16) 0%, transparent 70%)'
              : i === 1
              ? 'radial-gradient(circle, rgba(255,215,0,0.11) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(255,180,0,0.09) 0%, transparent 70%)',
            top: b.top, left: b.left, right: b.right, bottom: b.bottom,
            filter: 'blur(40px)', pointerEvents: 'none',
          }}
        />
      ))}

      {/* Floating particles */}
      {[...Array(14)].map((_, i) => (
        <motion.div key={`p${i}`}
          animate={{ y: [0, -100, 0], opacity: [0, 0.5, 0] }}
          transition={{ duration: 3.5 + (i % 4), delay: i * 0.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute',
            left: `${5 + i * 6.5}%`,
            bottom: `${5 + (i % 4) * 12}%`,
            width: i % 4 === 0 ? 6 : 3,
            height: i % 4 === 0 ? 6 : 3,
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
          position: 'relative', zIndex: 10, width: '100%', maxWidth: 460,
          background: 'rgba(255,255,255,0.06)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: 24,
          padding: '36px 36px 40px',
          boxShadow: '0 32px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,215,0,0.08)',
        }}
      >
        {/* Logo */}
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.4 }}
          style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: '#FFD700', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Briefcase size={22} color="#1a1a1a" />
            </div>
            <span style={{ fontWeight: 900, fontSize: '1.3rem', color: '#fff' }}>JobConnect</span>
          </Link>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.4 }}>
          <h2 style={{ fontWeight: 900, fontSize: '1.6rem', color: '#fff', marginBottom: 6 }}>Create account ✨</h2>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.88rem', marginBottom: 24 }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#FFD700', fontWeight: 700 }}>Login here</Link>
          </p>
        </motion.div>

        <form onSubmit={handleSubmit}>
          <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.22, duration: 0.4 }} className="form-group">
            <label style={labelStyle}>Full Name</label>
            <div style={{ position: 'relative' }}>
              <User size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.35)' }} />
              <input className="form-control" placeholder="Your full name" required minLength={3}
                value={form.name} onChange={set('name')} style={inputStyle} />
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.27, duration: 0.4 }} className="form-group">
            <label style={labelStyle}>Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.35)' }} />
              <input className="form-control" type="email" placeholder="you@example.com" required
                value={form.email} onChange={set('email')} style={inputStyle} />
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.32, duration: 0.4 }} className="form-group">
            <label style={labelStyle}>Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.35)' }} />
              <input className="form-control" type={showPass ? 'text' : 'password'} placeholder="Min. 8 characters" required minLength={8}
                value={form.password} onChange={set('password')} style={{ ...inputStyle, paddingRight: 40 }} />
              <button type="button" onClick={() => setShowPass(s => !s)}
                style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', display: 'flex', cursor: 'pointer' }}>
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.37, duration: 0.4 }} className="form-group">
            <label style={labelStyle}>I am a</label>
            <div style={{ display: 'flex', gap: 10 }}>
              {['Job Seeker', 'Recruiter'].map(r => (
                <motion.button key={r} type="button"
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                  onClick={() => setForm(f => ({ ...f, role: r }))}
                  style={{
                    flex: 1, padding: '10px', borderRadius: 10, fontWeight: 700, fontSize: '0.85rem',
                    border: `2px solid ${form.role === r ? '#FFD700' : 'rgba(255,255,255,0.12)'}`,
                    background: form.role === r ? '#FFD700' : 'rgba(255,255,255,0.05)',
                    color: form.role === r ? '#1a1a1a' : 'rgba(255,255,255,0.5)',
                    cursor: 'pointer', transition: 'all 0.2s',
                    boxShadow: form.role === r ? '0 4px 16px rgba(255,215,0,0.35)' : 'none',
                  }}>
                  {r}
                </motion.button>
              ))}
            </div>
          </motion.div>

          <AnimatePresence>
            {form.role === 'Job Seeker' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.35 }}
                style={{ overflow: 'hidden' }}>
                {[
                  { label: 'Education', icon: GraduationCap, field: 'education', placeholder: 'e.g. B.E Computer Science' },
                  { label: 'Skills (comma separated)', icon: Wrench, field: 'skills', placeholder: 'React, Node.js, MongoDB' },
                  { label: 'Experience', icon: Clock, field: 'experience', placeholder: 'e.g. 1 Year' },
                ].map(({ label, icon: Icon, field, placeholder }) => (
                  <div key={field} className="form-group">
                    <label style={labelStyle}>{label}</label>
                    <div style={{ position: 'relative' }}>
                      <Icon size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.35)' }} />
                      <input className="form-control" placeholder={placeholder} required
                        value={form[field]} onChange={set(field)} style={inputStyle} />
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.44, duration: 0.4 }}>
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
                opacity: loading ? 0.8 : 1, marginTop: 4,
              }}>
              {loading ? (
                <>
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
                    style={{ width: 17, height: 17, border: '2.5px solid #1a1a1a', borderTopColor: 'transparent', borderRadius: '50%' }} />
                  Creating Account...
                </>
              ) : <>Create Account <ArrowRight size={17} /></>}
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
