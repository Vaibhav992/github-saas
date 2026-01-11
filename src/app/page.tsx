
import { auth } from "@clerk/nextjs/server";
import { Features } from "./components/features";
import { Footer } from "./components/footer";
import { Hero } from "./components/hero";
import { HowItWorks } from "./components/how-it-works";
import { Navbar } from "./components/navbar";
import { FAQSection } from "./components/faq-section";
import { redirect } from "next/navigation";




export default async function Home() {

  const { userId } =await  auth();
    if (userId) {
      return  redirect('/dashboard')
    }
  
  
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <FAQSection />
      </main>
      <Footer />
    </div>
  )
}

