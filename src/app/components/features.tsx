"use client"

import { Github, Code, Headphones, Zap, Brain, Sparkles, Shield, Globe, Cpu, Rocket, Cloud, Database, Users, Lock, Check, Star, ArrowRight, Linkedin, Mail, ExternalLink, ArrowRightCircle } from "lucide-react"
import { motion } from "framer-motion"
import { Button } from "~/components/ui/button"
import Link from "next/link"
import { DeveloperSection } from "./developer-section"

const features = [
  {
    icon: Github,
    title: "Repository Analysis",
    description: "Connect any GitHub repository and get AI-powered insights into your codebase structure and recent changes.",
    color: "from-purple-500 to-purple-600",
    bgColor: "bg-purple-500/10"
  },
  {
    icon: Code,
    title: "AI-Powered Q&A",
    description: "Ask questions about your code in natural language and get intelligent, contextual answers from our advanced AI.",
    color: "from-blue-500 to-blue-600",
    bgColor: "bg-blue-500/10"
  },
  {
    icon: Headphones,
    title: "Meeting Transcription",
    description: "Upload meeting recordings and get AI-powered summaries, action items, and key insights automatically.",
    color: "from-cyan-500 to-cyan-600",
    bgColor: "bg-cyan-500/10"
  },
  {
    icon: Brain,
    title: "Smart Code Understanding",
    description: "Our AI understands your codebase context and provides intelligent suggestions and explanations.",
    color: "from-emerald-500 to-emerald-600",
    bgColor: "bg-emerald-500/10"
  },
  {
    icon: Cloud,
    title: "Cloud Hosting",
    description: "Own your components, projects, and assets – all securely stored in the cloud with instant access.",
    color: "from-indigo-500 to-indigo-600",
    bgColor: "bg-indigo-500/10"
  },
  {
    icon: Database,
    title: "Data Collection",
    description: "Collect and analyze form data with email notifications and real-time insights from your applications.",
    color: "from-pink-500 to-pink-600",
    bgColor: "bg-pink-500/10"
  }
]

const workflowSteps = [
  {
    step: "01",
    title: "Connect Repository",
    description: "Link your GitHub repository with a single click. We support both public and private repositories.",
    icon: Github,
    color: "from-purple-500 to-purple-600"
  },
  {
    step: "02",
    title: "AI Analysis",
    description: "Our AI analyzes your codebase, understands the structure, and creates intelligent insights.",
    icon: Brain,
    color: "from-blue-500 to-blue-600"
  },
  {
    step: "03",
    title: "Get Insights",
    description: "Ask questions, get code explanations, and receive actionable insights to improve your development.",
    icon: Zap,
    color: "from-pink-500 to-pink-600"
  }
]

const pricingPlans = [
  {
    name: "Starter",
    price: "Free",
    description: "Perfect for individual developers getting started",
    features: [
      "50 credits included",
      "Basic repository analysis",
      "Code Q&A (up to 25 questions)",
      "Meeting transcription (up to 15 min)",
      "Community support",
      "Basic analytics"
    ],
    popular: false,
    cta: "Get Started Free",
    href: "/sign-up"
  },
  {
    name: "Developer",
    price: "₹300",
    period: "/month",
    description: "For professional developers and small teams",
    features: [
      "100 credits per month",
      "Unlimited repository analyses",
      "Advanced AI Q&A",
      "Meeting transcription (up to 1 hour)",
      "Priority support",
      "Advanced analytics",
      "Team collaboration",
      "API access"
    ],
    popular: true,
    cta: "Start Developer Plan",
    href: "/sign-up"
  },
  {
    name: "Team",
    price: "₹900",
    period: "/month",
    description: "For growing teams and organizations",
    features: [
      "300 credits per month",
      "Everything in Developer",
      "Unlimited meeting transcription",
      "Dedicated support",
      "Custom integrations",
      "SLA guarantees",
      "Team management",
      "Advanced reporting"
    ],
    popular: false,
    cta: "Start Team Plan",
    href: "/sign-up"
  }
]

