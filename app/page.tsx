"use client"

import { motion, useScroll, useTransform } from "framer-motion"
import { useEffect, useRef, useState } from "react"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { TableGridSVG } from "@/components/svgs/table-grid"
import { SystematicPatternSVG } from "@/components/svgs/systematic-pattern"
import {
  Calendar,
  Clock,
  Users,
  BookOpen,
  Zap,
  CheckCircle2,
  ArrowRight,
  Grid3x3,
  LayoutGrid,
  BarChart3,
  ChevronRight,
  Table2,
} from "lucide-react"
import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { InteractiveGridPattern } from "@/components/ui/interactive-grid-pattern"
import { cn } from "@/lib/utils"
import { AnimatedGradientText } from "@/components/ui/animated-gradient-text"

import localFont from 'next/font/local'

export const comfortaa = localFont({
  src: "../font/comfortaa.ttf"
})

export default function Home() {
  const heroRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  })
  const heroMessages = [
    {
      heading: "Stop Wrestling with Excel. Start Managing with",
      highlight: "tablr.",
      subHeading:
        "The all-in-one platform that automates timetables, evaluations, and everything in between—so your institution runs smoother than ever.",
    },
    {
      heading: "From Spreadsheet Chaos to Campus Control",
      highlight: "tablr.",
      subHeading:
        "tablr. replaces endless Excel files with intelligent automation. Generate timetables, evaluate answer sheets with AI, and manage resources—all in one place.",
    },
    {
      heading: "The Last Software Your Institution Will Ever Need",
      highlight: "tablr.",
      subHeading:
        "Automate timetabling, syllabus tracking, exam management, and evaluations. Say goodbye to Excel hell. Say hello to tablr.",
    },
    {
      heading: "Your Institution Deserves Better Than Spreadsheets",
      highlight: "tablr.",
      subHeading:
        "Purpose-built for colleges and universities. Automate complex tasks, eliminate manual work, and give your staff their time back.",
    },
    {
      heading: "Excel Can't Do This.",
      highlight: "tablr.",
      subHeading:
        "AI-powered evaluations. Automatic timetabling. Instant marksheets. All the tools modern institutions need, zero spreadsheets required.",
    },
  ];

  const [msg, setMsg] = useState(heroMessages[0]); // SSR-safe fallback

  useEffect(() => {
    const random = heroMessages[Math.floor(Math.random() * heroMessages.length)];
    setMsg(random);
  }, []);



  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"])
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0])




  const features = [
    {
      icon: Calendar,
      title: "Smart Scheduling",
      description: "Generate perfect timetables in seconds with AI-powered optimization",
    },
    {
      icon: Users,
      title: "Faculty Management",
      description: "Organize and manage faculty assignments seamlessly",
    },
    {
      icon: BookOpen,
      title: "Course Organization",
      description: "Systematically organize courses, programs, and semesters",
    },
    {
      icon: Clock,
      title: "Time Slot Management",
      description: "Flexible time slot configuration for any schedule",
    },
    {
      icon: Grid3x3,
      title: "Systematic Structure",
      description: "Maintain data in organized tables with precision",
    },
    {
      icon: Zap,
      title: "Lightning Fast",
      description: "Generate complex timetables in just seconds",
    },
  ]

  const stats = [
    { value: "99.9%", label: "Uptime" },
    { value: "10K+", label: "Timetables Created" },
    { value: "500+", label: "Universities" },
    { value: "50K+", label: "Active Users" },
  ]

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section
        ref={heroRef}
        className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-b from-white to-zinc-50"
      >

        {/* Background Grid Pattern */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute inset-0">
            <InteractiveGridPattern
              className={cn(
                "w-full h-full skew-y-12 opacity-60",
                "[mask-image:radial-gradient(600px_circle_at_center,white,transparent)]"
              )}
            />
          </div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          <div className="text-center">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center rounded-full text-sm font-medium mb-2 "
            >
              <div className="group relative mx-auto flex items-center justify-center rounded-full px-4 py-1.5 shadow-[inset_0_-8px_10px_#8fdfff1f] transition-shadow duration-500 ease-out hover:shadow-[inset_0_-5px_10px_#8fdfff3f]">
                <span
                  className={cn(
                    "animate-gradient absolute inset-0 block h-full w-full rounded-[inherit] bg-gradient-to-r from-[#ffaa40]/50 via-[#9c40ff]/50 to-[#ffaa40]/50 bg-[length:300%_100%] p-[1px]"
                  )}
                  style={{
                    WebkitMask:
                      "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                    WebkitMaskComposite: "destination-out",
                    mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                    maskComposite: "subtract",
                    WebkitClipPath: "padding-box",
                  }}
                />
                <Table2 size={10} /> <hr className="mx-2 h-4 w-px shrink-0 bg-neutral-500" />
                <AnimatedGradientText className={`text-sm font-bold ${comfortaa.className} `}>
                  systematic. precise. powerful.
                </AnimatedGradientText>
                <ChevronRight className="ml-1 size-4 stroke-neutral-500 transition-transform duration-300 ease-in-out group-hover:translate-x-0.5" />
              </div>
            </motion.div>

            {/* Main Heading */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-5xl md:text-7xl font-bold text-black mb-6 leading-tight"
            >
              <span>{msg.heading} </span>

              {/* Highlighted tablr. + underline */}
              <span className="relative inline-block ml-2">
                <span className={`relative z-10 inline-block ${comfortaa.className}`}>
                  {msg.highlight}
                </span>
                <motion.span
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 1, delay: 1 }}
                  className="absolute left-0 bottom-0 h-[6px] bg-black/10 rounded-md"
                />
              </span>
            </motion.h1>

            {/* Subheading */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-xl md:text-2xl text-zinc-600 mb-12 max-w-3xl mx-auto"
            >
              {msg.subHeading}
            </motion.p>



            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link href="/auth/signup">
                <Button size="lg" className="group">
                  Get Started Free
                  <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/features">
                <Button size="lg" variant="outline">
                  Explore Features
                </Button>
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8"
            >
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: 1 + index * 0.1 }}
                  className="text-center"
                >
                  <div className="text-4xl md:text-5xl font-bold text-black mb-2">
                    {stat.value}
                  </div>
                  <div className="text-sm text-zinc-600 uppercase tracking-wider">
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-6 h-10 border-2 border-black rounded-full flex items-start justify-center p-2"
          >
            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-1 h-3 bg-black rounded-full"
            />
          </motion.div>
        </motion.div>
      </section>


      {/* Features Section */}
      <section className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-20"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-black mb-4">
              Everything You Need
            </h2>
            <p className="text-xl text-zinc-600 max-w-2xl mx-auto">
              Powerful tools designed for systematic data organization and
              efficient timetable management
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="group p-8 border border-zinc-200 rounded-lg hover:border-black transition-all hover:shadow-lg"
              >
                <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-black mb-2">
                  {feature.title}
                </h3>
                <p className="text-zinc-600">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-32 bg-zinc-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-20"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-black mb-4">
              How It Works
            </h2>
            <p className="text-xl text-zinc-600 max-w-2xl mx-auto">
              Three simple steps to transform your scheduling process
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              {
                step: "01",
                title: "Configure Your Data",
                description:
                  "Set up your programs, courses, faculty, and time slots in our systematic interface",
              },
              {
                step: "02",
                title: "Generate Timetable",
                description:
                  "Let our intelligent system create the perfect schedule in seconds",
              },
              {
                step: "03",
                title: "Export & Share",
                description:
                  "Download, print, or share your timetable with your team instantly",
              },
            ].map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                className="relative"
              >
                <div className="text-6xl font-bold text-zinc-200 mb-4">
                  {item.step}
                </div>
                <h3 className="text-2xl font-semibold text-black mb-3">
                  {item.title}
                </h3>
                <p className="text-zinc-600">{item.description}</p>
                {index < 2 && (
                  <div className="hidden md:block absolute top-12 -right-6 text-zinc-300">
                    <ArrowRight className="w-8 h-8" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 bg-black text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Ready to Transform Your Scheduling?
            </h2>
            <p className="text-xl text-zinc-400 mb-8">
              Join hundreds of universities already using tablr to organize
              their academic data systematically
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/auth/signup">
                <Button size="lg" variant="outline" className="bg-white text-black hover:bg-zinc-100">
                  Start Free Trial
                </Button>
              </Link>
              <Link href="/pricing">
                <Button size="lg" variant="ghost" className="text-white border-white hover:bg-white/10">
                  View Pricing
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
