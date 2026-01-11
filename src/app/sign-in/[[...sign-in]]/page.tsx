import { SignIn } from '@clerk/nextjs'
import { Logo } from '../../components/logo'

export default function Page() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-pink-50/30 flex justify-center items-center p-4">
      <div className="w-full max-w-md">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Logo size="lg" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
            Welcome Back
          </h1>
          <p className="text-gray-600">Sign in to your Victoria AI account</p>
        </div>
        
        {/* Sign In Form */}
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl border border-gray-200 shadow-lg p-8">
          <SignIn 
            appearance={{
              elements: {
                formButtonPrimary: "bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-medium rounded-lg transition-all duration-200",
                card: "bg-transparent shadow-none",
                headerTitle: "text-2xl font-bold text-gray-900",
                headerSubtitle: "text-gray-600",
                socialButtonsBlockButton: "border border-gray-200 hover:bg-gray-50 transition-colors duration-200",
                formFieldInput: "border border-gray-200 focus:border-purple-500 focus:ring-purple-500 rounded-lg transition-all duration-200",
                footerActionLink: "text-purple-600 hover:text-purple-700 font-medium",
                dividerLine: "bg-gray-200",
                dividerText: "text-gray-500 bg-white px-4",
              }
            }}
            redirectUrl="/dashboard"
            afterSignInUrl="/dashboard"
            afterSignUpUrl="/dashboard"
          />
        </div>
        
        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-sm text-gray-500">
            Don't have an account?{' '}
            <a href="/sign-up" className="text-purple-600 hover:text-purple-700 font-medium">
              Sign up here
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}