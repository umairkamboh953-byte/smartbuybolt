import { motion } from 'framer-motion'

export default function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center gap-4"
      >
        <div className="relative h-16 w-16">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-0 rounded-full border-4 border-gray-200 border-t-brand-600"
          />
        </div>
        <p className="text-sm font-medium text-gray-500">Loading Smart Buy...</p>
      </motion.div>
    </div>
  )
}