export function Features() {
  return (
    <>
      <section id="features" className="relative w-full py-24 lg:py-32 overflow-hidden bg-white">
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
                <span>Powerful Features</span>
              </motion.div>
              <h2 className="text-4xl font-bold tracking-tight sm:text-6xl text-gray-900">
                Everything You Need to
                <br />
                <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Build Better
                </span>
              </h2>
              <p className="max-w-[900px] text-lg text-gray-600 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Victoria AI combines powerful AI capabilities with a seamless user experience to revolutionize your development workflow.
              </p>
            </motion.div>
          </motion.div>

          {/* Workflow Steps */}
          <motion.div 
            className="mb-20"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            viewport={{ once: true }}
          >
            <div className="max-w-6xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {workflowSteps.map((step, index) => (
                  <motion.div
                    key={step.step}
                    className="relative group"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: index * 0.2 }}
                    viewport={{ once: true }}
                  >
                    {/* Connection Line */}
                    {index < workflowSteps.length - 1 && (
                      <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500 transform -translate-y-1/2 z-0" />
                    )}
                    
                    <motion.div 
                      className="relative bg-white rounded-2xl border border-gray-200 p-8 shadow-lg hover:shadow-xl transition-all duration-300 group-hover:scale-105"
                      whileHover={{ y: -5 }}
                    >
                      {/* Step Number */}
                      <div className="absolute -top-4 left-8">
                        <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                          {step.step}
                        </div>
                      </div>
                      
                      {/* Icon */}
                      <motion.div 
                        className={`w-16 h-16 rounded-xl bg-gradient-to-r ${step.color} flex items-center justify-center mb-6`}
                        whileHover={{ rotate: 5, scale: 1.1 }}
                        transition={{ duration: 0.3 }}
                      >
                        <step.icon className="h-8 w-8 text-white" />
                      </motion.div>
                      
                      {/* Content */}
                      <h3 className="text-xl font-bold text-gray-900 mb-3">{step.title}</h3>
                      <p className="text-gray-600 leading-relaxed">{step.description}</p>
                      
                      {/* Arrow for mobile */}
                      {index < workflowSteps.length - 1 && (
                        <div className="md:hidden flex justify-center mt-6">
                          <ArrowRightCircle className="h-6 w-6 text-purple-500" />
                        </div>
                      )}
                    </motion.div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
          
          <motion.div 
            className="mx-auto grid max-w-7xl grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            viewport={{ once: true }}
          >
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                className="group relative"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <motion.div 
                  className="relative flex flex-col space-y-6 rounded-2xl border border-gray-200 bg-white p-8 shadow-lg hover:shadow-xl transition-all duration-300 card-hover"
                  whileHover={{ 
                    scale: 1.02,
                    y: -5,
                    transition: { duration: 0.3 }
                  }}
                >
                  <motion.div 
                    className={`rounded-xl ${feature.bgColor} p-4 w-fit`}
                    whileHover={{ 
                      scale: 1.1,
                      transition: { duration: 0.3 }
                    }}
                  >
                    <feature.icon className="h-8 w-8 text-gray-700" />
                  </motion.div>
                  
                  <div className="space-y-3">
                    <h3 className="text-xl font-bold text-gray-900">{feature.title}</h3>
                    <p className="text-gray-600 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </motion.div>
              </motion.div>
            ))}
          </motion.div>

          {/* Additional Benefits Section */}
          <motion.div 
            className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            viewport={{ once: true }}
          >
            <div className="text-center space-y-4">
              <div className="mx-auto w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center">
                <Users className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">10,000+ Developers</h3>
              <p className="text-gray-600">Trust Victoria AI for their development needs</p>
            </div>
            
            <div className="text-center space-y-4">
              <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                <Lock className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">Enterprise Security</h3>
              <p className="text-gray-600">Bank-level security for your code and data</p>
            </div>
            
            <div className="text-center space-y-4">
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <Zap className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">Lightning Fast</h3>
              <p className="text-gray-600">Built for speed and performance</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="relative w-full py-24 lg:py-32 overflow-hidden bg-gray-50">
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
                <Star className="h-4 w-4" />
                <span>Simple Pricing</span>
              </motion.div>
              <h2 className="text-4xl font-bold tracking-tight sm:text-6xl text-gray-900">
                Choose Your
                <br />
                <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Perfect Plan
                </span>
              </h2>
              <p className="max-w-[900px] text-lg text-gray-600 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Start free and scale as you grow. Each credit allows you to index 1 file in a repository. 1 credit = ₹3.
              </p>
            </motion.div>
          </motion.div>

          <motion.div 
            className="mx-auto grid max-w-7xl grid-cols-1 gap-8 md:grid-cols-3"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            viewport={{ once: true }}
          >
            {pricingPlans.map((plan, index) => (
              <motion.div
                key={plan.name}
                className="relative"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2 rounded-full text-sm font-medium">
                      Most Popular
                    </span>
                  </div>
                )}
                
                <motion.div 
                  className={`relative h-full rounded-2xl border bg-white p-8 shadow-lg hover:shadow-xl transition-all duration-300 card-hover ${
                    plan.popular ? 'border-purple-500 ring-2 ring-purple-500/20' : 'border-gray-200'
                  }`}
                  whileHover={{ 
                    scale: 1.02,
                    y: -5,
                    transition: { duration: 0.3 }
                  }}
                >
                  <div className="text-center mb-8">
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                    <div className="flex items-baseline justify-center gap-1 mb-4">
                      <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                      {plan.period && (
                        <span className="text-gray-600">{plan.period}</span>
                      )}
                    </div>
                    <p className="text-gray-600">{plan.description}</p>
                  </div>

                  <div className="space-y-4 mb-8">
                    {plan.features.map((feature, featureIndex) => (
                      <div key={featureIndex} className="flex items-center gap-3">
                        <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                        <span className="text-gray-700">{feature}</span>
                      </div>
                    ))}
                  </div>

                  <Button 
                    className={`w-full ${
                      plan.popular 
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white' 
                        : 'bg-gray-900 hover:bg-gray-800 text-white'
                    }`}
                    asChild
                  >
                    <Link href={plan.href}>
                      {plan.cta}
                    </Link>
                  </Button>
                </motion.div>
              </motion.div>
            ))}
          </motion.div>

          {/* Credit System Explanation */}
          <motion.div 
            className="mt-16 text-center"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            viewport={{ once: true }}
          >
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-8 border border-purple-200/30">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">How Credits Work</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                <div className="space-y-2">
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto">
                    <span className="text-purple-600 font-bold text-lg">1</span>
                  </div>
                  <h4 className="font-medium text-gray-900">1 Credit = 1 File</h4>
                  <p className="text-sm text-gray-600">Each credit allows you to index one file in your repository</p>
                </div>
                <div className="space-y-2">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                    <span className="text-blue-600 font-bold text-lg">₹3</span>
                  </div>
                  <h4 className="font-medium text-gray-900">₹3 per Credit</h4>
                  <p className="text-sm text-gray-600">Affordable pricing at just ₹3 per credit</p>
                </div>
                <div className="space-y-2">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                    <span className="text-green-600 font-bold text-lg">∞</span>
                  </div>
                  <h4 className="font-medium text-gray-900">Unlimited Usage</h4>
                  <p className="text-sm text-gray-600">Use credits for analysis, Q&A, and transcription</p>
                </div>
              </div>
              <div className="mt-6 p-4 bg-white rounded-lg border border-gray-200">
                <p className="text-sm text-gray-600">
                  <strong>Example:</strong> If your project has 100 files, you'll need 100 credits (₹300) to index it completely.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Developer Section */}
      <DeveloperSection />
    </>
  )
}

