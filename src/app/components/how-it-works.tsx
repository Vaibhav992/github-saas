"use client"

import { Button } from "~/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "~/components/ui/card"
import { Github, MessageSquare, FileAudio, ArrowRight, Sparkles, Zap, Brain, CheckCircle } from "lucide-react"
import { motion } from "framer-motion"
import Link from "next/link"

const steps = [
  {
    icon: Github,
    step: "01",
    title: "Connect Your Repository",
    description: "Simply paste your GitHub repository URL and let Victoria AI analyze your codebase structure and recent changes.",
    color: "from-purple-500 to-purple-600",
    bgColor: "bg-purple-100",
    delay: 0
  },
  {
    icon: MessageSquare,
    step: "02", 
    title: "Ask Questions Naturally",
    description: "Ask questions about your code in plain English. Our AI understands context and provides intelligent, accurate answers.",
    color: "from-blue-500 to-blue-600",
    bgColor: "bg-blue-100",
    delay: 0.2
  },
  {
    icon: FileAudio,
    step: "03",
    title: "Get Meeting Insights",
    description: "Upload meeting recordings and receive AI-powered transcriptions with summaries, action items, and key insights.",
    color: "from-cyan-500 to-cyan-600",
    bgColor: "bg-cyan-100",
    delay: 0.4
  }
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative w-full py-24 lg:py-32 overflow-hidden bg-gray-50">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(0,0,0,0.15) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }} />
      </div>

      <div className="container px-4 md:px-6 relative z-10">
        <motion.div 
          className="flex flex-col items-center justify-center space-y-6 text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <motion.div 
            className="space-y-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
          >
            <motion.div 
              className="inline-flex items-center gap-2 px-4 py-2 bg-purple-100 border border-purple-200 rounded-full text-purple-700 text-sm font-medium"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.2 }}
            >
              <Sparkles className="h-4 w-4" />
              <span>How It Works</span>
            </motion.div>
            <h2 className="text-4xl font-bold tracking-tight sm:text-6xl text-gray-900">
              Get Started in
              <br />
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                3 Simple Steps
              </span>
            </h2>
            <p className="max-w-[900px] text-lg text-gray-600 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
              Victoria AI makes it incredibly easy to get insights from your code and meetings. No complex setup required.
            </p>
          </motion.div>
        </motion.div>
        
        <motion.div 
          className="mx-auto grid max-w-6xl grid-cols-1 gap-8 md:grid-cols-3"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          viewport={{ once: true }}
        >
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              className="group relative"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: step.delay }}
              viewport={{ once: true }}
            >
              <motion.div 
                className="relative h-full"
                whileHover={{ 
                  scale: 1.02,
                  y: -5,
                  transition: { duration: 0.3 }
                }}
              >
                <Card className="h-full bg-white border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardHeader className="flex flex-row items-start gap-4 pb-4">
                    <div className="flex items-center gap-3">
                      <motion.div 
                        className={`rounded-xl ${step.bgColor} p-3`}
                        whileHover={{ 
                          scale: 1.1,
                          transition: { duration: 0.3 }
                        }}
                      >
                        <step.icon className="h-6 w-6 text-gray-700" />
                      </motion.div>
                      <div className="text-3xl font-bold text-gray-300">{step.step}</div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <CardTitle className="text-xl font-bold text-gray-900 mb-3">{step.title}</CardTitle>
                    <p className="text-gray-600 leading-relaxed">
                      {step.description}
                    </p>
                  </CardContent>
                  <CardFooter className="pt-4">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Ready to use</span>
                    </div>
                  </CardFooter>
                </Card>
              </motion.div>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA Section */}
        <motion.div 
          className="mt-16 text-center"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          viewport={{ once: true }}
        >
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-8 md:p-12 text-white">
            <h3 className="text-2xl md:text-3xl font-bold mb-4">Ready to Transform Your Development Workflow?</h3>
            <p className="text-lg text-purple-100 mb-6 max-w-2xl mx-auto">
              Join thousands of developers who are already using Victoria AI to build better, faster, and smarter.
            </p>
            <Button size="lg" className="bg-white text-purple-600 hover:bg-gray-100 text-lg px-8 py-6" asChild>
              <Link href="/sign-in">
                <Zap className="mr-2 h-5 w-5" />
                Start Building with AI
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

