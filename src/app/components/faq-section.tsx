"use client"

import { motion } from "framer-motion"
import { ChevronDown, HelpCircle, CreditCard, Zap, Users, Shield, Globe, Mail, Linkedin } from "lucide-react"
import { useState } from "react"

const faqs = [
  {
    question: "What is Victoria AI and how does it work?",
    answer: "Victoria AI is an intelligent development assistant that analyzes your GitHub repositories, provides AI-powered code insights, answers questions about your codebase, and transcribes meeting recordings. Simply connect your repository, and our AI will help you understand, maintain, and improve your code.",
    icon: HelpCircle,
    category: "general"
  },
  {
    question: "How does the credit system work?",
    answer: "Our credit system is simple: 1 credit = 1 file indexed in your repository. Each credit costs ₹3. For example, if your project has 100 files, you'll need 100 credits (₹300) to index it completely. Credits are used for repository analysis, AI Q&A, and meeting transcription.",
    icon: CreditCard,
    category: "pricing"
  },
  {
    question: "What types of repositories can Victoria AI analyze?",
    answer: "Victoria AI can analyze any public or private GitHub repository. We support all major programming languages including JavaScript, TypeScript, Python, Java, C++, Go, Rust, and many more. The AI adapts to your specific codebase and technology stack.",
    icon: Globe,
    category: "technical"
  },
  {
    question: "How accurate are the AI responses?",
    answer: "Victoria AI uses advanced language models trained on millions of code examples. The responses are highly accurate and contextual to your specific codebase. The AI understands your project structure, dependencies, and coding patterns to provide relevant and helpful answers.",
    icon: Zap,
    category: "technical"
  },
  {
    question: "Can I use Victoria AI with my team?",
    answer: "Yes! Our Team plan supports collaboration with multiple team members. You can share insights, Q&A sessions, and meeting transcriptions with your team. Each team member can access the same repository analysis and contribute to the knowledge base.",
    icon: Users,
    category: "collaboration"
  },
  {
    question: "Is my code and data secure?",
    answer: "Absolutely. We take security seriously. All data is encrypted in transit and at rest. We use enterprise-grade security measures and never store your actual code files. We only analyze and index the structure and content for AI processing.",
    icon: Shield,
    category: "security"
  },
  {
    question: "How long does it take to analyze a repository?",
    answer: "Analysis time depends on repository size. Small repositories (under 100 files) are typically analyzed in 1-2 minutes. Larger repositories may take 5-10 minutes. You'll receive a notification when analysis is complete.",
    icon: Zap,
    category: "technical"
  },
  {
    question: "Can I ask questions about specific files or functions?",
    answer: "Yes! You can ask questions about specific files, functions, classes, or any part of your codebase. The AI understands the context and can provide detailed explanations, suggest improvements, or help debug issues.",
    icon: HelpCircle,
    category: "general"
  },
  {
    question: "What happens if I run out of credits?",
    answer: "When you run out of credits, you can purchase more at any time. Your existing analyses and Q&A history remain accessible. You can also upgrade your plan to get more credits per month.",
    icon: CreditCard,
    category: "pricing"
  },
  {
    question: "Do you offer refunds?",
    answer: "We offer a 7-day money-back guarantee for all paid plans. If you're not satisfied with Victoria AI, contact our support team and we'll process a full refund.",
    icon: CreditCard,
    category: "pricing"
  },
  {
    question: "Can I export my analysis results?",
    answer: "Yes, you can export analysis results, Q&A sessions, and meeting transcriptions in various formats including PDF, JSON, and CSV. This is available on all paid plans.",
    icon: Globe,
    category: "technical"
  },
  {
    question: "Is there an API available?",
    answer: "Yes! We provide a REST API that allows you to integrate Victoria AI into your existing workflows, CI/CD pipelines, or custom applications. API access is included in our Developer and Team plans.",
    icon: Zap,
    category: "technical"
  }
]

