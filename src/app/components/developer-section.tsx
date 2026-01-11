"use client"

import { motion } from "framer-motion"
import { Linkedin, Mail, Github, ExternalLink, Sparkles } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

export function DeveloperSection() {
  return (
    <section className="relative w-full py-24 lg:py-32 overflow-hidden bg-white">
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
              <span>Meet the Developer</span>
            </motion.div>
            <h2 className="text-4xl font-bold tracking-tight sm:text-6xl text-gray-900">
              Developed with
              <br />
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Passion & Learning
              </span>
            </h2>
            <p className="max-w-[900px] text-lg text-gray-600 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
              Victoria AI is my first major project as a fresher developer, created with enthusiasm and a desire to learn and grow in the world of AI and software development.
            </p>
          </motion.div>
        </motion.div>

        <motion.div 
          className="max-w-4xl mx-auto"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          viewport={{ once: true }}
        >
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-3xl p-8 md:p-12 border border-purple-200/30">
            <div className="flex flex-col md:flex-row items-center gap-8">
              {/* Profile Image */}
              <motion.div 
                className="relative"
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.6 }}
                viewport={{ once: true }}
              >
                <div className="relative w-32 h-32 md:w-40 md:h-40">
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full p-1">
                    <div className="w-full h-full bg-white rounded-full p-2">
                      <div className="w-full h-full rounded-full overflow-hidden">
                        <Image
                          src="/vaibhav.png"
                          alt="Vaibhav Sharma"
                          width={160}
                          height={160}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Floating Elements */}
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.5s' }} />
                <div className="absolute -bottom-2 -left-2 w-4 h-4 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: '1s' }} />
              </motion.div>

              {/* Developer Info */}
              <motion.div 
                className="flex-1 text-center md:text-left"
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.8 }}
                viewport={{ once: true }}
              >
                <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Vaibhav Sharma</h3>
                <p className="text-lg text-gray-600 mb-4">Fresher Developer & AI Enthusiast</p>
                
                <p className="text-gray-700 leading-relaxed mb-6">
                  As a fresher developer, I'm excited to share my first major project with you! Victoria AI represents my journey into the world of AI and software development. 
                  While I'm just starting my career, I'm passionate about learning and creating solutions that can help other developers. 
                  This project is a testament to my eagerness to grow and contribute to the developer community.
                </p>

                {/* Social Links */}
                <div className="flex flex-wrap justify-center md:justify-start gap-4">
                  <Link 
                    href="https://www.linkedin.com/in/vaibhav-sharma-6401b4214/" 
                    target="_blank"
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all duration-300 hover:scale-105"
                  >
                    <Linkedin className="h-4 w-4" />
                    <span>LinkedIn</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                  
                  <Link 
                    href="mailto:vaibhav200345@gmail.com"
                    className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-all duration-300 hover:scale-105"
                  >
                    <Mail className="h-4 w-4" />
                    <span>Email</span>
                  </Link>
                  
                  <Link 
                    href="https://github.com/Vaibhav4228" 
                    target="_blank"
                    className="flex items-center gap-2 px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-lg transition-all duration-300 hover:scale-105"
                  >
                    <Github className="h-4 w-4" />
                    <span>GitHub</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
