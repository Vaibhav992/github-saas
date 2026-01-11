"use client"

import { Button } from "~/components/ui/button"
import { ArrowRight, Github, Headphones, Code, Sparkles, Zap, Brain, CheckCircle, Star, Users, TrendingUp } from "lucide-react"
import Link from "next/link"

export function Hero() {
  return (
    <section className="relative w-full min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-900">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-20 w-72 h-72 bg-purple-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '4s' }} />
        
        {/* 3D Grid Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)`,
            backgroundSize: '40px 40px'
          }} />
        </div>
      </div>

      <div className="container px-4 md:px-6 relative z-10">
        {/* Social Proof Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between mb-12 text-white/80 text-sm">
          <div className="flex items-center gap-2 mb-4 md:mb-0">
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 text-yellow-400 fill-current" />
              <Star className="h-4 w-4 text-yellow-400 fill-current" />
              <Star className="h-4 w-4 text-yellow-400 fill-current" />
              <Star className="h-4 w-4 text-yellow-400 fill-current" />
              <Star className="h-4 w-4 text-yellow-400 fill-current" />
            </div>
            <span className="ml-2">Trusted by 10,000+ developers</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span>Active users worldwide</span>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              <span>99.9% uptime</span>
            </div>
          </div>
        </div>

        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16 xl:gap-20">
          <div className="flex flex-col justify-center space-y-8 animate-fade-in">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/10 border border-purple-500/20 rounded-full text-purple-300 text-sm animate-fade-in" style={{ animationDelay: '0.2s' }}>
                <Sparkles className="h-4 w-4" />
                <span>AI-Powered Development Assistant</span>
              </div>
              
              <h1 className="text-5xl font-bold tracking-tight sm:text-6xl xl:text-7xl/none text-white animate-fade-in" style={{ animationDelay: '0.4s' }}>
                Ditch the Complexity
                <br />
                <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
                  with Victoria AI
                </span>
              </h1>
              
              <p className="max-w-[600px] text-xl text-gray-300 md:text-2xl leading-relaxed animate-fade-in" style={{ animationDelay: '0.6s' }}>
                Tired of juggling multiple tools to understand your codebase? Victoria AI handles everything—repository analysis, 
                code Q&A, and meeting transcription—all in one intelligent platform.
              </p>

              {/* Feature Highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 animate-fade-in" style={{ animationDelay: '0.8s' }}>
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <CheckCircle className="h-4 w-4 text-green-400" />
                  <span>Instant Code Analysis</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <CheckCircle className="h-4 w-4 text-green-400" />
                  <span>AI-Powered Q&A</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <CheckCircle className="h-4 w-4 text-green-400" />
                  <span>Meeting Transcription</span>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col gap-4 min-[400px]:flex-row animate-fade-in" style={{ animationDelay: '1s' }}>
              <Button size="lg" className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white border-0 shadow-2xl hover:shadow-purple-500/25 transition-all duration-300 text-lg px-8 py-6" asChild>
                <Link href="/sign-in">
                  <Zap className="mr-2 h-5 w-5" />
                  Start Building with AI
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="border-purple-500/30 text-purple-300 hover:bg-purple-500/10 hover:text-white transition-all duration-300 text-lg px-8 py-6" asChild>
                <Link href="#features">See How It Works</Link>
              </Button>
            </div>

            {/* Trust Indicators */}
            <div className="flex items-center gap-6 text-sm text-gray-400 animate-fade-in" style={{ animationDelay: '1.2s' }}>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span>No credit card required</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span>Free tier available</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span>Setup in 2 minutes</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center justify-center animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <div className="relative w-full max-w-lg">
              {/* 3D Floating Cards */}
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-pink-600/20 rounded-3xl blur-3xl animate-spin" style={{ animationDuration: '20s' }} />
              
              <div className="relative bg-gradient-to-br from-white/10 via-purple-500/10 to-pink-500/10 backdrop-blur-xl border border-white/20 p-8 rounded-3xl shadow-2xl hover:scale-105 transition-all duration-300">
                <div className="space-y-6">
                  <div className="text-center mb-6">
                    <h3 className="text-2xl font-bold text-white mb-2">Victoria AI Dashboard</h3>
                    <p className="text-gray-300">Your AI-powered development workspace</p>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 p-3 bg-purple-500/20 rounded-lg hover:scale-105 transition-transform duration-200">
                      <div className="p-2 bg-purple-500/30 rounded-lg">
                        <Github className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-white">Repository Analysis</h4>
                        <p className="text-sm text-gray-300">AI-powered insights</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 p-3 bg-blue-500/20 rounded-lg hover:scale-105 transition-transform duration-200">
                      <div className="p-2 bg-blue-500/30 rounded-lg">
                        <Code className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-white">Code Q&A</h4>
                        <p className="text-sm text-gray-300">Intelligent answers</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 p-3 bg-cyan-500/20 rounded-lg hover:scale-105 transition-transform duration-200">
                      <div className="p-2 bg-cyan-500/30 rounded-lg">
                        <Headphones className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-white">Meeting Transcription</h4>
                        <p className="text-sm text-gray-300">AI summaries & insights</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 p-4 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-lg border border-purple-500/30">
                    <div className="flex items-center justify-between">
                      <span className="text-white font-semibold">Available Credits</span>
                      <span className="text-2xl font-bold text-purple-300">150</span>
                    </div>
                    <div className="mt-2 w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full" style={{ width: '75%' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