const categories = [
  { id: "all", name: "All Questions", icon: HelpCircle },
  { id: "general", name: "General", icon: HelpCircle },
  { id: "pricing", name: "Pricing & Credits", icon: CreditCard },
  { id: "technical", name: "Technical", icon: Zap },
  { id: "security", name: "Security", icon: Shield },
  { id: "collaboration", name: "Team & Collaboration", icon: Users }
]

export function FAQSection() {
  const [activeCategory, setActiveCategory] = useState("all")
  const [openItems, setOpenItems] = useState<number[]>([])

  const filteredFaqs = activeCategory === "all" 
    ? faqs 
    : faqs.filter(faq => faq.category === activeCategory)

  const toggleItem = (index: number) => {
    setOpenItems(prev => 
      prev.includes(index) 
        ? prev.filter(i => i !== index)
        : [...prev, index]
    )
  }

  return (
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
              <HelpCircle className="h-4 w-4" />
              <span>Frequently Asked Questions</span>
            </motion.div>
            <h2 className="text-4xl font-bold tracking-tight sm:text-6xl text-gray-900">
              Got Questions?
              <br />
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                We've Got Answers
              </span>
            </h2>
            <p className="max-w-[900px] text-lg text-gray-600 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
              Everything you need to know about Victoria AI. Can't find what you're looking for? 
              <a href="mailto:vaibhav200345@gmail.com" className="text-purple-600 hover:text-purple-700 font-medium ml-1">
                Contact us directly
              </a>
            </p>
          </motion.div>
        </motion.div>

        {/* Category Filter */}
        <motion.div 
          className="flex flex-wrap justify-center gap-4 mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          viewport={{ once: true }}
        >
          {categories.map((category) => {
            const IconComponent = category.icon
            return (
              <motion.button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all duration-300 hover:scale-105 ${
                  activeCategory === category.id
                    ? 'bg-purple-600 text-white border-purple-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-purple-300'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <IconComponent className="h-4 w-4" />
                <span className="text-sm font-medium">{category.name}</span>
              </motion.button>
            )
          })}
        </motion.div>

        {/* FAQ Items */}
        <motion.div 
          className="max-w-4xl mx-auto space-y-4"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          viewport={{ once: true }}
        >
          {filteredFaqs.map((faq, index) => {
            const IconComponent = faq.icon
            const isOpen = openItems.includes(index)
            
            return (
              <motion.div
                key={index}
                className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <motion.button
                  onClick={() => toggleItem(index)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 rounded-2xl transition-colors duration-200"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-purple-100">
                      <IconComponent className="h-5 w-5 text-purple-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 pr-4">
                      {faq.question}
                    </h3>
                  </div>
                  <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <ChevronDown className="h-5 w-5 text-gray-500 flex-shrink-0" />
                  </motion.div>
                </motion.button>
                
                <motion.div
                  initial={false}
                  animate={{ 
                    height: isOpen ? "auto" : 0,
                    opacity: isOpen ? 1 : 0
                  }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <div className="px-6 pb-4">
                    <p className="text-gray-600 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                </motion.div>
              </motion.div>
            )
          })}
        </motion.div>

        {/* Contact CTA */}
        <motion.div 
          className="text-center mt-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          viewport={{ once: true }}
        >
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-8 border border-purple-200/30">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Still have questions?</h3>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              Can't find the answer you're looking for? We're here to help! 
              Reach out to us and we'll get back to you as soon as possible.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a 
                href="mailto:vaibhav200345@gmail.com"
                className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-all duration-300 hover:scale-105"
              >
                <Mail className="h-4 w-4" />
                <span>Email Us</span>
              </a>
              <a 
                href="https://www.linkedin.com/in/vaibhav-sharma-6401b4214/"
                target="_blank"
                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all duration-300 hover:scale-105"
              >
                <Linkedin className="h-4 w-4" />
                <span>Connect on LinkedIn</span>
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
