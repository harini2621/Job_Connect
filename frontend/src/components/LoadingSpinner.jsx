import { motion } from 'framer-motion'

export default function LoadingSpinner({ fullPage = false }) {
  const spinner = (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
      style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid #fffbea', borderTopColor: '#FFD700' }}
    />
  )
  if (fullPage) return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {spinner}
    </div>
  )
  return <div style={{ display: 'flex', justifyContent: 'center', padding: 32 }}>{spinner}</div>
}
