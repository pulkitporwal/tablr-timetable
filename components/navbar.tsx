"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Menu, X, Plus, LogOut, User } from "lucide-react"
import Link from "next/link"
import { signOut, useSession } from "next-auth/react"
import { useAuthStore } from "@/lib/store/auth-store"

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [pathname, setPathname] = useState("/")
  const { data: session } = useSession()
  const { user } = useAuthStore()

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/features", label: "Features" },
    { href: "/pricing", label: "Pricing" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ]

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Comfortaa:wght@400;700&family=Geist:wght@400;500;600;700&display=swap');
        
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        
        .shimmer-border {
          background: linear-gradient(
            90deg,
            rgba(255,255,255,0.1) 0%,
            rgba(255,255,255,0.3) 50%,
            rgba(255,255,255,0.1) 100%
          );
          background-size: 200% 100%;
          animation: shimmer 3s ease-in-out infinite;
        }

        .glass-navbar {
          background: rgba(255, 255, 255, 0.7);
          backdrop-filter: blur(20px) saturate(180%);
          -webkit-backdrop-filter: blur(20px) saturate(180%);
          border: 1px solid rgba(255, 255, 255, 0.4);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08),
                      inset 0 1px 0 rgba(255, 255, 255, 0.5);
        }

        .glass-navbar-scrolled {
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(24px) saturate(200%);
          -webkit-backdrop-filter: blur(24px) saturate(200%);
          border: 1px solid rgba(255, 255, 255, 0.3);
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.12),
                      inset 0 1px 0 rgba(255, 255, 255, 0.6);
        }

        .corner-plus {
          position: absolute;
          width: 16px;
          height: 16px;
          z-index: 10;
        }

        .corner-plus::before,
        .corner-plus::after {
          content: '';
          position: absolute;
          background: rgba(0, 0, 0, 0.15);
        }

        .corner-plus::before {
          width: 100%;
          height: 2px;
          top: 50%;
          left: 0;
          transform: translateY(-50%);
        }

        .corner-plus::after {
          width: 2px;
          height: 100%;
          left: 50%;
          top: 0;
          transform: translateX(-50%);
        }

        .logo-text {
          background: linear-gradient(135deg, #000000 0%, #2d2d2d 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
      `}</style>

      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
        style={{
          padding: scrolled ? "0.75rem 1rem" : "1rem 1rem",
          marginTop: scrolled ? "0" : "1rem",
          marginLeft: scrolled ? "0" : "1.5rem",
          marginRight: scrolled ? "0" : "1.5rem",
        }}
      >
        {/* Glass Background with Plus Corners */}
        <motion.div
          className={`relative ${scrolled ? 'glass-navbar-scrolled' : 'glass-navbar'}`}
          style={{
            borderRadius: scrolled ? "16px" : "24px",
          }}
          animate={{
            borderRadius: scrolled ? "16px" : "24px",
          }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Corner Plus Decorations */}
          <div className="corner-plus" style={{ top: '-8px', left: '-8px' }} />
          <div className="corner-plus" style={{ top: '-8px', right: '-8px' }} />
          <div className="corner-plus" style={{ bottom: '-8px', left: '-8px' }} />
          <div className="corner-plus" style={{ bottom: '-8px', right: '-8px' }} />

          {/* Shimmer Border Effect */}
          <div
            className="absolute inset-0 shimmer-border opacity-30 pointer-events-none"
            style={{
              borderRadius: scrolled ? "16px" : "24px",
              mixBlendMode: 'overlay',
            }}
          />

          {/* Content */}
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center justify-between">
              {/* Animated Logo */}
              <Link href={user ? "/dashboard" : "/"} className="flex items-center space-x-3 group cursor-pointer">
                {/* Text Logo with Letter Animation */}
                <motion.div
                  className="relative w-auto h-10 flex items-center overflow-hidden"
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
                      className="text-2xl font-bold tracking-tight logo-text"
                      style={{ fontFamily: "'Comfortaa', cursive" }}
                      variants={{
                        hidden: { opacity: 0, y: 20, rotateX: -90 },
                        visible: {
                          opacity: 1,
                          y: 0,
                          rotateX: 0,
                          transition: {
                            duration: 0.6,
                            ease: [0.22, 1, 0.36, 1],
                          },
                        },
                      }}
                      whileHover={{
                        y: -4,
                        scale: 1.1,
                        color: "#000",
                        textShadow: "0 4px 12px rgba(0,0,0,0.2)",
                        transition: { duration: 0.2 },
                      }}
                    >
                      {letter}
                    </motion.span>
                  ))}
                </motion.div>
              </Link>

              {/* Desktop Navigation */}
              <div className="hidden md:flex items-center space-x-1">
                {navItems.map((item) => {
                  const isActive = pathname === item.href
                  return (
                    <motion.div
                      key={item.href}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <button
                        onClick={() => setPathname(item.href)}
                        className={`relative px-5 py-2.5 text-sm font-medium transition-all rounded-xl ${isActive
                            ? "text-black"
                            : "text-zinc-600 hover:text-black"
                          }`}
                        style={{ fontFamily: "'Geist', sans-serif" }}
                      >
                        {item.label}
                        {isActive && (
                          <motion.div
                            layoutId="navbar-indicator"
                            className="absolute inset-0 bg-linear-to-br from-black/5 to-black/10 rounded-xl border border-black/10"
                            initial={false}
                            transition={{
                              type: "spring",
                              stiffness: 500,
                              damping: 35
                            }}
                            style={{ zIndex: -1 }}
                          />
                        )}
                      </button>
                    </motion.div>
                  )
                })}
              </div>

              {/* Auth Buttons */}
              <div className="hidden md:flex items-center space-x-3">
                {user ? (
                  <>
                    {/* User Menu */}
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center space-x-2 px-3 py-2 rounded-xl bg-black/5 border border-black/10">
                        <User className="w-4 h-4 text-black" />
                        <span className="text-sm font-medium text-black" style={{ fontFamily: "'Geist', sans-serif" }}>
                          {user.name || 'User'}
                        </span>
                      </div>
                      <Link href="/dashboard">
                        <motion.button
                          whileHover={{ scale: 1.05, y: -2 }}
                          whileTap={{ scale: 0.95 }}
                          className="px-5 py-2.5 text-sm font-medium text-zinc-700 rounded-xl transition-all hover:text-black hover:bg-white/60"
                          style={{ fontFamily: "'Geist', sans-serif" }}
                        >
                          Dashboard
                        </motion.button>
                      </Link>
                      <motion.button
                        whileHover={{ scale: 1.05, y: -2 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => signOut()}
                        className="px-5 py-2.5 text-sm font-medium text-red-600 rounded-xl transition-all hover:bg-red-50 flex items-center space-x-2"
                        style={{ fontFamily: "'Geist', sans-serif" }}
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </motion.button>
                    </div>
                  </>
                ) : (
                  <>
                    {/* Auth buttons for non-authenticated users */}
                    <Link href="/auth/login">
                      <motion.button
                        whileHover={{ scale: 1.05, y: -2 }}
                        whileTap={{ scale: 0.95 }}
                        className="px-5 py-2.5 text-sm font-medium text-zinc-700 rounded-xl transition-all hover:text-black hover:bg-white/60"
                        style={{ fontFamily: "'Geist', sans-serif" }}
                      >
                        Sign In
                      </motion.button>
                    </Link>
                    <Link href="/auth/signup">
                      <motion.button
                        whileHover={{
                          scale: 1.05,
                          y: -2,
                          boxShadow: "0 12px 24px rgba(0,0,0,0.25)"
                        }}
                        whileTap={{ scale: 0.95 }}
                        className="relative px-6 py-2.5 text-sm font-semibold text-white bg-black rounded-xl overflow-hidden group"
                        style={{ fontFamily: "'Geist', sans-serif" }}
                      >
                        <span className="relative z-10">Get Started</span>
                        <motion.div
                          className="absolute inset-0 bg-linear-to-r from-zinc-800 via-black to-zinc-800"
                          initial={{ x: "-100%" }}
                          whileHover={{ x: "100%" }}
                          transition={{ duration: 0.6 }}
                        />
                      </motion.button>
                    </Link>
                  </>
                )}
              </div>

              {/* Mobile Menu Button */}
              <motion.button
                className="md:hidden p-2.5 rounded-xl hover:bg-white/60 transition-colors relative z-50"
                onClick={() => setIsOpen(!isOpen)}
                whileTap={{ scale: 0.9 }}
                whileHover={{ scale: 1.05 }}
                aria-label="Toggle menu"
              >
                <AnimatePresence mode="wait">
                  {isOpen ? (
                    <motion.div
                      key="close"
                      initial={{ rotate: -90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: 90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <X className="w-6 h-6 text-black" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="menu"
                      initial={{ rotate: 90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: -90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Menu className="w-6 h-6 text-black" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            </div>
          </div>
        </motion.div>
      </motion.nav>

      {/* Mobile Sidebar Navigation */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-md z-40 md:hidden"
              onClick={() => setIsOpen(false)}
            />

            {/* Sidebar */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{
                type: "spring",
                damping: 30,
                stiffness: 300
              }}
              className="fixed top-0 right-0 bottom-0 w-[85vw] max-w-sm glass-navbar shadow-2xl z-50 md:hidden overflow-hidden flex flex-col"
            >
              {/* Corner Plus Decorations */}
              <div className="corner-plus" style={{ top: '-8px', left: '-8px' }} />
              <div className="corner-plus" style={{ top: '-8px', right: '-8px' }} />
              <div className="corner-plus" style={{ bottom: '-8px', left: '-8px' }} />
              <div className="corner-plus" style={{ bottom: '-8px', right: '-8px' }} />

              {/* Sidebar Header */}
              <div className="flex items-center justify-between p-6 border-b border-black/10">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8">
                    <svg width="32" height="32" viewBox="0 0 40 40" fill="none">
                      <circle cx="20" cy="20" r="18" stroke="black" strokeWidth="1.5" fill="none" />
                      <path d="M20 8 L28 20 L20 32 L12 20 Z" fill="black" />
                      <circle cx="20" cy="20" r="3" fill="white" />
                    </svg>
                  </div>
                  <span
                    className="text-xl font-bold logo-text"
                    style={{ fontFamily: "'Comfortaa', cursive" }}
                  >
                    tablr.
                  </span>
                </div>
                <motion.button
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-xl hover:bg-black/5 transition-colors"
                  whileTap={{ scale: 0.9 }}
                >
                  <X className="w-5 h-5 text-black" />
                </motion.button>
              </div>

              {/* Sidebar Content */}
              <div className="flex-1 overflow-y-auto px-6 py-6">
                <div className="space-y-2 mb-8">
                  {navItems.map((item, idx) => {
                    const isActive = pathname === item.href
                    return (
                      <motion.div
                        key={item.href}
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.06, duration: 0.4 }}
                      >
                        <button
                          onClick={() => {
                            setPathname(item.href)
                            setIsOpen(false)
                          }}
                          className={`w-full text-left px-5 py-3.5 text-base font-medium rounded-xl transition-all ${isActive
                              ? "text-black bg-black/10 font-semibold border border-black/10"
                              : "text-zinc-600 hover:text-black hover:bg-white/60"
                            }`}
                          style={{ fontFamily: "'Geist', sans-serif" }}
                        >
                          {item.label}
                        </button>
                      </motion.div>
                    )
                  })}
                </div>

                {/* Mobile Auth Buttons */}
                <div className="space-y-3 pt-6 border-t border-black/10">
                  {user ? (
                    <>
                      {/* User info for mobile */}
                      <div className="flex items-center space-x-3 px-5 py-3.5 rounded-xl bg-black/5 border border-black/10">
                        <User className="w-5 h-5 text-black" />
                        <div className="flex-1">
                          <p className="text-base font-medium text-black" style={{ fontFamily: "'Geist', sans-serif" }}>
                            {user.name || 'User'}
                          </p>
                          <p className="text-sm text-zinc-600" style={{ fontFamily: "'Geist', sans-serif" }}>
                            {user.email}
                          </p>
                        </div>
                      </div>
                      <Link href="/dashboard" onClick={() => setIsOpen(false)}>
                        <motion.button
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.35 }}
                          className="w-full px-5 py-3.5 text-center text-base font-medium text-zinc-700 rounded-xl border-2 border-black/10 hover:bg-white/60 hover:border-black/20 transition-all"
                          style={{ fontFamily: "'Geist', sans-serif" }}
                        >
                          Dashboard
                        </motion.button>
                      </Link>
                      <motion.button
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        onClick={() => {
                          signOut()
                          setIsOpen(false)
                        }}
                        className="w-full px-5 py-3.5 text-center text-base font-medium text-red-600 rounded-xl border-2 border-red-200 hover:bg-red-50 transition-all flex items-center justify-center space-x-2"
                        style={{ fontFamily: "'Geist', sans-serif" }}
                      >
                        <LogOut className="w-5 h-5" />
                        <span>Sign Out</span>
                      </motion.button>
                    </>
                  ) : (
                    <>
                      <Link href="/auth/login" onClick={() => setIsOpen(false)}>
                        <motion.button
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.35 }}
                          className="w-full px-5 py-3.5 text-center text-base font-medium text-zinc-700 rounded-xl border-2 border-black/10 hover:bg-white/60 hover:border-black/20 transition-all"
                          style={{ fontFamily: "'Geist', sans-serif" }}
                        >
                          Sign In
                        </motion.button>
                      </Link>
                      <Link href="/auth/signup" onClick={() => setIsOpen(false)}>
                        <motion.button
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.4 }}
                          className="w-full px-5 py-3.5 text-center text-base font-semibold text-white bg-black rounded-xl hover:bg-zinc-800 hover:shadow-xl transition-all"
                          style={{ fontFamily: "'Geist', sans-serif" }}
                        >
                          Get Started
                        </motion.button>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}