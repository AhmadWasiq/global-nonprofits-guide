import { MainNav } from "@/components/main-nav"
import { GuideCard } from "@/components/guide-card"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { UserCog, MessageSquare } from "lucide-react"

export default function GuidePage() {
  return (
    <main className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex h-24 md:h-28 items-center justify-between">
            <div className="flex items-center">
              <Link href="/" className="flex items-center">
                <Image
                  src="/logo.png"
                  alt="Global Nonprofits Guide Logo"
                  width={200}
                  height={60}
                  className="h-16 w-auto"
                  priority
                />
              </Link>
            </div>
            
            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center">
              <MainNav />
            </div>
            
            {/* Action Buttons */}
            <div className="flex items-center gap-2 md:gap-4">
              <Link href="/chat" className="hidden sm:block">
                <Button variant="outline" size="sm" className="border-[#00203b] text-[#00203b] hover:bg-[#00203b] hover:text-white">
                  <MessageSquare className="mr-2 h-4 w-4" /> 
                  <span className="hidden md:inline">Chat with AI</span>
                  <span className="md:hidden">Chat</span>
                </Button>
              </Link>
              <Link href="/guide">
                <Button size="sm" className="bg-[#00203b] text-white hover:bg-[#003b6f]">
                  <span className="hidden sm:inline">ACCESS THE GUIDE</span>
                  <span className="sm:hidden">GUIDE</span>
                </Button>
              </Link>
                              <Link href="/auth/login">
                <Button variant="ghost" size="sm">
                  <UserCog className="h-4 w-4" />
                  <span className="sr-only">Admin Login</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-[#00203b] py-16 md:py-24 lg:py-32">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-12 lg:mb-16">
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl lg:text-6xl mb-4">
              Access The Guide
            </h1>
            <p className="text-lg md:text-xl text-white/90 max-w-3xl mx-auto">
              Choose your path to navigate nonprofit legal requirements with confidence
            </p>
          </div>
          
          {/* Guide Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto">
            <GuideCard
              title="Guide Me"
              description="Start a new nonprofit, from the ground up, or relocate it to a new country."
              href="/guide/guide-me"
            />
            <GuideCard
              title="Review"
              description="Review the laws that apply to your nonprofit, in the location of your choice."
              href="/guide/review"
            />
            <GuideCard
              title="Compare"
              description="Compare nonprofit laws across different locations."
              href="/guide/compare"
            />
          </div>
        </div>
      </section>

      {/* Additional Information Section */}
      <section className="py-16 md:py-24 bg-white">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-[#00203b] mb-6">
              Need Help Choosing Your Path?
            </h2>
            <p className="text-lg text-gray-600 mb-8 leading-relaxed">
              Our AI assistant can help you determine which option is best for your specific situation.
              Get personalized guidance based on your nonprofit's needs and goals.
            </p>
            <Link href="/chat">
              <Button size="lg" className="bg-[#00203b] text-white hover:bg-[#003b6f]">
                <MessageSquare className="mr-2 h-5 w-5" />
                Chat with AI Assistant
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
