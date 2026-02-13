"use client"

import { motion } from "framer-motion"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { ArrowRight, Target, Users, Zap, CheckCircle2 } from "lucide-react"
import Link from "next/link"

export default function AboutPage() {
  const values = [
    {
      icon: Target,
      title: "Precision",
      description:
        "We believe in systematic organization and precision in every detail. Just like tables organize data, we organize your academic scheduling.",
    },
    {
      icon: Zap,
      title: "Efficiency",
      description:
        "Time is valuable. Our platform helps you generate perfect timetables in seconds, saving hours of manual work.",
    },
    {
      icon: Users,
      title: "Simplicity",
      description:
        "Complex problems deserve simple solutions. We've built tablr to be powerful yet intuitive, requiring minimal training.",
    },
  ]

  const milestones = [
    {
      year: "2024",
      title: "Founded",
      description: "tablr was born from the need for better academic scheduling tools",
    },
    {
      year: "2024",
      title: "First Launch",
      description: "Released our first version with intelligent timetable generation",
    },
    {
      year: "2024",
      title: "500+ Universities",
      description: "Reached 500+ universities using our platform worldwide",
    },
    {
      year: "2024",
      title: "10K+ Timetables",
      description: "Generated over 10,000 timetables for institutions globally",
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
              About tablr
            </h1>
            <p className="text-xl text-zinc-600">
              We're on a mission to transform how universities organize their
              academic data and schedule their classes
            </p>
          </motion.div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="space-y-6 text-lg text-zinc-700 leading-relaxed"
          >
            <p>
              tablr was born from a simple observation: universities spend
              countless hours manually creating class timetables, often
              resulting in conflicts, inefficiencies, and frustration. We
              believed there had to be a better way.
            </p>
            <p>
              Our name, "tablr," reflects our core philosophy. Just as tables
              organize data systematically, we help universities organize their
              academic information with precision and structure. Every piece of
              data—programs, courses, faculty, time slots—is maintained in a
              systematic, organized manner.
            </p>
            <p>
              We've built tablr to be more than just a scheduling tool. It's a
              comprehensive platform that understands the complexity of academic
              institutions while providing a simple, intuitive interface. Our
              black and white design philosophy mirrors our commitment to clarity
              and simplicity—no unnecessary complexity, just powerful tools that
              work.
            </p>
            <p>
              Today, tablr is trusted by hundreds of universities worldwide to
              manage their academic scheduling. We're proud of what we've built
              and excited about the future as we continue to innovate and improve
              the platform.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Values Section */}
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
              Our Values
            </h2>
            <p className="text-xl text-zinc-600">
              The principles that guide everything we do
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="p-8 bg-white rounded-lg border border-zinc-200"
              >
                <div className="w-16 h-16 bg-black rounded-lg flex items-center justify-center mb-6">
                  <value.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-semibold text-black mb-4">
                  {value.title}
                </h3>
                <p className="text-zinc-600">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Milestones Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-black mb-4">
              Our Journey
            </h2>
          </motion.div>

          <div className="space-y-8">
            {milestones.map((milestone, index) => (
              <motion.div
                key={milestone.year}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="flex items-start gap-6"
              >
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center">
                    <CheckCircle2 className="w-8 h-8 text-white" />
                  </div>
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold text-zinc-500 mb-1">
                    {milestone.year}
                  </div>
                  <h3 className="text-xl font-semibold text-black mb-2">
                    {milestone.title}
                  </h3>
                  <p className="text-zinc-600">{milestone.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20 bg-black text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Our Mission
            </h2>
            <p className="text-xl text-zinc-300 mb-8 leading-relaxed">
              To empower universities and colleges worldwide with systematic,
              efficient, and intelligent tools for academic scheduling. We
              believe that organizing data shouldn't be complicated—it should be
              systematic, precise, and effortless.
            </p>
            <Link href="/auth/signup">
              <Button size="lg" variant="outline" className="bg-white text-black hover:bg-zinc-100">
                Join Us on This Journey
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

