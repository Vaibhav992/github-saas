import Link from "next/link"
import { Logo } from "./logo"
import { Github, Twitter, Linkedin, Mail, Heart, ExternalLink } from "lucide-react"

export function Footer() {
  return (
    <footer className="w-full border-t border-gray-200 bg-white">
      <div className="container px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 py-12">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Logo />
              <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Victoria AI
              </span>
            </div>
            <p className="text-gray-600 text-sm leading-relaxed">
              The AI-powered development assistant that helps you understand codebases, 
              analyze repositories, and transcribe meetings with unprecedented accuracy.
            </p>
            <div className="flex items-center gap-4">
              <Link href="https://github.com/Vaibhav4228" target="_blank" className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-all duration-300 hover:scale-110">
                <Github className="h-5 w-5 text-gray-700" />
                <span className="sr-only">GitHub</span>
              </Link>
              <Link href="https://www.linkedin.com/in/vaibhav-sharma-6401b4214/" target="_blank" className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-all duration-300 hover:scale-110">
                <Linkedin className="h-5 w-5 text-gray-700" />
                <span className="sr-only">LinkedIn</span>
              </Link>
              <Link href="mailto:vaibhav200345@gmail.com" className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-all duration-300 hover:scale-110">
                <Mail className="h-5 w-5 text-gray-700" />
                <span className="sr-only">Email</span>
              </Link>
            </div>
          </div>

          {/* Product */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900">Product</h3>
            <div className="space-y-2">
              <Link href="#features" className="block text-sm text-gray-600 hover:text-purple-600 transition-colors">
                Features
              </Link>
              <Link href="#how-it-works" className="block text-sm text-gray-600 hover:text-purple-600 transition-colors">
                How It Works
              </Link>
              <Link href="/pricing" className="block text-sm text-gray-600 hover:text-purple-600 transition-colors">
                Pricing
              </Link>
              <Link href="/docs" className="block text-sm text-gray-600 hover:text-purple-600 transition-colors">
                Documentation
              </Link>
            </div>
          </div>

          {/* Company */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900">Company</h3>
            <div className="space-y-2">
              <Link href="/about" className="block text-sm text-gray-600 hover:text-purple-600 transition-colors">
                About Us
              </Link>
              <Link href="/blog" className="block text-sm text-gray-600 hover:text-purple-600 transition-colors">
                Blog
              </Link>
              <Link href="/careers" className="block text-sm text-gray-600 hover:text-purple-600 transition-colors">
                Careers
              </Link>
              <Link href="/contact" className="block text-sm text-gray-600 hover:text-purple-600 transition-colors">
                Contact
              </Link>
            </div>
          </div>

          {/* Support */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900">Support</h3>
            <div className="space-y-2">
              <Link href="/help" className="block text-sm text-gray-600 hover:text-purple-600 transition-colors">
                Help Center
              </Link>
              <Link href="/privacy" className="block text-sm text-gray-600 hover:text-purple-600 transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="block text-sm text-gray-600 hover:text-purple-600 transition-colors">
                Terms of Service
              </Link>
              <Link href="/status" className="block text-sm text-gray-600 hover:text-purple-600 transition-colors">
                System Status
              </Link>
            </div>
          </div>
        </div>

        {/* Developer Info */}
        <div className="border-t border-gray-200 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">VS</span>
              </div>
              <div>
                <p className="font-semibold text-gray-900">Developed by Vaibhav Sharma</p>
                <p className="text-sm text-gray-600">Full Stack Developer & AI Enthusiast</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Link 
                href="https://www.linkedin.com/in/vaibhav-sharma-6401b4214/" 
                target="_blank"
                className="flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600 transition-colors"
              >
                <Linkedin className="h-4 w-4" />
                <span>LinkedIn</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
              <Link 
                href="mailto:vaibhav200345@gmail.com"
                className="flex items-center gap-2 text-sm text-gray-600 hover:text-purple-600 transition-colors"
              >
                <Mail className="h-4 w-4" />
                <span>Email</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-200 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span>&copy; {new Date().getFullYear()} Victoria AI. All rights reserved.</span>
              <span className="hidden md:inline">•</span>
              <span className="hidden md:inline">Made with</span>
              <Heart className="h-4 w-4 text-red-500" />
              <span className="hidden md:inline">by Vaibhav Sharma</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-gray-600">
              <Link href="/privacy" className="hover:text-purple-600 transition-colors">
                Privacy
              </Link>
              <Link href="/terms" className="hover:text-purple-600 transition-colors">
                Terms
              </Link>
              <Link href="/cookies" className="hover:text-purple-600 transition-colors">
                Cookies
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

