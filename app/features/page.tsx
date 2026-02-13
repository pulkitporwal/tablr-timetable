"use client"

import { motion } from "framer-motion"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import {
  Calendar,
  Clock,
  Users,
  BookOpen,
  Zap,
  Grid3x3,
  BarChart3,
  Download,
  Share2,
  Settings,
  Shield,
  Lock,
  CheckCircle2,
  ArrowRight,
} from "lucide-react"
import Link from "next/link"

export default function FeaturesPage() {
  const mainFeatures = [
    {
      icon: Calendar,
      title: "Intelligent Timetable Generation",
      description:
        "Generate perfect weekly timetables in seconds using our advanced algorithm that considers all constraints and preferences.",
      highlights: [
        "Automatic conflict detection",
        "Multi-program support",
        "Faculty availability management",
        "Room assignment optimization",
      ],
    },
    {
      icon: Grid3x3,
      title: "Systematic Data Organization",
      description:
        "Maintain all your academic data in organized tables. Programs, courses, faculty, and time slots - all systematically structured.",
      highlights: [
        "Structured data tables",
        "Bulk import/export",
        "Data validation",
        "Version control",
      ],
    },
    {
      icon: Users,
      title: "Comprehensive Faculty Management",
      description:
        "Manage faculty assignments, availability, and preferences with ease. Track workload and ensure balanced distribution.",
      highlights: [
        "Faculty profiles",
        "Availability tracking",
        "Workload management",
        "Assignment history",
      ],
    },
    {
      icon: BookOpen,
      title: "Course & Program Management",
      description:
        "Organize courses by programs, semesters, and sections. Link courses to programs and manage prerequisites efficiently.",
      highlights: [
        "Program hierarchy",
        "Course categorization",
        "Semester organization",
        "Section management",
      ],
    },
    {
      icon: Clock,
      title: "Flexible Time Slot Configuration",
      description:
        "Create custom time slots that match your institution's schedule. Support for different durations and free slots.",
      highlights: [
        "Custom time slots",
        "Multiple durations",
        "Free slot management",
        "Time slot templates",
      ],
    },
    {
      icon: Download,
      title: "Export & Sharing",
      description:
        "Export timetables in multiple formats. Share with faculty, students, and administrators instantly.",
      highlights: [
        "PDF export",
        "Excel export",
        "Image download",
        "Shareable links",
      ],
    },
  ]

  const additionalFeatures = [
    {
      icon: Shield,
      title: "Secure & Private",
      description: "Enterprise-grade security with role-based access control",
    },
    {
      icon: Settings,
      title: "Highly Customizable",
      description: "Configure every aspect to match your institution's needs",
    },
    {
      icon: BarChart3,
      title: "Analytics & Reports",
      description: "Track usage, generate reports, and analyze scheduling patterns",
    },
    {
      icon: Zap,
      title: "Lightning Fast",
      description: "Generate complex timetables in seconds, not hours",
    },
  ]

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-32 pb-20 bg-gradient-to-b from-white to-zinc-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-3xl mx-auto"
          >
            <h1 className="text-5xl md:text-6xl font-bold text-black mb-6">
              Powerful Features for
              <br />
              Modern Universities
            </h1>
            <p className="text-xl text-zinc-600 mb-8">
              Everything you need to organize your academic data systematically
              and generate perfect timetables
            </p>
            <Link href="/auth/signup">
              <Button size="lg">
                Get Started Free
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Main Features */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-32">
            {mainFeatures.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className={`flex flex-col ${
                  index % 2 === 0 ? "lg:flex-row" : "lg:flex-row-reverse"
                } items-center gap-12`}
              >
                <div className="flex-1">
                  <div className="w-16 h-16 bg-black rounded-lg flex items-center justify-center mb-6">
                    <feature.icon className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold text-black mb-4">
                    {feature.title}
                  </h2>
                  <p className="text-lg text-zinc-600 mb-6">
                    {feature.description}
                  </p>
                  <ul className="space-y-3">
                    {feature.highlights.map((highlight) => (
                      <li key={highlight} className="flex items-start">
                        <CheckCircle2 className="w-5 h-5 text-black mr-3 mt-0.5 flex-shrink-0" />
                        <span className="text-zinc-700">{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex-1 w-full">
                  <div className="aspect-video bg-zinc-100 rounded-lg border-2 border-zinc-200 flex items-center justify-center">
                    <div className="text-center text-zinc-400">
                      <feature.icon className="w-24 h-24 mx-auto mb-4 opacity-20" />
                      <p className="text-sm">Feature Preview</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Additional Features Grid */}
      <section className="py-20 bg-zinc-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-black mb-4">
              And So Much More
            </h2>
            <p className="text-xl text-zinc-600">
              Additional features that make tablr the complete solution
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {additionalFeatures.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="p-6 bg-white rounded-lg border border-zinc-200 hover:border-black transition-all"
              >
                <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-black mb-2">
                  {feature.title}
                </h3>
                <p className="text-zinc-600 text-sm">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-black text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Ready to Experience These Features?
            </h2>
            <p className="text-xl text-zinc-400 mb-8">
              Start your free trial today and see how tablr can transform your
              scheduling process
            </p>
            <Link href="/auth/signup">
              <Button size="lg" variant="outline" className="bg-white text-black hover:bg-zinc-100">
                Start Free Trial
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

