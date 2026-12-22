import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import api from '../../services/api'
import Toast from '../../components/Toast'

const fields = [
  { name: 'title', label: 'Job Title *', placeholder: 'Enter job title' },
  { name: 'company', label: 'Company Name', placeholder: 'Enter company name' },
  { name: 'location', label: 'Location *', placeholder: 'Enter location' },
  { name: 'salary', label: 'Salary Range', placeholder: 'e.g. ₹12 - 18 LPA' },
  { name: 'skills', label: 'Required Skills', placeholder: 'React, Node.js, MongoDB' },
]

const JOB_TYPES = ['Full-Time', 'Part-Time', 'Contract', 'Internship', 'Remote']

export default function AddJob() {
  const [form, setForm] = useState({ title: '', company: '', location: '', description: '', salary: '', jobType: '', skills: '' })
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)
  const navigate = useNavigate()

  const set = (f) => (e) => setForm(p => ({ ...p, [f]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = { ...form, skills: form.skills.split(',').map(s => s.trim()).filter(Boolean) }
      const res = await api.post('/recruiter/jobs', payload)
      setToast({ message: res.data.message, type: 'success' })
      setTimeout(() => navigate('/recruiter/jobs'), 1200)
    } catch { setToast({ message: 'Failed to post job', type: 'error' }) }
    finally { setLoading(false) }
  }

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <motion.button onClick={() => navigate(-1)} className="btn btn-sm" style={{ marginBottom: 20, background: '#f5f5f5', border: '1px solid #e5e7eb', color: '#1a1a1a' }} whileTap={{ scale: 0.96 }}>
        <ArrowLeft size={14} /> Back
      </motion.button>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: 4 }}>Post a New Job</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>Fill in the details to post a job opening</p>

        <div className="card" style={{ maxWidth: 680 }}>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }} className="add-job-grid">
              {fields.map(({ name, label, placeholder }) => (
                <div key={name} className="form-group" style={{ marginBottom: 0, gridColumn: name === 'skills' ? 'span 2' : 'auto' }}>
                  <label>{label}</label>
                  <input className="form-control" placeholder={placeholder} required={label.includes('*')}
                    value={form[name]} onChange={set(name)} />
                </div>
              ))}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Job Type *</label>
                <select className="form-control" required value={form.jobType} onChange={set('jobType')}>
                  <option value="">Select job type</option>
                  {JOB_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 0, gridColumn: 'span 2' }}>
                <label>Job Description</label>
                <textarea className="form-control" rows={5} placeholder="Describe the role and responsibilities..." required
                  value={form.description} onChange={set('description')} />
              </div>
            </div>

            <motion.button whileTap={{ scale: 0.97 }} type="submit" className="btn btn-primary btn-lg"
              disabled={loading} style={{ marginTop: 24 }}>
              {loading ? 'Posting...' : 'Post Job →'}
            </motion.button>
          </form>
        </div>
      </motion.div>

      <style>{`
        @media (max-width: 640px) {
          .add-job-grid { grid-template-columns: 1fr !important; }
          .add-job-grid > div[style*="span 2"] { grid-column: auto !important; }
        }
      `}</style>
    </div>
  )
}
