'use client'

import { motion } from 'framer-motion'
import { FC } from 'react'

const LoadingComponent: FC<{ size?: string }> = ({ size = '32' }) => {
  return (
    <div className="flex items-center justify-center z-[100000]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Comfortaa:wght@400;700&display=swap');
        
        .logo-text {
          background: linear-gradient(135deg, #000000 0%, #2d2d2d 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
      `}</style>
      
      <motion.div
        className="relative flex items-center overflow-hidden"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: {
              staggerChildren: 0.08,
              delayChildren: 0.2,
            },
          },
        }}
      >
        {["t", "a", "b", "l", "r", "."].map((letter, idx) => (
          <motion.span
            key={idx}
            className="logo-text"
            style={{ 
              fontFamily: "'Comfortaa', cursive",
              fontSize: `${size}px`,
              fontWeight: 700,
              letterSpacing: '-0.02em'
            }}
            initial={{ opacity: 0, y: 20, rotateX: -90 }}
            animate={{
              opacity: 1,
              y: [0, -8, 0],
              rotateX: 0,
            }}
            transition={{
              opacity: { duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: idx * 0.08 },
              rotateX: { duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: idx * 0.08 },
              y: {
                duration: 1.2,
                repeat: Infinity,
                ease: "easeInOut",
                delay: idx * 0.1 + 0.8,
              },
            }}
          >
            {letter}
          </motion.span>
        ))}
      </motion.div>
    </div>
  )
}

export default LoadingComponent