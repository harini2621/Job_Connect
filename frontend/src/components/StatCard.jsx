import { motion } from 'framer-motion'

export default function StatCard({ icon, label, value, color = '#FFD700', index = 0 }) {
  return (
    <motion.div
      className="card"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
      whileHover={{ y: -3 }}
      style={{ display: 'flex', flexDirection: 'column', gap: 12, background: '#fff', border: '1px solid #e5e7eb' }}
    >
      <div style={{ width: 48, height: 48, borderRadius: 12, background: '#FFD700', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <span style={{ color: '#1a1a1a', display: 'flex' }}>{icon}</span>
      </div>
      <div>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: index * 0.1 + 0.2 }}
          style={{ fontSize: '1.8rem', fontWeight: 900, color: '#1a1a1a', lineHeight: 1 }}
        >
          {value ?? '—'}
        </motion.p>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 4 }}>{label}</p>
      </div>
    </motion.div>
  )
}
